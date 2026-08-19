import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Req } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { EventsService } from './events.service';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import type { EventStatus } from '@prisma/client';
import type { AuthenticatedRequest } from '../auth/types/authenticated-request';

@Controller('events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Get()
  findAll(
    @Query('categoryId') categoryId?: string,
    @Query('status') status?: EventStatus,
    @Query('featured') featured?: string,
    @Query('search') search?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.eventsService.findAll({
      categoryId,
      status: status ?? ('PUBLISHED' as EventStatus),
      featured: featured === 'true' ? true : featured === 'false' ? false : undefined,
      search,
      page: page ? parseInt(page, 10) : undefined,
      limit: limit ? parseInt(limit, 10) : undefined,
    });
  }

  @Get(':idOrSlug')
  findOne(@Param('idOrSlug') idOrSlug: string) {
    return this.eventsService.findOne(idOrSlug, 'PUBLISHED');
  }

  @Post()
  @UseGuards(AuthGuard('access-token'))
  create(@Body() dto: CreateEventDto, @Req() req: AuthenticatedRequest) {
    return this.eventsService.create(dto, req.user.id);
  }

  @Put(':id')
  @UseGuards(AuthGuard('access-token'))
  update(
    @Param('id') id: string,
    @Body() dto: UpdateEventDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.eventsService.update(id, dto, req.user.id, req.user.role);
  }

  @Put(':id/status')
  @UseGuards(AuthGuard('access-token'))
  updateStatus(
    @Param('id') id: string,
    @Body('status') status: EventStatus,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.eventsService.updateStatus(id, status, req.user.id, req.user.role);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('access-token'))
  remove(@Param('id') id: string, @Req() req: AuthenticatedRequest) {
    return this.eventsService.remove(id, req.user.id, req.user.role);
  }
}
