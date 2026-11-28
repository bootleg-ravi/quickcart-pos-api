import {
  Check,
  Column,
  BeforeInsert,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Employee } from '../employees/employee.entity';
import { Product } from '../products/product.entity';

export enum MovementType {
  Delivery = 'Delivery',
  Sale = 'Sale',
  Adjustment = 'Adjustment',
}

@Entity('stockmovement')
@Check('CHK_StockMovement_Type', `\`MovementType\` IN ('Delivery', 'Sale', 'Adjustment')`)
@Check('CHK_StockMovement_Quantity', '`Quantity` <> 0')
export class StockMovement {
  @PrimaryGeneratedColumn({ name: 'StockMovementID', type: 'int' })
  stockMovementId: number;

  @Column({ name: 'ProductID', type: 'int' })
  productId: number;

  @Column({ name: 'EmployeeID', type: 'int' })
  employeeId: number;

  @Column({ name: 'MovementType', type: 'varchar', length: 15 })
  movementType: MovementType;

  @Column({ name: 'Quantity', type: 'int' })
  quantity: number;

  @Column({ name: 'MovementDateTime', type: 'datetime', default: () => 'CURRENT_TIMESTAMP' })
  movementDateTime: Date;

  @BeforeInsert()
  protected stampMovementDateTime() {
    if (!this.movementDateTime) this.movementDateTime = new Date();
  }

  @ManyToOne(() => Product, (p) => p.stockMovements, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'ProductID', foreignKeyConstraintName: 'FK_StockMovement_Product' })
  product: Product;

  @ManyToOne(() => Employee, (e) => e.stockMovements, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'EmployeeID', foreignKeyConstraintName: 'FK_StockMovement_Employee' })
  employee: Employee;
}
