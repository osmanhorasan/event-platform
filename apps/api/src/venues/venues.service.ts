import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateVenueDto } from './dto/create-venue.dto';
import { UpdateVenueDto } from './dto/update-venue.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class VenuesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(city?: string) {
    const where = city ? { city: { contains: city, mode: 'insensitive' as const } } : {};

    return this.prisma.venue.findMany({
      where,
      orderBy: { name: 'asc' },
      include: { _count: { select: { events: true } } },
    });
  }

  async findOne(id: string) {
    const venue = await this.prisma.venue.findUnique({
      where: { id },
      include: { _count: { select: { events: true } } },
    });

    if (!venue) {
      throw new NotFoundException('Venue not found');
    }

    return venue;
  }

  async create(dto: CreateVenueDto) {
    return this.prisma.venue.create({
      data: {
        ...dto,
        mapConfig: dto.mapConfig as Prisma.InputJsonValue,
      },
    });
  }

  async update(id: string, dto: UpdateVenueDto) {
    await this.findOne(id);
    return this.prisma.venue.update({
      where: { id },
      data: {
        ...dto,
        mapConfig: dto.mapConfig as Prisma.InputJsonValue,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    const eventCount = await this.prisma.event.count({ where: { venueId: id } });

    if (eventCount > 0) {
      throw new ConflictException('Cannot delete venue with associated events');
    }

    return this.prisma.venue.delete({ where: { id } });
  }
}
