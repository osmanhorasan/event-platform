import { Injectable, NotFoundException, ConflictException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { EventStatus } from '@prisma/client';

const CACHE_TTL = {
  EVENT_LIST: 60,
  EVENT_DETAIL: 120,
  CATEGORY_LIST: 300,
};

@Injectable()
export class EventsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async findAll(options?: {
    categoryId?: string;
    status?: EventStatus;
    featured?: boolean;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const { categoryId, status, featured, search, page = 1, limit = 20 } = options || {};

    const cacheKey = `events:list:${status || 'all'}:${categoryId || 'all'}:${featured || 'all'}:${search || 'none'}:${page}:${limit}`;

    const cached = await this.redis.get(cacheKey);
    if (cached) {
      return JSON.parse(cached);
    }

    const where: Record<string, unknown> = {};
    where.deletedAt = null;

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

    const result = {
      events,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };

    await this.redis.setWithExpiry(cacheKey, JSON.stringify(result), CACHE_TTL.EVENT_LIST);

    return result;
  }

  async findOne(idOrSlug: string, statusFilter?: string) {
    const cacheKey = `event:detail:${idOrSlug}:${statusFilter || 'any'}`;

    const cached = await this.redis.get(cacheKey);
    if (cached) {
      return JSON.parse(cached);
    }

    const where: Record<string, unknown> = { OR: [{ id: idOrSlug }, { slug: idOrSlug }] };
    if (statusFilter) {
      where.status = statusFilter;
    }
    const event = await this.prisma.event.findFirst({
      where,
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

    await this.redis.setWithExpiry(cacheKey, JSON.stringify(event), CACHE_TTL.EVENT_DETAIL);

    return event;
  }

  async create(dto: CreateEventDto, organizerId: string) {
    const existing = await this.prisma.event.findUnique({
      where: { slug: dto.slug },
    });

    if (existing) {
      throw new ConflictException('Event with this slug already exists');
    }

    const event = await this.prisma.event.create({
      data: {
        ...dto,
        organizerId,
        date: new Date(dto.date),
        dateEnd: dto.dateEnd ? new Date(dto.dateEnd) : undefined,
        doorsOpen: dto.doorsOpen ? new Date(dto.doorsOpen) : undefined,
      },
      include: { category: true, venue: true },
    });

    await this.invalidateEventCaches();

    return event;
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

    const updated = await this.prisma.event.update({
      where: { id },
      data: {
        ...dto,
        date: dto.date ? new Date(dto.date) : undefined,
        dateEnd: dto.dateEnd ? new Date(dto.dateEnd) : undefined,
        doorsOpen: dto.doorsOpen ? new Date(dto.doorsOpen) : undefined,
      },
      include: { category: true, venue: true },
    });

    await this.invalidateEventCaches(id);

    return updated;
  }

  async updateStatus(id: string, status: EventStatus, userId: string, userRole: string) {
    const event = await this.prisma.event.findUnique({ where: { id } });

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    if (event.organizerId !== userId && userRole !== 'ADMIN') {
      throw new ForbiddenException('You can only update your own events');
    }

    const updated = await this.prisma.event.update({
      where: { id },
      data: { status },
      include: { category: true, venue: true },
    });

    await this.invalidateEventCaches(id);

    return updated;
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

    await this.prisma.event.update({
      where: { id },
      data: { deletedAt: new Date() },
    });

    await this.invalidateEventCaches(id);

    return { message: 'Event deleted' };
  }

  private async invalidateEventCaches(eventId?: string) {
    const keys = await this.redis.redis.keys('events:list:*');
    if (keys.length > 0) {
      await this.redis.redis.del(...keys);
    }

    const detailKeys = await this.redis.redis.keys('event:detail:*');
    if (detailKeys.length > 0) {
      await this.redis.redis.del(...detailKeys);
    }

    if (eventId) {
      await this.redis.del(`event:detail:${eventId}:any`);
    }
  }
}
