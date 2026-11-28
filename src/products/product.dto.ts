import { Transform } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { PaginationQueryDto } from '../common/dto/pagination.dto';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

const BARCODE = /^[0-9A-Za-z-]{1,20}$/;
const BARCODE_MSG = 'barcode must be 1 to 20 letters, digits, or dashes.';

export class ReplaceProductDto {
  @Transform(trim)
  @IsString({ message: BARCODE_MSG })
  @Matches(BARCODE, { message: BARCODE_MSG })
  barcode: string;

  @Transform(trim)
  @IsString() @IsNotEmpty({ message: 'productName is required.' })
  @MaxLength(100, { message: 'productName must be at most 100 characters.' })
  productName: string;

  @Transform(trim)
  @IsString() @IsNotEmpty({ message: 'category is required.' })
  @MaxLength(50, { message: 'category must be at most 50 characters.' })
  category: string;

  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'unitPrice must be a number with at most 2 decimals.' })
  @Min(0.01, { message: 'unitPrice must be greater than 0.' })
  @Max(99999999.99, { message: 'unitPrice is too large.' })
  unitPrice: number;

  @IsInt({ message: 'reorderLevel must be a whole number.' })
  @Min(0, { message: 'reorderLevel must be 0 or more.' })
  reorderLevel: number;
}

export class CreateProductDto extends ReplaceProductDto {
  @IsOptional()
  @IsInt({ message: 'reorderLevel must be a whole number.' })
  @Min(0, { message: 'reorderLevel must be 0 or more.' })
  declare reorderLevel: number;
}

export class UpdateProductDto {
  @IsOptional() @Transform(trim)
  @IsString({ message: BARCODE_MSG })
  @Matches(BARCODE, { message: BARCODE_MSG })
  barcode?: string;

  @IsOptional() @Transform(trim)
  @IsString() @IsNotEmpty({ message: 'productName cannot be empty.' })
  @MaxLength(100, { message: 'productName must be at most 100 characters.' })
  productName?: string;

  @IsOptional() @Transform(trim)
  @IsString() @IsNotEmpty({ message: 'category cannot be empty.' })
  @MaxLength(50, { message: 'category must be at most 50 characters.' })
  category?: string;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'unitPrice must be a number with at most 2 decimals.' })
  @Min(0.01, { message: 'unitPrice must be greater than 0.' })
  @Max(99999999.99, { message: 'unitPrice is too large.' })
  unitPrice?: number;

  @IsOptional()
  @IsInt({ message: 'reorderLevel must be a whole number.' })
  @Min(0, { message: 'reorderLevel must be 0 or more.' })
  reorderLevel?: number;
}

export class ProductQueryDto extends PaginationQueryDto {
  @IsOptional() @Transform(trim)
  @IsString()
  @MaxLength(50, { message: 'category must be at most 50 characters.' })
  category?: string;

  @IsOptional() @Transform(trim)
  @IsString()
  @MaxLength(20, { message: 'barcode must be at most 20 characters.' })
  barcode?: string;

  @IsOptional()
  @IsIn(['unitPrice', 'productName'], { message: 'sortBy must be unitPrice or productName.' })
  sortBy: 'unitPrice' | 'productName' = 'productName';

  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.toLowerCase() : value))
  @IsIn(['asc', 'desc'], { message: 'order must be asc or desc.' })
  order: 'asc' | 'desc' = 'asc';
}
