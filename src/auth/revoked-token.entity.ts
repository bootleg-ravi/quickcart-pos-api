import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity('revokedtoken')
export class RevokedToken {
  @PrimaryColumn({ name: 'Jti', type: 'varchar', length: 64 })
  jti: string;

  @Column({ name: 'EmployeeID', type: 'int' })
  employeeId: number;

  @Column({ name: 'ExpiresAt', type: 'datetime' })
  expiresAt: Date;
}
