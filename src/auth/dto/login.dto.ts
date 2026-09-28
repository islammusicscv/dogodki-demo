import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class LoginDto {
  @ApiProperty({ example: 'obiskovalec@dogodki.test' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'dogodki-obisk' })
  @IsString()
  @IsNotEmpty()
  password: string;
}
