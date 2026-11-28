import {
  Check,
  Column,
  BeforeInsert,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { decimalTransformer } from '../../common/transformers/decimal.transformer';
import { Sale } from './sale.entity';

export enum PaymentMethod {
  Cash = 'Cash',
  Card = 'Card',
  DigitalWallet = 'DigitalWallet',
}

export enum PaymentStatus {
  Approved = 'Approved',
  Declined = 'Declined',
  Pending = 'Pending',
}

@Entity('payment')
@Check('CHK_Payment_Method', `\`PaymentMethod\` IN ('Cash', 'Card', 'DigitalWallet')`)
@Check('CHK_Payment_AmountPaid', '`AmountPaid` > 0')
@Check('CHK_Payment_Status', `\`PaymentStatus\` IN ('Approved', 'Declined', 'Pending')`)
export class Payment {
  @PrimaryGeneratedColumn({ name: 'PaymentID', type: 'int' })
  paymentId: number;

  @Column({ name: 'SaleID', type: 'int' })
  saleId: number;

  @Column({ name: 'PaymentMethod', type: 'varchar', length: 20 })
  paymentMethod: PaymentMethod;

  @Column({
    name: 'AmountPaid',
    type: 'decimal',
    precision: 10,
    scale: 2,
    transformer: decimalTransformer,
  })
  amountPaid: number;

  @Column({ name: 'PaymentStatus', type: 'varchar', length: 15 })
  paymentStatus: PaymentStatus;

  @Column({ name: 'GatewayReference', type: 'varchar', length: 50, nullable: true })
  gatewayReference: string | null;

  @Column({ name: 'PaymentDateTime', type: 'datetime', default: () => 'CURRENT_TIMESTAMP' })
  paymentDateTime: Date;

  @BeforeInsert()
  protected stampPaymentDateTime() {
    if (!this.paymentDateTime) this.paymentDateTime = new Date();
  }

  @ManyToOne(() => Sale, (s) => s.payments, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'SaleID', foreignKeyConstraintName: 'FK_Payment_Sale' })
  sale: Sale;
}
