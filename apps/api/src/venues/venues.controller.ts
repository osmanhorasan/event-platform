import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { VenuesService } from './venues.service';
import { CreateVenueDto } from './dto/create-venue.dto';
import { UpdateVenueDto } from './dto/update-venue.dto';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('venues')
export class VenuesController {
  constructor(private readonly venuesService: VenuesService) {}

  @Get()
  findAll(@Query('city') city?: string) {
    return this.venuesService.findAll(city);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.venuesService.findOne(id);
  }

  @Post()
  @UseGuards(AuthGuard('access-token'), RolesGuard)
  @Roles('ADMIN', 'ORGANIZER')
  create(@Body() dto: CreateVenueDto) {
    return this.venuesService.create(dto);
  }

  @Put(':id')
  @UseGuards(AuthGuard('access-token'), RolesGuard)
  @Roles('ADMIN', 'ORGANIZER')
  update(@Param('id') id: string, @Body() dto: UpdateVenueDto) {
    return this.venuesService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('access-token'), RolesGuard)
  @Roles('ADMIN')
  remove(@Param('id') id: string) {
    return this.venuesService.remove(id);
  }
}
