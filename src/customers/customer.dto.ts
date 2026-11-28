import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';
import { PaginationQueryDto } from '../common/dto/pagination.dto';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

const PHONE = /^\+?[0-9]{7,14}$/;
const PHONE_MSG = 'phoneNumber must be a string of at most 15 characters (digits, optional leading +).';

export class CreateCustomerDto {
  @Transform(trim)
  @IsString() @IsNotEmpty({ message: 'firstName is required.' })
  @MaxLength(50, { message: 'firstName must be at most 50 characters.' })
  firstName: string;

  @Transform(trim)
  @IsString() @IsNotEmpty({ message: 'lastName is required.' })
  @MaxLength(50, { message: 'lastName must be at most 50 characters.' })
  lastName: string;

  @IsOptional() @Transform(trim)
  @IsEmail({}, { message: 'email must be a valid email address.' })
  @MaxLength(100, { message: 'email must be at most 100 characters.' })
  email?: string;

  @IsOptional() @Transform(trim)
  @IsString({ message: PHONE_MSG })
  @Matches(PHONE, { message: PHONE_MSG })
  phoneNumber?: string;
}

export class UpdateCustomerDto {
  @IsOptional() @Transform(trim)
  @IsString() @IsNotEmpty({ message: 'firstName cannot be empty.' })
  @MaxLength(50, { message: 'firstName must be at most 50 characters.' })
  firstName?: string;

  @IsOptional() @Transform(trim)
  @IsString() @IsNotEmpty({ message: 'lastName cannot be empty.' })
  @MaxLength(50, { message: 'lastName must be at most 50 characters.' })
  lastName?: string;

  @IsOptional() @Transform(trim)
  @IsEmail({}, { message: 'email must be a valid email address.' })
  @MaxLength(100, { message: 'email must be at most 100 characters.' })
  email?: string;

  @IsOptional() @Transform(trim)
  @IsString({ message: PHONE_MSG })
  @Matches(PHONE, { message: PHONE_MSG })
  phoneNumber?: string;
}

export class CustomerQueryDto extends PaginationQueryDto {
  @IsOptional() @Transform(trim)
  @IsString()
  @MaxLength(100, { message: 'search must be at most 100 characters.' })
  search?: string;
}
