import 'reflect-metadata';
import * as bcrypt from 'bcryptjs';
import { config } from 'dotenv';
import { DataSource } from 'typeorm';
import { Role } from '../common/roles';
import { Customer } from '../customers/customer.entity';
import { Employee } from '../employees/employee.entity';
import { Product } from '../products/product.entity';
import { MovementType, StockMovement } from '../stock-movements/stock-movement.entity';
import { ensureCheckConstraints } from './check-constraints';
import { buildTypeOrmOptions } from './typeorm.config';

config();

const DEFAULT_PASSWORD = 'QuickCart#2026';

const employees = [
  { firstName: 'Maria', lastName: 'Santos', username: 'msantos', role: Role.Manager, email: 'maria.santos@quickcart.ph' },
  { firstName: 'Jon', lastName: 'Reyes', username: 'jreyes', role: Role.Cashier, email: 'jon.reyes@quickcart.ph' },
  { firstName: 'Ana', lastName: 'Lim', username: 'alim', role: Role.InventoryStaff, email: 'ana.lim@quickcart.ph' },
];

const customers = [
  { firstName: 'Liza', lastName: 'Dela Cruz', email: 'liza.dc@example.com', phoneNumber: '09171234567', dateRegistered: '2026-03-14' },
  { firstName: 'Paolo', lastName: 'Garcia', email: 'paolo.g@example.com', phoneNumber: '09189876543', dateRegistered: '2026-05-02' },
];

const products = [
  { barcode: '4800123456789', productName: 'Bottled Water 500ml', category: 'Beverages', unitPrice: 20.0, reorderLevel: 30, opening: 148 },
  { barcode: '4800123456796', productName: 'Orange Juice 1L', category: 'Beverages', unitPrice: 85.5, reorderLevel: 12, opening: 40 },
  { barcode: '4800123456802', productName: 'Instant Noodles Chicken', category: 'Grocery', unitPrice: 14.5, reorderLevel: 24, opening: 120 },
  { barcode: '4800123456819', productName: 'Potato Chips 60g', category: 'Snacks', unitPrice: 35.0, reorderLevel: 20, opening: 75 },
  { barcode: '4800123456826', productName: 'Bath Soap 135g', category: 'Personal Care', unitPrice: 42.75, reorderLevel: 15, opening: 3 },
];

async function main() {
  const ds = new DataSource(buildTypeOrmOptions(process.env));
  await ds.initialize();
  await ensureCheckConstraints(ds);

  const hash = await bcrypt.hash(DEFAULT_PASSWORD, 12);
  let manager: Employee | null = null;
  for (const e of employees) {
    let row = await ds.getRepository(Employee).findOne({ where: { username: e.username } });
    if (!row) {
      row = await ds.getRepository(Employee).save({ ...e, passwordHash: hash, isActive: true });
      console.log(`  + employee ${e.username} (${e.role})`);
    }
    if (e.role === Role.Manager) manager = row;
  }

  for (const c of customers) {
    if (!(await ds.getRepository(Customer).exists({ where: { email: c.email } }))) {
      await ds.getRepository(Customer).save({ ...c, loyaltyPoints: 0 });
      console.log(`  + customer ${c.firstName} ${c.lastName}`);
    }
  }

  for (const { opening, ...p } of products) {
    if (await ds.getRepository(Product).exists({ where: { barcode: p.barcode } })) continue;
    await ds.transaction(async (em) => {
      const product = await em.save(Product, { ...p, stockQuantity: opening });
      await em.save(StockMovement, {
        productId: product.productId,
        employeeId: manager!.employeeId,
        movementType: MovementType.Delivery,
        quantity: opening,
      });
    });
    console.log(`  + product ${p.productName} (stock ${opening})`);
  }

  await ds.destroy();
  console.log(`\nSeed complete. Log in as msantos / jreyes / alim with password ${DEFAULT_PASSWORD}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
