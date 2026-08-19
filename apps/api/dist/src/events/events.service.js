"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EventsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const redis_service_1 = require("../redis/redis.service");
const CACHE_TTL = {
    EVENT_LIST: 60,
    EVENT_DETAIL: 120,
    CATEGORY_LIST: 300,
};
let EventsService = class EventsService {
    prisma;
    redis;
    constructor(prisma, redis) {
        this.prisma = prisma;
        this.redis = redis;
    }
    async findAll(options) {
        const { categoryId, status, featured, search, page = 1, limit = 20 } = options || {};
        const cacheKey = `events:list:${status || 'all'}:${categoryId || 'all'}:${featured || 'all'}:${search || 'none'}:${page}:${limit}`;
        const cached = await this.redis.get(cacheKey);
        if (cached) {
            return JSON.parse(cached);
        }
        const where = {};
        where.deletedAt = null;
        if (categoryId)
            where.categoryId = categoryId;
        if (status)
            where.status = status;
        if (featured !== undefined)
            where.isFeatured = featured;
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
    async findOne(idOrSlug, statusFilter) {
        const cacheKey = `event:detail:${idOrSlug}:${statusFilter || 'any'}`;
        const cached = await this.redis.get(cacheKey);
        if (cached) {
            return JSON.parse(cached);
        }
        const where = { OR: [{ id: idOrSlug }, { slug: idOrSlug }] };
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
            throw new common_1.NotFoundException('Event not found');
        }
        await this.redis.setWithExpiry(cacheKey, JSON.stringify(event), CACHE_TTL.EVENT_DETAIL);
        return event;
    }
    async create(dto, organizerId) {
        const existing = await this.prisma.event.findUnique({
            where: { slug: dto.slug },
        });
        if (existing) {
            throw new common_1.ConflictException('Event with this slug already exists');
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
    async update(id, dto, userId, userRole) {
        const event = await this.prisma.event.findUnique({ where: { id } });
        if (!event) {
            throw new common_1.NotFoundException('Event not found');
        }
        if (event.organizerId !== userId && userRole !== 'ADMIN') {
            throw new common_1.ForbiddenException('You can only edit your own events');
        }
        if (dto.slug) {
            const existing = await this.prisma.event.findFirst({
                where: { slug: dto.slug, id: { not: id } },
            });
            if (existing) {
                throw new common_1.ConflictException('Event with this slug already exists');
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
    async updateStatus(id, status, userId, userRole) {
        const event = await this.prisma.event.findUnique({ where: { id } });
        if (!event) {
            throw new common_1.NotFoundException('Event not found');
        }
        if (event.organizerId !== userId && userRole !== 'ADMIN') {
            throw new common_1.ForbiddenException('You can only update your own events');
        }
        const updated = await this.prisma.event.update({
            where: { id },
            data: { status },
            include: { category: true, venue: true },
        });
        await this.invalidateEventCaches(id);
        return updated;
    }
    async remove(id, userId, userRole) {
        const event = await this.prisma.event.findUnique({
            where: { id },
            include: { _count: { select: { orders: true } } },
        });
        if (!event) {
            throw new common_1.NotFoundException('Event not found');
        }
        if (event.organizerId !== userId && userRole !== 'ADMIN') {
            throw new common_1.ForbiddenException('You can only delete your own events');
        }
        if (event._count.orders > 0) {
            throw new common_1.ConflictException('Cannot delete event with associated orders');
        }
        await this.prisma.event.update({
            where: { id },
            data: { deletedAt: new Date() },
        });
        await this.invalidateEventCaches(id);
        return { message: 'Event deleted' };
    }
    async invalidateEventCaches(eventId) {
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
};
exports.EventsService = EventsService;
exports.EventsService = EventsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        redis_service_1.RedisService])
], EventsService);
//# sourceMappingURL=events.service.js.map