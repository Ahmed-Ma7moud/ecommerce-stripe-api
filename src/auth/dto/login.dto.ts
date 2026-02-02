import { Transform } from 'class-transformer';
import { IsString, IsEmail, IsNotEmpty } from 'class-validator';

export class LoginDTO {
  @IsEmail()
  @Transform(({ value }) => {
    if (typeof value === 'string') return value.trim().toLowerCase();
    return value;
  })
  email: string;

  @IsString()
  @IsNotEmpty()
  password: string;
}