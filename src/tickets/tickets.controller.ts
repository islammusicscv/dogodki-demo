import { Body, Controller, Get, HttpStatus, Param, ParseIntPipe, Post, SerializeOptions, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { ApiErrorResponse } from '../common/swagger/api-error-response.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { CurrentUser } from '../auth/current-user.decorator';
import type { AuthUser } from '../auth/jwt.strategy';
import { TicketsService } from './tickets.service';
import { Ticket } from './ticket.entity';
import { CreateTicketDto } from './dto/create-ticket.dto';

@ApiTags('tickets')
@Controller()
export class TicketsController {
  constructor(private readonly ticketsService: TicketsService) {}

  // Nested route: tickets of one event (without entry codes)
  @Get('events/:eventId/tickets')
  @ApiOkResponse({ type: [Ticket] })
  @ApiErrorResponse(HttpStatus.NOT_FOUND, 'Event 999 not found', '/events/999/tickets')
  findByEvent(@Param('eventId', ParseIntPipe) eventId: number) {
    return this.ticketsService.findByEvent(eventId);
  }

  // Buy tickets for one event. Only visitors buy; the buyer comes from the token.
  @Post('events/:eventId/tickets')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('visitor')
  @ApiBearerAuth()
  @SerializeOptions({ groups: ['owner'] })
  @ApiCreatedResponse({ type: Ticket })
  @ApiErrorResponse(HttpStatus.BAD_REQUEST, 'quantity must not be greater than 10', '/events/1/tickets')
  @ApiErrorResponse(HttpStatus.UNAUTHORIZED, 'Unauthorized', '/events/1/tickets')
  @ApiErrorResponse(HttpStatus.FORBIDDEN, 'Forbidden resource', '/events/1/tickets')
  @ApiErrorResponse(HttpStatus.NOT_FOUND, 'Event 999 not found', '/events/999/tickets')
  @ApiErrorResponse(HttpStatus.CONFLICT, 'Not enough seats for event 1', '/events/1/tickets', 'ni dovolj prostih mest')
  purchase(
    @Param('eventId', ParseIntPipe) eventId: number,
    @Body() dto: CreateTicketDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.ticketsService.purchase(eventId, user.id, dto);
  }

  // My tickets, WITH entry codes: the owner may see them.
  // Declared before 'tickets/:id', otherwise "me" would be taken as an :id.
  @Get('tickets/me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @SerializeOptions({ groups: ['owner'] })
  @ApiOkResponse({ type: [Ticket] })
  @ApiErrorResponse(HttpStatus.UNAUTHORIZED, 'Unauthorized', '/tickets/me')
  findMine(@CurrentUser() user: AuthUser) {
    return this.ticketsService.findMine(user.id);
  }

  @Get('tickets/:id')
  @ApiOkResponse({ type: Ticket })
  @ApiErrorResponse(HttpStatus.NOT_FOUND, 'Ticket 999 not found', '/tickets/999')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.ticketsService.findOne(id);
  }
}
