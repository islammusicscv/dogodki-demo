import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose } from 'class-transformer';
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class Event {
  @ApiProperty({ example: 1 })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ example: 'Jazz večer' })
  @Column()
  title: string;

  @ApiProperty({ example: 'Kino Šiška, Ljubljana' })
  @Column()
  venue: string;

  // ISO 8601 in UTC, e.g. "2026-11-12T19:00:00.000Z"
  @ApiProperty({ example: '2026-11-12T18:00:00.000Z' })
  @Column()
  startsAt: string;

  @ApiProperty({ example: 300 })
  @Column()
  capacity: number;

  // How many seats are sold. Changed ONLY by EventsService.reserveSeats (atomic).
  @Exclude()
  @Column({ default: 0 })
  soldSeats: number;

  // Computed for the client (wireframe S0-9): not a column.
  @ApiProperty({ example: 294 })
  @Expose()
  get availableSeats(): number {
    return this.capacity - this.soldSeats;
  }

  // Money is stored in cents (integer): 1800 = 18,00 EUR
  // Who created the event. Only this organizer (or an admin) may change it.
  @ApiProperty({ example: 2 })
  @Column()
  organizerId: number;

  @ApiProperty({ example: 1800, description: 'cena v centih' })
  @Column()
  ticketPriceCents: number;
}
