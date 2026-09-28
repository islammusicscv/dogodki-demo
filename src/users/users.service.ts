import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { hash } from 'bcryptjs';
import { Repository } from 'typeorm';
import { Role, User } from './user.entity';

// bcrypt cost factor: 2^10 rounds. Higher = slower to guess, slower to log in.
export const BCRYPT_ROUNDS = 10;

@Injectable()
export class UsersService {
  constructor(@InjectRepository(User) private readonly repo: Repository<User>) {}

  findByEmail(email: string) {
    return this.repo.findOneBy({ email: email.toLowerCase() });
  }

  async findOne(id: number) {
    const user = await this.repo.findOneBy({ id });
    if (!user) throw new NotFoundException(`User ${id} not found`);
    return user;
  }

  async create(email: string, password: string, role: Role) {
    if (await this.findByEmail(email)) {
      throw new ConflictException('Email already registered');
    }
    return this.repo.save(
      this.repo.create({
        email: email.toLowerCase(),
        passwordHash: await hash(password, BCRYPT_ROUNDS),
        role,
        createdAt: new Date().toISOString(),
      }),
    );
  }
}
