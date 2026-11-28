import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Not, Repository } from 'typeorm';
import { paginate } from '../common/dto/pagination.dto';
import { conflict, notFound } from '../common/errors';
import { SaleItem } from '../sales/entities/sale-item.entity';
import { StockMovement } from '../stock-movements/stock-movement.entity';
import { CreateProductDto, ProductQueryDto, ReplaceProductDto, UpdateProductDto } from './product.dto';
import { Product } from './product.entity';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product) private readonly repo: Repository<Product>,
    @InjectRepository(SaleItem) private readonly saleItems: Repository<SaleItem>,
    @InjectRepository(StockMovement) private readonly movements: Repository<StockMovement>,
  ) {}

  async findAll(q: ProductQueryDto) {
    const where: FindOptionsWhere<Product> = {};
    if (q.category) where.category = q.category;
    if (q.barcode) where.barcode = q.barcode;
    const [rows, total] = await this.repo.findAndCount({
      where,
      order: { [q.sortBy]: q.order.toUpperCase(), productId: 'ASC' },
      skip: (q.page - 1) * q.pageSize,
      take: q.pageSize,
    });
    return paginate(rows, total, q);
  }

  async findOne(id: number) {
    const product = await this.repo.findOne({ where: { productId: id } });
    if (!product) throw notFound('Product', id);
    return product;
  }

  private async assertBarcodeFree(barcode: string | undefined, exceptId?: number) {
    if (!barcode) return;
    const owner = await this.repo.findOne({
      where: { barcode, ...(exceptId ? { productId: Not(exceptId) } : {}) },
    });
    if (owner) {
      throw conflict(
        'Barcode already in use.',
        `Product ${owner.productId} already has barcode ${barcode}.`,
      );
    }
  }

  async create(dto: CreateProductDto) {
    await this.assertBarcodeFree(dto.barcode);
    return this.repo.save(
      this.repo.create({
        ...dto,
        reorderLevel: dto.reorderLevel ?? 10,
        stockQuantity: 0,
      }),
    );
  }

  async replace(id: number, dto: ReplaceProductDto) {
    const product = await this.findOne(id);
    await this.assertBarcodeFree(dto.barcode, id);
    Object.assign(product, {
      barcode: dto.barcode,
      productName: dto.productName,
      category: dto.category,
      unitPrice: dto.unitPrice,
      reorderLevel: dto.reorderLevel,
    });
    return this.repo.save(product);
  }

  async update(id: number, dto: UpdateProductDto) {
    const product = await this.findOne(id);
    await this.assertBarcodeFree(dto.barcode, id);
    Object.assign(product, dto);
    return this.repo.save(product);
  }

  async remove(id: number) {
    await this.findOne(id);
    if (await this.saleItems.exists({ where: { productId: id } })) {
      throw conflict('Product cannot be deleted.', `Product ${id} is referenced by existing sale items.`);
    }
    if (await this.movements.exists({ where: { productId: id } })) {
      throw conflict(
        'Product cannot be deleted.',
        `Product ${id} has stock movement history. Keep it for audit purposes.`,
      );
    }
    await this.repo.delete({ productId: id });
  }
}
