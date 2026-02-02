import { Transform } from 'class-transformer';
import { IsString, IsEmail, Matches, IsEnum, MinLength, MaxLength, IsNotEmpty } from 'class-validator';
import { Role } from 'src/users/role.enum';

export class RegisterDTO {
  @IsEmail()
  @Transform(({ value }) => {
    if (typeof value === 'string') return value.trim().toLowerCase();
    return value;
  })
  email: string;

  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters long' })
  @MaxLength(50, { message: 'Password must not exceed 50 characters' })
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,50}$/, {
    message: 'Password must contain at least one lowercase letter, one uppercase letter, and one digit'
  })
  password: string;

  @IsString()
  @IsNotEmpty({ message: 'Name cannot be empty' })
  @Matches(/^[a-zA-Z\s]+$/, {
    message: 'Name must contain only letters and spaces'
  })
  @Transform(({ value }) => {
    if (typeof value === 'string') return value.trim();
    return value;
  })
  name: string;

  @IsEnum(Role, {
    message: 'Role must be either user or admin'
  })
  role: Role;
}