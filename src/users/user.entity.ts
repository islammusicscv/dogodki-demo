import { ApiProperty } from '@nestjs/swagger';
import { Exclude } from 'class-transformer';
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

export type Role = 'visitor' | 'organizer' | 'admin';

@Entity()
export class User {
  @ApiProperty({ example: 3 })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ example: 'obiskovalec@dogodki.test' })
  @Column({ unique: true })
  email: string;

  // bcrypt hash, never the password itself. Never serialized.
  @Exclude()
  @Column()
  passwordHash: string;

  @ApiProperty({ example: 'visitor', enum: ['visitor', 'organizer', 'admin'] })
  @Column()
  role: Role;

  @ApiProperty({ example: '2026-10-01T09:00:00.000Z' })
  @Column()
  createdAt: string;
}
