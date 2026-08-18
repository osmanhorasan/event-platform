import { Injectable, NotFoundException, ConflictException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { EventStatus } from '@prisma/client';

@Injectable()
export class EventsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(options?: {
    categoryId?: string;
    status?: EventStatus;
    featured?: boolean;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const { categoryId, status, featured, search, page = 1, limit = 20 } = options || {};

    const where: Record<string, unknown> = {};

    if (categoryId) where.categoryId = categoryId;
    if (status) where.status = status;
    if (featured !== undefined) where.isFeatured = featured;

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [events, total] = await Promise.all([
      this.prisma.event.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { date: 'asc' },
        include: {
          category: true,
          venue: true,
          organizer: {
            select: { id: true, firstName: true, lastName: true, email: true },
          },
          ticketTypes: {
            where: { isActive: true },
            select: { id: true, name: true, price: true, quantity: true, sold: true },
          },
        },
      }),
      this.prisma.event.count({ where }),
    ]);

    return {
      events,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(idOrSlug: string) {
    const event = await this.prisma.event.findFirst({
      where: { OR: [{ id: idOrSlug }, { slug: idOrSlug }] },
      include: {
        category: true,
        venue: true,
        organizer: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
        ticketTypes: {
          where: { isActive: true },
          orderBy: { price: 'asc' },
        },
        _count: { select: { orders: true } },
      },
    });

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    return event;
  }

  async create(dto: CreateEventDto, organizerId: string) {
    const existing = await this.prisma.event.findUnique({
      where: { slug: dto.slug },
    });

    if (existing) {
      throw new ConflictException('Event with this slug already exists');
    }

    return this.prisma.event.create({
      data: {
        ...dto,
        organizerId,
        date: new Date(dto.date),
        dateEnd: dto.dateEnd ? new Date(dto.dateEnd) : undefined,
        doorsOpen: dto.doorsOpen ? new Date(dto.doorsOpen) : undefined,
      },
      include: { category: true, venue: true },
    });
  }

  async update(id: string, dto: UpdateEventDto, userId: string, userRole: string) {
    const event = await this.prisma.event.findUnique({ where: { id } });

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    if (event.organizerId !== userId && userRole !== 'ADMIN') {
      throw new ForbiddenException('You can only edit your own events');
    }

    if (dto.slug) {
      const existing = await this.prisma.event.findFirst({
        where: { slug: dto.slug, id: { not: id } },
      });

      if (existing) {
        throw new ConflictException('Event with this slug already exists');
      }
    }

    return this.prisma.event.update({
      where: { id },
      data: {
        ...dto,
        date: dto.date ? new Date(dto.date) : undefined,
        dateEnd: dto.dateEnd ? new Date(dto.dateEnd) : undefined,
        doorsOpen: dto.doorsOpen ? new Date(dto.doorsOpen) : undefined,
      },
      include: { category: true, venue: true },
    });
  }

  async updateStatus(id: string, status: EventStatus, userId: string, userRole: string) {
    const event = await this.prisma.event.findUnique({ where: { id } });

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    if (event.organizerId !== userId && userRole !== 'ADMIN') {
      throw new ForbiddenException('You can only update your own events');
    }

    return this.prisma.event.update({
      where: { id },
      data: { status },
      include: { category: true, venue: true },
    });
  }

  async remove(id: string, userId: string, userRole: string) {
    const event = await this.prisma.event.findUnique({
      where: { id },
      include: { _count: { select: { orders: true } } },
    });

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    if (event.organizerId !== userId && userRole !== 'ADMIN') {
      throw new ForbiddenException('You can only delete your own events');
    }

    if (event._count.orders > 0) {
      throw new ConflictException('Cannot delete event with associated orders');
    }

    return this.prisma.event.delete({ where: { id } });
  }
}
