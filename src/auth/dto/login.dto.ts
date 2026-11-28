import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class LoginDto {
  @IsString({ message: 'username must be a string.' })
  @IsNotEmpty({ message: 'username is required.' })
  @MaxLength(30, { message: 'username must be at most 30 characters.' })
  username: string;

  @IsString({ message: 'password must be a string.' })
  @IsNotEmpty({ message: 'password is required.' })
  @MaxLength(72, { message: 'password must be at most 72 characters.' })
  password: string;
}
