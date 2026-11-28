import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, DataSource, EntityManager, FindOptionsWhere, LessThanOrEqual, MoreThanOrEqual, Repository } from 'typeorm';
import { paginate } from '../common/dto/pagination.dto';
import { badRequest, conflict, notFound } from '../common/errors';
import { money } from '../common/transformers/decimal.transformer';
import { Customer } from '../customers/customer.entity';
import { Product } from '../products/product.entity';
import { MovementType, StockMovement } from '../stock-movements/stock-movement.entity';
import { Payment, PaymentStatus } from './entities/payment.entity';
import { SaleItem } from './entities/sale-item.entity';
import { Sale, SaleStatus } from './entities/sale.entity';
import { PaymentGatewayService } from './payment-gateway.service';
import { AddSaleItemDto, CreatePaymentDto, CreateSaleDto, SaleQueryDto, UpdateSaleDto } from './sale.dto';

const PESOS_PER_POINT = 100;

const invalidCustomer = () =>
  badRequest('Invalid customer.', 'customerId must be a number that matches an existing customer.');

@Injectable()
export class SalesService {
  constructor(
    @InjectRepository(Sale) private readonly sales: Repository<Sale>,
    @InjectRepository(SaleItem) private readonly items: Repository<SaleItem>,
    @InjectRepository(Payment) private readonly payments: Repository<Payment>,
    private readonly dataSource: DataSource,
    private readonly gateway: PaymentGatewayService,
  ) {}

  async findAll(q: SaleQueryDto) {
    if (q.dateFrom && q.dateTo && q.dateFrom > q.dateTo) {
      throw badRequest('Invalid date range.', 'dateFrom must be on or before dateTo.');
    }
    const where: FindOptionsWhere<Sale> = {};
    if (q.saleStatus) where.saleStatus = q.saleStatus;
    if (q.employeeId) where.employeeId = q.employeeId;
    if (q.customerId) where.customerId = q.customerId;
    const from = q.dateFrom ? new Date(`${q.dateFrom}T00:00:00.000Z`) : undefined;
    const to = q.dateTo ? new Date(`${q.dateTo}T23:59:59.999Z`) : undefined;
    if (from && to) where.saleDateTime = Between(from, to);
    else if (from) where.saleDateTime = MoreThanOrEqual(from);
    else if (to) where.saleDateTime = LessThanOrEqual(to);

    const [rows, total] = await this.sales.findAndCount({
      where,
      order: { saleDateTime: 'DESC', saleId: 'DESC' },
      skip: (q.page - 1) * q.pageSize,
      take: q.pageSize,
    });
    return paginate(rows, total, q);
  }

  async findOne(id: number) {
    const sale = await this.sales.findOne({ where: { saleId: id } });
    if (!sale) throw notFound('Sale', id);
    return sale;
  }

  async create(dto: CreateSaleDto, employeeId: number) {
    if (dto.customerId) {
      const exists = await this.dataSource
        .getRepository(Customer)
        .exists({ where: { customerId: dto.customerId } });
      if (!exists) throw invalidCustomer();
    }
    return this.sales.save(
      this.sales.create({
        employeeId,
        customerId: dto.customerId ?? null,
        totalAmount: 0,
        saleStatus: SaleStatus.Pending,
      }),
    );
  }

  async update(id: number, dto: UpdateSaleDto) {
    if (dto.saleStatus === undefined && dto.customerId === undefined) {
      throw badRequest('Nothing to update.', 'Send saleStatus and/or customerId.');
    }
    return this.dataSource.transaction(async (em) => {
      const sale = await this.lockSale(em, id);

      if (dto.customerId !== undefined) {
        this.assertPending(sale, 'Customer cannot be changed.');
        if (dto.customerId !== null) {
          const exists = await em.exists(Customer, { where: { customerId: dto.customerId } });
          if (!exists) throw invalidCustomer();
        }
        sale.customerId = dto.customerId;
      }

      if (dto.saleStatus === SaleStatus.Completed) {
        await this.completeSale(em, sale);
      } else if (dto.saleStatus === SaleStatus.Voided) {
        this.assertPending(sale, 'Sale cannot be voided.');
        sale.saleStatus = SaleStatus.Voided;
      }

      await em.save(Sale, sale);
      return em.findOneOrFail(Sale, { where: { saleId: id } });
    });
  }

  private async completeSale(em: EntityManager, sale: Sale) {
    this.assertPending(sale, 'Sale cannot be completed.');
    const lines = await em.find(SaleItem, { where: { saleId: sale.saleId } });
    if (lines.length === 0) {
      throw conflict('Sale cannot be completed.', `Sale ${sale.saleId} has no items.`);
    }
    const paid = await this.approvedTotal(em, sale.saleId);
    if (paid < sale.totalAmount) {
      throw conflict(
        'Sale cannot be completed.',
        `Approved payments total ${paid.toFixed(2)} but the amount due is ${sale.totalAmount.toFixed(2)}.`,
      );
    }

    const perProduct = new Map<number, number>();
    for (const l of lines) perProduct.set(l.productId, (perProduct.get(l.productId) ?? 0) + l.quantity);

    for (const [productId, qty] of [...perProduct].sort((a, b) => a[0] - b[0])) {
      const product = await em.findOneOrFail(Product, {
        where: { productId },
        lock: { mode: 'pessimistic_write' },
      });
      if (product.stockQuantity < qty) {
        throw conflict(
          'Not enough stock.',
          `Only ${product.stockQuantity} unit(s) of product ${productId} are in stock, but ${qty} were sold.`,
        );
      }
      product.stockQuantity -= qty;
      await em.save(Product, product);
      await em.save(
        em.create(StockMovement, {
          productId,
          employeeId: sale.employeeId,
          movementType: MovementType.Sale,
          quantity: -qty,
        }),
      );
    }

    if (sale.customerId) {
      const points = Math.floor(sale.totalAmount / PESOS_PER_POINT);
      if (points > 0) {
        await em.increment(Customer, { customerId: sale.customerId }, 'loyaltyPoints', points);
      }
    }
    sale.saleStatus = SaleStatus.Completed;
  }

  async findItems(saleId: number) {
    await this.findOne(saleId);
    return this.items.find({ where: { saleId }, order: { saleItemId: 'ASC' } });
  }

  async addItem(saleId: number, dto: AddSaleItemDto) {
    return this.dataSource.transaction(async (em) => {
      const sale = await this.lockSale(em, saleId);
      this.assertPending(sale, 'Sale is no longer pending.', 'Items can only be added to a sale with status Pending.');

      const product = await em.findOne(Product, { where: { productId: dto.productId } });
      if (!product) throw notFound('Product', dto.productId);

      const alreadyOnSale =
        (await em.sum(SaleItem, 'quantity', { saleId, productId: dto.productId })) ?? 0;
      if (product.stockQuantity < alreadyOnSale + dto.quantity) {
        const available = Math.max(product.stockQuantity - alreadyOnSale, 0);
        throw conflict(
          'Not enough stock.',
          `Only ${available} unit(s) of product ${product.productId} are available, but ${dto.quantity} were requested.`,
        );
      }

      const line = await em.save(
        em.create(SaleItem, {
          saleId,
          productId: product.productId,
          quantity: dto.quantity,
          unitPrice: product.unitPrice,
          subtotal: money(product.unitPrice * dto.quantity),
        }),
      );
      await this.recalculateTotal(em, sale);
      return line;
    });
  }

  async removeItem(saleId: number, itemId: number) {
    await this.dataSource.transaction(async (em) => {
      const sale = await this.lockSale(em, saleId);
      const line = await em.findOne(SaleItem, { where: { saleItemId: itemId, saleId } });
      if (!line) throw notFound('Sale item', itemId);
      this.assertPending(sale, 'Sale is no longer pending.', 'Lines can only be removed from a sale with status Pending.');
      await em.delete(SaleItem, { saleItemId: itemId });
      await this.recalculateTotal(em, sale);
    });
  }

  async findPayments(saleId: number) {
    await this.findOne(saleId);
    return this.payments.find({ where: { saleId }, order: { paymentId: 'ASC' } });
  }

  async addPayment(saleId: number, dto: CreatePaymentDto) {
    return this.dataSource.transaction(async (em) => {
      const sale = await this.lockSale(em, saleId);
      this.assertPending(sale, 'Sale cannot accept payments.');
      if (sale.totalAmount <= 0) {
        throw conflict('Sale cannot accept payments.', `Sale ${saleId} has no items yet.`);
      }
      const due = money(sale.totalAmount - (await this.approvedTotal(em, saleId)));
      if (due <= 0) {
        throw conflict('Sale cannot accept payments.', `Sale ${saleId} is already fully paid.`);
      }
      if (dto.amountPaid > due) {
        throw badRequest(
          'Payment exceeds amount due.',
          `The remaining amount due is ${due.toFixed(2)}. Give change for cash at the till.`,
        );
      }

      const result = await this.gateway.charge(dto.paymentMethod, dto.amountPaid);
      return em.save(
        em.create(Payment, {
          saleId,
          paymentMethod: dto.paymentMethod,
          amountPaid: dto.amountPaid,
          paymentStatus: result.paymentStatus,
          gatewayReference: result.gatewayReference,
        }),
      );
    });
  }

  private async lockSale(em: EntityManager, id: number) {
    const sale = await em.findOne(Sale, { where: { saleId: id }, lock: { mode: 'pessimistic_write' } });
    if (!sale) throw notFound('Sale', id);
    return sale;
  }

  private assertPending(sale: Sale, message: string, detail?: string) {
    if (sale.saleStatus !== SaleStatus.Pending) {
      throw conflict(message, detail ?? `Sale ${sale.saleId} has status ${sale.saleStatus}.`);
    }
  }

  private async approvedTotal(em: EntityManager, saleId: number) {
    const sum = await em.sum(Payment, 'amountPaid', { saleId, paymentStatus: PaymentStatus.Approved });
    return money(Number(sum ?? 0));
  }

  private async recalculateTotal(em: EntityManager, sale: Sale) {
    const sum = await em.sum(SaleItem, 'subtotal', { saleId: sale.saleId });
    sale.totalAmount = money(Number(sum ?? 0));
    await em.update(Sale, { saleId: sale.saleId }, { totalAmount: sale.totalAmount });
  }
}
