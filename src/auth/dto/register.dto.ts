import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

// No role here: a new account is always a visitor (the client does not decide).
export class RegisterDto {
  @ApiProperty({ example: 'nova@dogodki.test' })
  @IsEmail()
  email: string;

  // bcrypt uses only the first 72 bytes of a password
  @ApiProperty({ example: 'dolgo-geslo-123', minLength: 8, maxLength: 72 })
  @IsString()
  @MinLength(8)
  @MaxLength(72)
  password: string;
}
