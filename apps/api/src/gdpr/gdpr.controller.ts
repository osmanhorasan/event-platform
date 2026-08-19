import { Controller, Get, Delete, UseGuards, Request, Version } from '@nestjs/common';
import { GdprService } from './gdpr.service';
import { AccessTokenGuard } from '../auth/guards/access-token.guard';

@Controller('user')
export class GdprController {
  constructor(private readonly gdprService: GdprService) {}

  @Get('export')
  @Version('1')
  @UseGuards(AccessTokenGuard)
  async exportData(@Request() req: any) {
    return this.gdprService.exportUserData(req.user.id);
  }

  @Delete('account')
  @Version('1')
  @UseGuards(AccessTokenGuard)
  async deleteAccount(@Request() req: any) {
    return this.gdprService.deleteAccount(req.user.id);
  }
}
