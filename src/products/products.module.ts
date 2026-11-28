import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SaleItem } from '../sales/entities/sale-item.entity';
import { StockMovement } from '../stock-movements/stock-movement.entity';
import { Product } from './product.entity';
import { ProductsController } from './products.controller';
import { ProductsService } from './products.service';

@Module({
  imports: [TypeOrmModule.forFeature([Product, SaleItem, StockMovement])],
  controllers: [ProductsController],
  providers: [ProductsService],
})
export class ProductsModule {}
