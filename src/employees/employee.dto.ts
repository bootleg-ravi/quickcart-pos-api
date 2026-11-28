import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';
import { IsStrongPassword } from '../auth/password-policy';
import { PaginationQueryDto } from '../common/dto/pagination.dto';
import { Role, ROLE_VALUES } from '../common/roles';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

const ROLE_MSG = 'role must be one of Cashier, Manager, InventoryStaff.';

export class CreateEmployeeDto {
  @Transform(trim)
  @IsString() @IsNotEmpty({ message: 'firstName is required.' })
  @MaxLength(50, { message: 'firstName must be at most 50 characters.' })
  firstName: string;

  @Transform(trim)
  @IsString() @IsNotEmpty({ message: 'lastName is required.' })
  @MaxLength(50, { message: 'lastName must be at most 50 characters.' })
  lastName: string;

  @Transform(trim)
  @IsString() @IsNotEmpty({ message: 'username is required.' })
  @MaxLength(30, { message: 'username must be at most 30 characters.' })
  @Matches(/^[A-Za-z0-9._-]+$/, {
    message: 'username may only contain letters, numbers, dots, dashes, and underscores.',
  })
  username: string;

  @IsString({ message: 'password must be a string.' })
  @IsStrongPassword('username')
  password: string;

  @IsIn(ROLE_VALUES, { message: ROLE_MSG })
  role: Role;

  @IsOptional()
  @Transform(trim)
  @IsEmail({}, { message: 'email must be a valid email address.' })
  @MaxLength(100, { message: 'email must be at most 100 characters.' })
  email?: string;
}

export class UpdateEmployeeDto {
  @IsOptional() @Transform(trim)
  @IsString() @IsNotEmpty({ message: 'firstName cannot be empty.' })
  @MaxLength(50, { message: 'firstName must be at most 50 characters.' })
  firstName?: string;

  @IsOptional() @Transform(trim)
  @IsString() @IsNotEmpty({ message: 'lastName cannot be empty.' })
  @MaxLength(50, { message: 'lastName must be at most 50 characters.' })
  lastName?: string;

  @IsOptional()
  @IsIn(ROLE_VALUES, { message: ROLE_MSG })
  role?: Role;

  @IsOptional() @Transform(trim)
  @IsEmail({}, { message: 'email must be a valid email address.' })
  @MaxLength(100, { message: 'email must be at most 100 characters.' })
  email?: string;

  @IsOptional()
  @IsBoolean({ message: 'isActive must be true or false.' })
  isActive?: boolean;

  @IsOptional()
  @IsString({ message: 'password must be a string.' })
  @IsStrongPassword()
  password?: string;
}

export class EmployeeQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsIn(ROLE_VALUES, { message: ROLE_MSG })
  role?: Role;
}
