import { Controller, Get, Param, Query, UseGuards, Req } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { OrganizerService } from './organizer.service';
import type { AuthenticatedRequest } from '../auth/types/authenticated-request';

@Controller('organizer')
@UseGuards(AuthGuard('access-token'), RolesGuard)
@Roles('ORGANIZER', 'ADMIN')
export class OrganizerController {
  constructor(private readonly organizerService: OrganizerService) {}

  @Get('dashboard')
  getDashboard(@Req() req: AuthenticatedRequest) {
    return this.organizerService.getDashboard(req.user.id);
  }

  @Get('events')
  getEvents(
    @Req() req: AuthenticatedRequest,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: string,
  ) {
    return this.organizerService.getEvents(req.user.id, {
      page: page ? parseInt(page, 10) : undefined,
      limit: limit ? parseInt(limit, 10) : undefined,
      status,
    });
  }

  @Get('events/:eventId')
  getEventDetail(
    @Param('eventId') eventId: string,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.organizerService.getEventDetail(eventId, req.user.id);
  }

  @Get('events/:eventId/orders')
  getEventOrders(
    @Param('eventId') eventId: string,
    @Req() req: AuthenticatedRequest,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: string,
  ) {
    return this.organizerService.getEventOrders(eventId, req.user.id, {
      page: page ? parseInt(page, 10) : undefined,
      limit: limit ? parseInt(limit, 10) : undefined,
      status,
    });
  }

  @Get('orders/:orderId')
  getOrder(@Req() req: AuthenticatedRequest, @Param('orderId') orderId: string) {
    return this.organizerService.getOrderById(req.user.id, orderId);
  }

  @Get('orders')
  getAllOrders(
    @Req() req: AuthenticatedRequest,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: string,
    @Query('search') search?: string,
  ) {
    return this.organizerService.getAllOrders(req.user.id, {
      page: page ? parseInt(page, 10) : undefined,
      limit: limit ? parseInt(limit, 10) : undefined,
      status,
      search,
    });
  }

  @Get('reports')
  getReports(
    @Req() req: AuthenticatedRequest,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.organizerService.getReports(req.user.id, { startDate, endDate });
  }
}
