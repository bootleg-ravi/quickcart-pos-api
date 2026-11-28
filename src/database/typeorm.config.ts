import { DataSourceOptions } from 'typeorm';
import { RevokedToken } from '../auth/revoked-token.entity';
import { Customer } from '../customers/customer.entity';
import { Employee } from '../employees/employee.entity';
import { Product } from '../products/product.entity';
import { Payment } from '../sales/entities/payment.entity';
import { SaleItem } from '../sales/entities/sale-item.entity';
import { Sale } from '../sales/entities/sale.entity';
import { StockMovement } from '../stock-movements/stock-movement.entity';

export const ENTITIES = [
  Employee,
  Customer,
  Product,
  Sale,
  SaleItem,
  Payment,
  StockMovement,
  RevokedToken,
];

export const buildTypeOrmOptions = (env: Record<string, string | undefined>): DataSourceOptions => ({
  type: 'mysql',
  host: env.DB_HOST ?? 'localhost',
  port: Number(env.DB_PORT ?? 3306),
  username: env.DB_USERNAME ?? 'root',
  password: env.DB_PASSWORD ?? '',
  database: env.DB_DATABASE ?? 'quickcart_pos',
  entities: ENTITIES,
  synchronize: (env.DB_SYNCHRONIZE ?? 'true') === 'true',
  timezone: 'Z',
  dateStrings: ['DATE'],
  charset: 'utf8mb4',
});
