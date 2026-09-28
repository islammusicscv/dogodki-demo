import { ApiProperty } from '@nestjs/swagger';
import { IsIn } from 'class-validator';
import type { Role } from '../user.entity';

export class ChangeRoleDto {
  @ApiProperty({ enum: ['visitor', 'organizer', 'admin'], example: 'organizer' })
  @IsIn(['visitor', 'organizer', 'admin'])
  role: Role;
}
