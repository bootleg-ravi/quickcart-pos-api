export enum Role {
  Cashier = 'Cashier',
  Manager = 'Manager',
  InventoryStaff = 'InventoryStaff',
}

export const ROLE_VALUES = Object.values(Role);

export interface AuthUser {
  employeeId: number;
  role: Role;
  jti: string;
  exp: number;
}
