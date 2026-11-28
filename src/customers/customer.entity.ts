import { Check, Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Sale } from '../sales/entities/sale.entity';

@Entity('customer')
@Check('CHK_Customer_LoyaltyPoints', '`LoyaltyPoints` >= 0')
export class Customer {
  @PrimaryGeneratedColumn({ name: 'CustomerID', type: 'int' })
  customerId: number;

  @Column({ name: 'FirstName', type: 'varchar', length: 50 })
  firstName: string;

  @Column({ name: 'LastName', type: 'varchar', length: 50 })
  lastName: string;

  @Column({ name: 'Email', type: 'varchar', length: 100, unique: true, nullable: true })
  email: string | null;

  @Column({ name: 'PhoneNumber', type: 'varchar', length: 15, unique: true, nullable: true })
  phoneNumber: string | null;

  @Column({ name: 'LoyaltyPoints', type: 'int', default: 0 })
  loyaltyPoints: number;

  @Column({ name: 'DateRegistered', type: 'date' })
  dateRegistered: string;

  @OneToMany(() => Sale, (sale) => sale.customer)
  sales: Sale[];
}
