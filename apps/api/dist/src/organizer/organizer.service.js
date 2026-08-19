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
exports.OrganizerService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let OrganizerService = class OrganizerService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getDashboard(organizerId) {
        const [totalEvents, publishedEvents, totalOrders, totalRevenue, recentOrders, upcomingEvents] = await Promise.all([
            this.prisma.event.count({ where: { organizerId } }),
            this.prisma.event.count({ where: { organizerId, status: 'PUBLISHED' } }),
            this.prisma.order.count({
                where: { event: { organizerId }, status: 'CONFIRMED' },
            }),
            this.prisma.order.aggregate({
                where: { event: { organizerId }, status: 'CONFIRMED' },
                _sum: { totalAmount: true },
            }),
            this.prisma.order.findMany({
                where: { event: { organizerId } },
                take: 10,
                orderBy: { createdAt: 'desc' },
                include: {
                    user: { select: { id: true, firstName: true, lastName: true, email: true } },
                    event: { select: { id: true, title: true } },
                    items: { include: { ticketType: { select: { name: true } } } },
                },
            }),
            this.prisma.event.findMany({
                where: { organizerId, status: 'PUBLISHED', date: { gte: new Date() } },
                take: 5,
                orderBy: { date: 'asc' },
                include: {
                    category: { select: { name: true } },
                    venue: { select: { name: true } },
                    _count: { select: { orders: true } },
                },
            }),
        ]);
        return {
            stats: {
                totalEvents,
                publishedEvents,
                totalOrders,
                totalRevenue: totalRevenue._sum.totalAmount || 0,
            },
            recentOrders,
            upcomingEvents,
        };
    }
    async getEvents(organizerId, options) {
        const { page = 1, limit = 20, status } = options || {};
        const where = { organizerId };
        if (status)
            where.status = status;
        const [events, total] = await Promise.all([
            this.prisma.event.findMany({
                where,
                skip: (page - 1) * limit,
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: {
                    category: { select: { id: true, name: true } },
                    venue: { select: { id: true, name: true } },
                    ticketTypes: {
                        select: { id: true, name: true, price: true, quantity: true, sold: true },
                    },
                    _count: { select: { orders: true } },
                },
            }),
            this.prisma.event.count({ where }),
        ]);
        return { events, total, page, limit, totalPages: Math.ceil(total / limit) };
    }
    async getEventDetail(eventId, organizerId) {
        const event = await this.prisma.event.findUnique({
            where: { id: eventId },
            include: {
                category: true,
                venue: true,
                ticketTypes: { orderBy: { price: 'asc' } },
                _count: { select: { orders: true } },
            },
        });
        if (!event) {
            throw new common_1.NotFoundException('Event not found');
        }
        if (event.organizerId !== organizerId) {
            throw new common_1.ForbiddenException('You can only view your own events');
        }
        return event;
    }
    async getEventOrders(eventId, organizerId, options) {
        const event = await this.prisma.event.findUnique({ where: { id: eventId } });
        if (!event) {
            throw new common_1.NotFoundException('Event not found');
        }
        if (event.organizerId !== organizerId) {
            throw new common_1.ForbiddenException('You can only view orders for your own events');
        }
        const { page = 1, limit = 20, status } = options || {};
        const where = { eventId };
        if (status)
            where.status = status;
        const [orders, total] = await Promise.all([
            this.prisma.order.findMany({
                where,
                skip: (page - 1) * limit,
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: {
                    user: { select: { id: true, firstName: true, lastName: true, email: true } },
                    items: { include: { ticketType: { select: { name: true } } } },
                },
            }),
            this.prisma.order.count({ where }),
        ]);
        return { orders, total, page, limit, totalPages: Math.ceil(total / limit) };
    }
    async getReports(organizerId, options) {
        const where = {
            event: { organizerId },
            status: 'CONFIRMED',
        };
        if (options?.startDate || options?.endDate) {
            where.paidAt = {};
            if (options.startDate)
                where.paidAt.gte = new Date(options.startDate);
            if (options.endDate)
                where.paidAt.lte = new Date(options.endDate);
        }
        const [totalOrders, totalRevenue, ordersByEvent, ordersByDate] = await Promise.all([
            this.prisma.order.count({ where }),
            this.prisma.order.aggregate({ where, _sum: { totalAmount: true } }),
            this.prisma.order.groupBy({
                by: ['eventId'],
                where,
                _count: { id: true },
                _sum: { totalAmount: true },
            }),
            this.prisma.order.groupBy({
                by: ['paidAt'],
                where,
                _count: { id: true },
                _sum: { totalAmount: true },
            }),
        ]);
        const eventIds = ordersByEvent.map((o) => o.eventId);
        const events = await this.prisma.event.findMany({
            where: { id: { in: eventIds } },
            select: { id: true, title: true, date: true },
        });
        const eventMap = new Map(events.map((e) => [e.id, e]));
        return {
            totalOrders,
            totalRevenue: totalRevenue._sum.totalAmount || 0,
            byEvent: ordersByEvent.map((o) => ({
                event: eventMap.get(o.eventId),
                orders: o._count.id,
                revenue: o._sum.totalAmount,
            })),
            byDate: ordersByDate.map((o) => ({
                date: o.paidAt,
                orders: o._count.id,
                revenue: o._sum.totalAmount,
            })),
        };
    }
};
exports.OrganizerService = OrganizerService;
exports.OrganizerService = OrganizerService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], OrganizerService);
//# sourceMappingURL=organizer.service.js.map