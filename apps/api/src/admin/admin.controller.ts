import { Controller, Get, Put, Post, Param, Query, Body, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { AdminService } from './admin.service';
import { OrganizationsService } from '../organizations/organizations.service';
import { OrgPlan, UserRole, EventStatus } from '@prisma/client';

@Controller('admin')
@UseGuards(AuthGuard('access-token'), RolesGuard)
@Roles('ADMIN')
export class AdminController {
  constructor(
    private readonly adminService: AdminService,
    private readonly organizationsService: OrganizationsService,
  ) {}

  @Get('dashboard')
  getDashboard() {
    return this.adminService.getDashboard();
  }

  @Get('users')
  getUsers(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('role') role?: UserRole,
    @Query('search') search?: string,
  ) {
    return this.adminService.getUsers({
      page: page ? parseInt(page, 10) : undefined,
      limit: limit ? parseInt(limit, 10) : undefined,
      role,
      search,
    });
  }

  @Put('users/:id')
  updateUser(
    @Param('id') id: string,
    @Body() data: { role?: UserRole; isActive?: boolean },
  ) {
    return this.adminService.updateUser(id, data);
  }

  @Get('events')
  getEvents(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: EventStatus,
    @Query('search') search?: string,
  ) {
    return this.adminService.getEvents({
      page: page ? parseInt(page, 10) : undefined,
      limit: limit ? parseInt(limit, 10) : undefined,
      status,
      search,
    });
  }

  @Put('events/:id/status')
  updateEventStatus(
    @Param('id') id: string,
    @Body('status') status: EventStatus,
  ) {
    return this.adminService.updateEventStatus(id, status);
  }

  @Get('plugins')
  getPlugins() {
    return this.adminService.getPlugins();
  }

  @Post('plugins/:id/toggle')
  togglePlugin(@Param('id') id: string) {
    return this.adminService.togglePlugin(id);
  }

  @Get('reports')
  getReports(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.adminService.getReports({ startDate, endDate });
  }

  @Get('applications')
  listApplications(@Query('status') status?: string) {
    return this.organizationsService.listApplications(status);
  }

  @Post('applications/:id/approve')
  approveApplication(@Param('id') id: string) {
    return this.organizationsService.approveApplication(id);
  }

  @Post('applications/:id/reject')
  rejectApplication(@Param('id') id: string) {
    return this.organizationsService.rejectApplication(id);
  }

  @Get('organizations')
  listOrganizations() {
    return this.organizationsService.listOrganizations();
  }

  @Put('organizations/:id/plan')
  setPlan(@Param('id') id: string, @Body('plan') plan: OrgPlan) {
    return this.organizationsService.setPlan(id, plan);
  }

  @Put('organizations/:id/status')
  setOrgStatus(
    @Param('id') id: string,
    @Body('status') status: 'PENDING' | 'ACTIVE' | 'SUSPENDED',
  ) {
    return this.organizationsService.setStatus(id, status);
  }

  @Get('payouts')
  listPayouts(@Query('status') status?: string) {
    return this.organizationsService.listPayouts(status);
  }

  @Post('payouts/:id/paid')
  markPayoutPaid(@Param('id') id: string, @Body('note') note?: string) {
    return this.organizationsService.markPayoutPaid(id, note);
  }

  @Post('payouts/:id/reject')
  rejectPayout(@Param('id') id: string, @Body('note') note?: string) {
    return this.organizationsService.rejectPayout(id, note);
  }
}
