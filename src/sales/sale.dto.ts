import { Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  Matches,
  Max,
  Min,
  ValidateIf,
} from 'class-validator';
import { PaginationQueryDto } from '../common/dto/pagination.dto';
import { PaymentMethod } from './entities/payment.entity';
import { SaleStatus } from './entities/sale.entity';

const CUSTOMER_MSG = 'customerId must be a number that matches an existing customer.';
const DATE = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

export class CreateSaleDto {
  @IsOptional()
  @ValidateIf((_o, v) => v !== null)
  @IsInt({ message: CUSTOMER_MSG })
  @Min(1, { message: CUSTOMER_MSG })
  customerId?: number | null;
}

export class UpdateSaleDto {
  @IsOptional()
  @IsIn([SaleStatus.Completed, SaleStatus.Voided], {
    message: 'saleStatus must be Completed or Voided.',
  })
  saleStatus?: SaleStatus.Completed | SaleStatus.Voided;

  @IsOptional()
  @ValidateIf((_o, v) => v !== null)
  @IsInt({ message: CUSTOMER_MSG })
  @Min(1, { message: CUSTOMER_MSG })
  customerId?: number | null;
}

export class SaleQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsIn(Object.values(SaleStatus), { message: 'saleStatus must be Pending, Completed, or Voided.' })
  saleStatus?: SaleStatus;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'employeeId must be a whole number.' })
  employeeId?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'customerId must be a whole number.' })
  customerId?: number;

  @IsOptional()
  @Matches(DATE, { message: 'dateFrom must use the format YYYY-MM-DD.' })
  dateFrom?: string;

  @IsOptional()
  @Matches(DATE, { message: 'dateTo must use the format YYYY-MM-DD.' })
  dateTo?: string;
}

export class AddSaleItemDto {
  @IsInt({ message: 'productId must be a whole number.' })
  @Min(1, { message: 'productId must be a whole number.' })
  productId: number;

  @IsInt({ message: 'quantity must be a whole number.' })
  @Min(1, { message: 'quantity must be at least 1.' })
  @Max(99999, { message: 'quantity must be at most 99999.' })
  quantity: number;
}

export class CreatePaymentDto {
  @IsIn(Object.values(PaymentMethod), {
    message: 'paymentMethod must be Cash, Card, or DigitalWallet.',
  })
  paymentMethod: PaymentMethod;

  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'amountPaid must be a number with at most 2 decimals.' })
  @Min(0.01, { message: 'amountPaid must be greater than 0.' })
  @Max(99999999.99, { message: 'amountPaid is too large.' })
  amountPaid: number;
}
