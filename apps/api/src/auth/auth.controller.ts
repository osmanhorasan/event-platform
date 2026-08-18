import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import type { AuthenticatedRequest } from './types/authenticated-request';

import { AuthService } from './auth.service';
import { AccessTokenGuard } from './guards/access-token.guard';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import type { Request } from 'express';
import type { AuthenticatedUser } from './types/auth.types';
import { ApiBearerAuth } from '@nestjs/swagger';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { LogoutDto } from './dto/logout.dto';

@ApiBearerAuth()
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  login(@Body() dto: LoginDto, @Req() request: Request) {
    return this.authService.login(dto, {
      ipAddress: request.ip,
      userAgent: request.get('user-agent') ?? null,
      deviceName: request.get('user-agent') ?? null,
    });
  }

  @Get('me')
  @UseGuards(AccessTokenGuard)
  me(@Req() request: Request) {
    return request.user;
  }

  @Get('sessions')
  @UseGuards(AccessTokenGuard)
  getSessions(@Req() request: AuthenticatedRequest) {
    return this.authService.getSessions(request.user.id);
  }

  @Delete('sessions/:id')
  @UseGuards(AccessTokenGuard)
  revokeSession(
    @Req() request: AuthenticatedRequest,
    @Param('id') sessionId: string,
  ) {
    return this.authService.revokeSession(request.user.id, sessionId);
  }

  @Post('refresh')
  refresh(@Body() dto: RefreshTokenDto) {
    return this.authService.refresh(dto.refreshToken);
  }

  @Post('logout')
  logout(@Body() dto: LogoutDto) {
    return this.authService.logout(dto.refreshToken);
  }
  @Post('logout-all')
  @UseGuards(AccessTokenGuard)
  logoutAll(@Req() request: AuthenticatedRequest) {
    return this.authService.logoutAll(request.user.id);
  }
}
