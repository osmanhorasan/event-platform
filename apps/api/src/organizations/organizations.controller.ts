import {
  Body,
  Controller,
  Get,
  Post,
  Put,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { OrganizationsService } from './organizations.service';
import type { AuthenticatedRequest } from '../auth/types/authenticated-request';
import { ApplyOrganizerDto } from './dto/apply-organizer.dto';
import { UpdateOrganizationDto } from './dto/update-organization.dto';
import { RequestPayoutDto } from './dto/request-payout.dto';

@Controller('organizations')
@UseGuards(AuthGuard('access-token'))
export class OrganizationsController {
  constructor(private readonly organizationsService: OrganizationsService) {}

  @Get('me')
  getMine(@Req() req: AuthenticatedRequest) {
    return this.organizationsService.getMine(req.user.id);
  }

  @Put('me')
  updateMine(@Req() req: AuthenticatedRequest, @Body() dto: UpdateOrganizationDto) {
    return this.organizationsService.updateMine(req.user.id, dto);
  }

  @Post('apply')
  apply(@Req() req: AuthenticatedRequest, @Body() dto: ApplyOrganizerDto) {
    return this.organizationsService.apply(req.user.id, dto);
  }

  @Get('applications/me')
  myApplications(@Req() req: AuthenticatedRequest) {
    return this.organizationsService.myApplications(req.user.id);
  }

  @Post('payouts')
  requestPayout(@Req() req: AuthenticatedRequest, @Body() dto: RequestPayoutDto) {
    return this.organizationsService.requestPayout(req.user.id, dto);
  }
}
