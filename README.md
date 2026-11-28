# QuickCart POS — Backend API

A REST backend for **QuickCart**, a point-of-sale system for a small retail store. Cashiers ring up sales and take cash, card, or e-wallet payments. Inventory staff record deliveries. Managers run the product catalog, staff accounts, and sales reports.

ITEC 116 Final Project — Systems Integration Backend Prototype.

## Tech Stack

| Component | Technology |
|---|---|
| Backend framework | NestJS 11 (TypeScript) |
| ORM | TypeORM |
| Database | MySQL (XAMPP / MariaDB 10.4+ or MySQL 8.0.16+) |
| Authentication | JWT (HS256) + bcrypt password hashing |
| Validation | class-validator |
| API testing | Postman |

## Features

- Login with JWT, protected routes, role-based access (Manager, Cashier, InventoryStaff)
- Logout that revokes the token, and account lockout after 5 failed logins
- 29 REST endpoints across 5 modules: Employees, Customers, Products, Sales (with items and payments), and Stock Movements
- Checkout flow: start a sale, scan items, take payments, then complete the sale. Completing it deducts stock automatically

## Run It Locally

**Requirements:** Node.js 18+, and MySQL (XAMPP is fine).

1. **Start MySQL.** In the XAMPP Control Panel, start **Apache** and **MySQL**.
2. **Create the database.** Open http://localhost/phpmyadmin, click **New**, enter `quickcart_pos`, and click **Create**.
3. **Install the dependencies:**
   ```bash
   npm install
   ```
4. **Create your `.env` file.** Copy the example file:
   ```bash
   cp .env.example .env        # Windows: copy .env.example .env
   ```
   Then edit `.env`. With XAMPP's default settings, use `DB_USERNAME=root` and leave `DB_PASSWORD=` empty. Set `JWT_SECRET` to a long random string.
5. **Start the API.** The tables are created automatically on the first start.
   ```bash
   npm run start:dev
   ```
6. **Load sample data.** Run this in a second terminal:
   ```bash
   npm run seed
   ```

The API runs at **http://localhost:3000/api/v1**.

**Sample logins** (password `QuickCart#2026`):

| Username | Role |
|---|---|
| `msantos` | Manager |
| `jreyes` | Cashier |
| `alim` | InventoryStaff |

**Optional:** instead of steps 5–6, you can import `database/quickcart_pos.sql` in phpMyAdmin. It contains the tables and the sample data.

## Testing

Import `postman/QuickCart_POS_API.postman_collection.json` into Postman.

- The **DEMO** folder is a short walkthrough: login, then customer create, read, update, and delete.
- Use **Run collection** to run all 102 requests and their tests.

## Project Structure

```
src/
  auth/              login, logout, JWT strategy, lockout, password policy
  common/            guards (401/403), error filter, decorators, pagination
  employees/         controller -> service -> TypeORM repository -> Employee table
  customers/         same pattern
  products/          same pattern
  sales/             sales, sale items, payments, simulated payment gateway
  stock-movements/   deliveries and stock adjustments
  database/          TypeORM config, CHECK constraints, seed script
database/            schema.sql (structure only), quickcart_pos.sql (structure + sample data)
postman/             Postman collection
```

## Security Note

`.env` is git-ignored and is never committed. Only `.env.example`, which holds placeholder values, is in the repository.
