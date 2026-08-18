import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Req } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { TicketsService } from './tickets.service';
import { CreateTicketTypeDto } from './dto/create-ticket-type.dto';
import { UpdateTicketTypeDto } from './dto/update-ticket-type.dto';
import type { AuthenticatedRequest } from '../auth/types/authenticated-request';

@Controller()
export class TicketsController {
  constructor(private readonly ticketsService: TicketsService) {}

  @Get('events/:eventId/tickets')
  findByEvent(@Param('eventId') eventId: string) {
    return this.ticketsService.findByEvent(eventId);
  }

  @Get('tickets/:id')
  findOne(@Param('id') id: string) {
    return this.ticketsService.findOne(id);
  }

  @Post('events/:eventId/tickets')
  @UseGuards(AuthGuard('access-token'))
  create(
    @Param('eventId') eventId: string,
    @Body() dto: CreateTicketTypeDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.ticketsService.create(eventId, dto, req.user.id, req.user.role);
  }

  @Put('tickets/:id')
  @UseGuards(AuthGuard('access-token'))
  update(
    @Param('id') id: string,
    @Body() dto: UpdateTicketTypeDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.ticketsService.update(id, dto, req.user.id, req.user.role);
  }

  @Delete('tickets/:id')
  @UseGuards(AuthGuard('access-token'))
  remove(@Param('id') id: string, @Req() req: AuthenticatedRequest) {
    return this.ticketsService.remove(id, req.user.id, req.user.role);
  }
}
