import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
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
    return this.repo.findAndCount({
      where: query.venue ? { venue: query.venue } : {},
      // id as a tie-breaker: pages must be stable when two events start at the same time
      order: { startsAt: 'ASC', id: 'ASC' },
      skip: paginated ? (page - 1) * limit : undefined,
      take: paginated ? limit : undefined,
    });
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
}
