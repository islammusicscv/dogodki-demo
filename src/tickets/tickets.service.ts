import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Ticket } from './ticket.entity';
import { EventsService } from '../events/events.service';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { generateTicketCode } from './ticket-code';

@Injectable()
export class TicketsService {
  constructor(
    @InjectRepository(Ticket) private readonly repo: Repository<Ticket>,
    private readonly eventsService: EventsService,
  ) {}

  async findByEvent(eventId: number) {
    await this.eventsService.findOne(eventId); // 404 if the event does not exist
    return this.repo.find({ where: { eventId }, order: { id: 'ASC' } });
  }

  async findOne(id: number) {
    const ticket = await this.repo.findOneBy({ id });
    if (!ticket) throw new NotFoundException(`Ticket ${id} not found`);
    return ticket;
  }

  // All tickets of one user, newest first.
  findMine(userId: number) {
    return this.repo.find({ where: { userId }, order: { id: 'DESC' } });
  }

  async purchase(eventId: number, userId: number, dto: CreateTicketDto) {
    const event = await this.eventsService.findOne(eventId); // 404 if missing
    // 1) Take the seats atomically (EventsService owns the event table).
    if (!(await this.eventsService.reserveSeats(eventId, dto.quantity))) {
      throw new ConflictException(`Not enough seats for event ${eventId}`);
    }
    // 2) Save the ticket. If that fails, give the seats back (compensation).
    try {
      return await this.repo.save(
        this.repo.create({
          eventId,
          userId,
          quantity: dto.quantity,
          // The price comes from the database, never from the client.
          totalCents: dto.quantity * event.ticketPriceCents,
          createdAt: new Date().toISOString(),
          code: generateTicketCode(),
        }),
      );
    } catch (error) {
      await this.eventsService.releaseSeats(eventId, dto.quantity);
      throw error;
    }
  }
}
