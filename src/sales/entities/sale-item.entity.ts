import { Check, Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { decimalTransformer } from '../../common/transformers/decimal.transformer';
import { Product } from '../../products/product.entity';
import { Sale } from './sale.entity';

@Entity('saleitem')
@Check('CHK_SaleItem_Quantity', '`Quantity` > 0')
@Check('CHK_SaleItem_UnitPrice', '`UnitPrice` > 0')
@Check('CHK_SaleItem_Subtotal', '`Subtotal` >= 0')
export class SaleItem {
  @PrimaryGeneratedColumn({ name: 'SaleItemID', type: 'int' })
  saleItemId: number;

  @Column({ name: 'SaleID', type: 'int' })
  saleId: number;

  @Column({ name: 'ProductID', type: 'int' })
  productId: number;

  @Column({ name: 'Quantity', type: 'int' })
  quantity: number;

  @Column({
    name: 'UnitPrice',
    type: 'decimal',
    precision: 10,
    scale: 2,
    transformer: decimalTransformer,
  })
  unitPrice: number;

  @Column({
    name: 'Subtotal',
    type: 'decimal',
    precision: 10,
    scale: 2,
    transformer: decimalTransformer,
  })
  subtotal: number;

  @ManyToOne(() => Sale, (s) => s.items, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'SaleID', foreignKeyConstraintName: 'FK_SaleItem_Sale' })
  sale: Sale;

  @ManyToOne(() => Product, (p) => p.saleItems, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'ProductID', foreignKeyConstraintName: 'FK_SaleItem_Product' })
  product: Product;
}
