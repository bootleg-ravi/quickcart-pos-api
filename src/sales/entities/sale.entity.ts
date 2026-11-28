import {
  Check,
  Column,
  BeforeInsert,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { decimalTransformer } from '../../common/transformers/decimal.transformer';
import { Customer } from '../../customers/customer.entity';
import { Employee } from '../../employees/employee.entity';
import { Payment } from './payment.entity';
import { SaleItem } from './sale-item.entity';

export enum SaleStatus {
  Pending = 'Pending',
  Completed = 'Completed',
  Voided = 'Voided',
}

@Entity('sale')
@Check('CHK_Sale_TotalAmount', '`TotalAmount` >= 0')
@Check('CHK_Sale_SaleStatus', `\`SaleStatus\` IN ('Pending', 'Completed', 'Voided')`)
export class Sale {
  @PrimaryGeneratedColumn({ name: 'SaleID', type: 'int' })
  saleId: number;

  @Column({ name: 'EmployeeID', type: 'int' })
  employeeId: number;

  @Column({ name: 'CustomerID', type: 'int', nullable: true })
  customerId: number | null;

  @Column({ name: 'SaleDateTime', type: 'datetime', default: () => 'CURRENT_TIMESTAMP' })
  saleDateTime: Date;

  @BeforeInsert()
  protected stampSaleDateTime() {
    if (!this.saleDateTime) this.saleDateTime = new Date();
  }

  @Column({
    name: 'TotalAmount',
    type: 'decimal',
    precision: 10,
    scale: 2,
    default: 0,
    transformer: decimalTransformer,
  })
  totalAmount: number;

  @Column({ name: 'SaleStatus', type: 'varchar', length: 15, default: SaleStatus.Pending })
  saleStatus: SaleStatus;

  @ManyToOne(() => Employee, (e) => e.sales, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'EmployeeID', foreignKeyConstraintName: 'FK_Sale_Employee' })
  employee: Employee;

  @ManyToOne(() => Customer, (c) => c.sales, { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'CustomerID', foreignKeyConstraintName: 'FK_Sale_Customer' })
  customer: Customer | null;

  @OneToMany(() => SaleItem, (item) => item.sale)
  items: SaleItem[];

  @OneToMany(() => Payment, (p) => p.sale)
  payments: Payment[];
}
