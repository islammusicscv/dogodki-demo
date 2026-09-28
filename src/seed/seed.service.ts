import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { readFileSync } from 'fs';
import { relativeDate } from './relative-date';
import { Event } from '../events/event.entity';
import { Ticket } from '../tickets/ticket.entity';
import { generateTicketCode } from '../tickets/ticket-code';
import { User } from '../users/user.entity';
import { BCRYPT_ROUNDS } from '../users/users.service';
import { hash } from 'bcryptjs';

// Fills an empty database from seed.json on startup.
// For a fresh start: npm run reset (deletes dogodki.db), then start the app again.
@Injectable()
export class SeedService implements OnApplicationBootstrap {
  constructor(private readonly dataSource: DataSource) {}

  async onApplicationBootstrap() {
    if ((await this.dataSource.getRepository(Event).count()) > 0) return;
    const seed = JSON.parse(readFileSync('seed.json', 'utf8'));
    // Development users: plain passwords in seed.json, only the hash in the database.
    const users = await Promise.all(
      seed.users.map(async (u: { id: number; email: string; password: string; role: string }) => ({
        id: u.id,
        email: u.email,
        passwordHash: await hash(u.password, BCRYPT_ROUNDS),
        role: u.role,
        createdAt: new Date().toISOString(),
      })),
    );
    await this.dataSource.getRepository(User).insert(users);
    const events = seed.events.map(
      ({ startsInDays, time, ...e }: { id: number; startsInDays: number; time: string }) => ({
        ...e,
        startsAt: relativeDate(startsInDays, time),
      }),
    );
    // soldSeats must match the seeded tickets
    const sold = (id: number) =>
      seed.tickets
        .filter((t: { eventId: number }) => t.eventId === id)
        .reduce((sum: number, t: { quantity: number }) => sum + t.quantity, 0);
    await this.dataSource
      .getRepository(Event)
      .insert(events.map((e: { id: number }) => ({ ...e, soldSeats: sold(e.id) })));
    // Entry codes are secret, so they are not in seed.json
    // (the repository is public): generate them on startup.
    const tickets = seed.tickets.map(
      ({ boughtDaysAgo, time, ...t }: { boughtDaysAgo: number; time: string }) => ({
        ...t,
        createdAt: relativeDate(-boughtDaysAgo, time),
        code: generateTicketCode(),
      }),
    );
    await this.dataSource.getRepository(Ticket).insert(tickets);
  }
}
