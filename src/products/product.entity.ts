import { Check, Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { decimalTransformer } from '../common/transformers/decimal.transformer';
import { SaleItem } from '../sales/entities/sale-item.entity';
import { StockMovement } from '../stock-movements/stock-movement.entity';

@Entity('product')
@Check('CHK_Product_UnitPrice', '`UnitPrice` > 0')
@Check('CHK_Product_StockQuantity', '`StockQuantity` >= 0')
@Check('CHK_Product_ReorderLevel', '`ReorderLevel` >= 0')
export class Product {
  @PrimaryGeneratedColumn({ name: 'ProductID', type: 'int' })
  productId: number;

  @Column({ name: 'Barcode', type: 'varchar', length: 20, unique: true })
  barcode: string;

  @Column({ name: 'ProductName', type: 'varchar', length: 100 })
  productName: string;

  @Column({ name: 'Category', type: 'varchar', length: 50 })
  category: string;

  @Column({
    name: 'UnitPrice',
    type: 'decimal',
    precision: 10,
    scale: 2,
    transformer: decimalTransformer,
  })
  unitPrice: number;

  @Column({ name: 'StockQuantity', type: 'int', default: 0 })
  stockQuantity: number;

  @Column({ name: 'ReorderLevel', type: 'int', default: 10 })
  reorderLevel: number;

  @OneToMany(() => SaleItem, (item) => item.product)
  saleItems: SaleItem[];

  @OneToMany(() => StockMovement, (m) => m.product)
  stockMovements: StockMovement[];
}
