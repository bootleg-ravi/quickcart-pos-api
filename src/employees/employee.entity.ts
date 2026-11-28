import { Exclude } from 'class-transformer';
import { Check, Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Role } from '../common/roles';
import { Sale } from '../sales/entities/sale.entity';
import { StockMovement } from '../stock-movements/stock-movement.entity';

@Entity('employee')
@Check('CHK_Employee_Role', `\`Role\` IN ('Cashier', 'Manager', 'InventoryStaff')`)
export class Employee {
  @PrimaryGeneratedColumn({ name: 'EmployeeID', type: 'int' })
  employeeId: number;

  @Column({ name: 'FirstName', type: 'varchar', length: 50 })
  firstName: string;

  @Column({ name: 'LastName', type: 'varchar', length: 50 })
  lastName: string;

  @Column({ name: 'Username', type: 'varchar', length: 30, unique: true })
  username: string;

  @Exclude()
  @Column({ name: 'PasswordHash', type: 'varchar', length: 255 })
  passwordHash: string;

  @Column({ name: 'Role', type: 'varchar', length: 20 })
  role: Role;

  @Column({ name: 'Email', type: 'varchar', length: 100, unique: true, nullable: true })
  email: string | null;

  @Column({ name: 'IsActive', type: 'boolean', default: true })
  isActive: boolean;

  @OneToMany(() => Sale, (sale) => sale.employee)
  sales: Sale[];

  @OneToMany(() => StockMovement, (m) => m.employee)
  stockMovements: StockMovement[];
}
