import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, FindOptionsWhere, Repository } from 'typeorm';
import { paginate } from '../common/dto/pagination.dto';
import { badRequest, notFound } from '../common/errors';
import { Product } from '../products/product.entity';
import { CreateStockMovementDto, StockMovementQueryDto } from './stock-movement.dto';
import { MovementType, StockMovement } from './stock-movement.entity';

@Injectable()
export class StockMovementsService {
  constructor(
    @InjectRepository(StockMovement) private readonly repo: Repository<StockMovement>,
    private readonly dataSource: DataSource,
  ) {}

  async findAll(q: StockMovementQueryDto) {
    const where: FindOptionsWhere<StockMovement> = {};
    if (q.productId) where.productId = q.productId;
    if (q.movementType) where.movementType = q.movementType;
    const [rows, total] = await this.repo.findAndCount({
      where,
      order: { movementDateTime: 'DESC', stockMovementId: 'DESC' },
      skip: (q.page - 1) * q.pageSize,
      take: q.pageSize,
    });
    return paginate(rows, total, q);
  }

  async create(dto: CreateStockMovementDto, employeeId: number) {
    if (dto.movementType === MovementType.Delivery && dto.quantity < 0) {
      throw badRequest('Invalid quantity.', 'A Delivery must have a positive quantity.');
    }
    return this.dataSource.transaction(async (em) => {
      const product = await em.findOne(Product, {
        where: { productId: dto.productId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!product) throw notFound('Product', dto.productId);

      const newStock = product.stockQuantity + dto.quantity;
      if (newStock < 0) {
        throw badRequest(
          'Invalid quantity.',
          `Product ${product.productId} has ${product.stockQuantity} unit(s); cannot deduct ${-dto.quantity}.`,
        );
      }
      product.stockQuantity = newStock;
      await em.save(product);

      return em.save(
        em.create(StockMovement, {
          productId: dto.productId,
          employeeId,
          movementType: dto.movementType,
          quantity: dto.quantity,
        }),
      );
    });
  }
}
