import {
  Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseIntPipe, Patch, Post, Query, Res, UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiCreatedResponse, ApiNoContentResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { Response } from 'express';
import { ApiErrorResponse } from '../common/swagger/api-error-response.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { CurrentUser } from '../auth/current-user.decorator';
import type { AuthUser } from '../auth/jwt.strategy';
import { EventsService } from './events.service';
import { Event } from './event.entity';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { FindEventsQueryDto } from './dto/find-events-query.dto';

@ApiTags('events')
@Controller('events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  // GET /events                    -> all events
  // GET /events?venue=...          -> only events at this venue
  // GET /events?page=2&limit=5     -> one page; X-Total-Count = number of all matches
  @Get()
  @ApiOkResponse({ type: [Event], description: 'header X-Total-Count = število vseh zadetkov' })
  @ApiErrorResponse(HttpStatus.BAD_REQUEST, 'page must not be less than 1', '/events?page=0')
  async findAll(@Query() query: FindEventsQueryDto, @Res({ passthrough: true }) res: Response) {
    const [events, total] = await this.eventsService.findAll(query);
    res.setHeader('X-Total-Count', String(total));
    return events;
  }

  @Get(':id')
  @ApiOkResponse({ type: Event })
  @ApiErrorResponse(HttpStatus.NOT_FOUND, 'Event 999 not found', '/events/999')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.eventsService.findOne(id);
  }

  // Authorization matrix (see README):
  //   POST    organizer, admin     (the event belongs to whoever creates it)
  //   PATCH   organizer (own), admin (any)   — ownership is checked in the service
  //   DELETE  admin
  // Guard order matters: JwtAuthGuard first (401), then RolesGuard (403).

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('organizer', 'admin')
  @ApiBearerAuth()
  @ApiCreatedResponse({ type: Event })
  @ApiErrorResponse(HttpStatus.BAD_REQUEST, 'capacity must be an integer number', '/events')
  @ApiErrorResponse(HttpStatus.UNAUTHORIZED, 'Unauthorized', '/events')
  @ApiErrorResponse(HttpStatus.FORBIDDEN, 'Forbidden resource', '/events')
  create(@Body() dto: CreateEventDto, @CurrentUser() user: AuthUser) {
    return this.eventsService.create(dto, user);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('organizer', 'admin')
  @ApiBearerAuth()
  @ApiOkResponse({ type: Event })
  @ApiErrorResponse(HttpStatus.BAD_REQUEST, 'capacity must not be less than 1', '/events/2')
  @ApiErrorResponse(HttpStatus.UNAUTHORIZED, 'Unauthorized', '/events/2')
  @ApiErrorResponse(HttpStatus.FORBIDDEN, 'You can only change your own events', '/events/5')
  @ApiErrorResponse(HttpStatus.NOT_FOUND, 'Event 999 not found', '/events/999')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateEventDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.eventsService.update(id, dto, user);
  }

  // 204 No Content: deleted, nothing to send back
  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiBearerAuth()
  @ApiNoContentResponse()
  @ApiErrorResponse(HttpStatus.UNAUTHORIZED, 'Unauthorized', '/events/9')
  @ApiErrorResponse(HttpStatus.FORBIDDEN, 'Forbidden resource', '/events/9')
  @ApiErrorResponse(HttpStatus.NOT_FOUND, 'Event 999 not found', '/events/999')
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.eventsService.remove(id);
  }
}
