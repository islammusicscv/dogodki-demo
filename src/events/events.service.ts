import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Event } from './event.entity';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { FindEventsQueryDto } from './dto/find-events-query.dto';
import type { AuthUser } from '../auth/jwt.strategy';

@Injectable()
export class EventsService {
  constructor(@InjectRepository(Event) private readonly repo: Repository<Event>) {}

  // Returns [events, total]. Without page and limit: all events (as before).
  findAll(query: FindEventsQueryDto) {
    const paginated = query.page !== undefined || query.limit !== undefined;
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const qb = this.repo.createQueryBuilder('e');
    if (query.q) {
      // The user's text goes in as a PARAMETER (:q), never glued into the SQL string.
      // % and _ are wildcards in LIKE, so we escape them: "50%" means "50%".
      qb.andWhere("(e.title LIKE :q ESCAPE '\\' OR e.venue LIKE :q ESCAPE '\\')", {
        q: `%${escapeLike(query.q)}%`,
      });
    }
    if (query.venue) qb.andWhere('e.venue = :venue', { venue: query.venue });
    // id as a tie-breaker: pages must be stable when two events start at the same time
    qb.orderBy('e.startsAt', 'ASC').addOrderBy('e.id', 'ASC');
    if (paginated) qb.skip((page - 1) * limit).take(limit);
    return qb.getManyAndCount();
  }

  async findOne(id: number) {
    const event = await this.repo.findOneBy({ id });
    if (!event) throw new NotFoundException(`Event ${id} not found`);
    return event;
  }

  // The organizer is the logged-in user, never a field from the request body.
  create(dto: CreateEventDto, user: AuthUser) {
    return this.repo.save(this.repo.create({ ...dto, organizerId: user.id }));
  }

  async update(id: number, dto: UpdateEventDto, user: AuthUser) {
    const event = await this.findOne(id); // 404 first: the event must exist
    this.assertCanManage(event, user); // then 403: is it yours?
    if (dto.capacity !== undefined && dto.capacity < event.soldSeats) {
      throw new ConflictException(`Capacity cannot be lower than ${event.soldSeats} sold seats`);
    }
    return this.repo.save(this.repo.merge(event, dto));
  }

  // Ownership depends on data (event.organizerId), so it is checked here,
  // in the service, and not in a guard (a guard sees only the request).
  private assertCanManage(event: Event, user: AuthUser) {
    if (user.role !== 'admin' && event.organizerId !== user.id) {
      throw new ForbiddenException('You can only change your own events');
    }
  }

  async remove(id: number) {
    await this.repo.remove(await this.findOne(id));
  }

  // Takes `quantity` seats in ONE SQL statement: the check (enough seats?) and
  // the change cannot be separated by another request. false = not enough seats.
  async reserveSeats(eventId: number, quantity: number) {
    const result = await this.repo
      .createQueryBuilder()
      .update(Event)
      .set({ soldSeats: () => 'soldSeats + :quantity' })
      .where('id = :eventId AND soldSeats + :quantity <= capacity')
      .setParameters({ eventId, quantity })
      .execute();
    return result.affected === 1;
  }

  // Gives seats back (e.g. when the ticket could not be saved).
  async releaseSeats(eventId: number, quantity: number) {
    await this.repo
      .createQueryBuilder()
      .update(Event)
      .set({ soldSeats: () => 'soldSeats - :quantity' })
      .where('id = :eventId')
      .setParameters({ eventId, quantity })
      .execute();
  }
}

// Escape the LIKE wildcards (% and _) and the escape character itself.
function escapeLike(text: string) {
  return text.replace(/[\\%_]/g, (ch) => '\\' + ch);
}
