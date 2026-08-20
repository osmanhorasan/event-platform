import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { CouponsService } from './coupons.service';
import { CreateCouponDto } from './dto/create-coupon.dto';
import { UpdateCouponDto } from './dto/update-coupon.dto';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('coupons')
export class CouponsController {
  constructor(private readonly couponsService: CouponsService) {}

  @Get('validate')
  validate(@Query('code') code: string, @Query('eventId') eventId?: string) {
    return this.couponsService.validate(code, eventId);
  }

  @Get()
  @UseGuards(AuthGuard('access-token'), RolesGuard)
  @Roles('ADMIN', 'ORGANIZER')
  findAll() {
    return this.couponsService.findAll();
  }

  @Get(':id')
  @UseGuards(AuthGuard('access-token'), RolesGuard)
  @Roles('ADMIN', 'ORGANIZER')
  findOne(@Param('id') id: string) {
    return this.couponsService.findOne(id);
  }

  @Post()
  @UseGuards(AuthGuard('access-token'), RolesGuard)
  @Roles('ADMIN', 'ORGANIZER')
  create(@Body() dto: CreateCouponDto) {
    return this.couponsService.create(dto);
  }

  @Put(':id')
  @UseGuards(AuthGuard('access-token'), RolesGuard)
  @Roles('ADMIN', 'ORGANIZER')
  update(@Param('id') id: string, @Body() dto: UpdateCouponDto) {
    return this.couponsService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('access-token'), RolesGuard)
  @Roles('ADMIN', 'ORGANIZER')
  remove(@Param('id') id: string) {
    return this.couponsService.remove(id);
  }
}
