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
exports.AdminService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let AdminService = class AdminService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getDashboard() {
        const [totalUsers, totalOrganizers, totalEvents, publishedEvents, totalOrders, totalRevenue, recentOrders, activePlugins,] = await Promise.all([
            this.prisma.user.count(),
            this.prisma.user.count({ where: { role: 'ORGANIZER' } }),
            this.prisma.event.count(),
            this.prisma.event.count({ where: { status: 'PUBLISHED' } }),
            this.prisma.order.count({ where: { status: 'CONFIRMED' } }),
            this.prisma.order.aggregate({
                where: { status: 'CONFIRMED' },
                _sum: { totalAmount: true },
            }),
            this.prisma.order.findMany({
                take: 10,
                orderBy: { createdAt: 'desc' },
                include: {
                    user: { select: { id: true, firstName: true, lastName: true, email: true } },
                    event: { select: { id: true, title: true } },
                },
            }),
            this.prisma.plugin.count({ where: { isActive: true } }),
        ]);
        return {
            stats: {
                totalUsers,
                totalOrganizers,
                totalEvents,
                publishedEvents,
                totalOrders,
                totalRevenue: totalRevenue._sum.totalAmount || 0,
                activePlugins,
            },
            recentOrders,
        };
    }
    async getUsers(options) {
        const { page = 1, limit = 20, role, search } = options || {};
        const where = {};
        if (role)
            where.role = role;
        if (search) {
            where.OR = [
                { email: { contains: search, mode: 'insensitive' } },
                { firstName: { contains: search, mode: 'insensitive' } },
                { lastName: { contains: search, mode: 'insensitive' } },
            ];
        }
        const [users, total] = await Promise.all([
            this.prisma.user.findMany({
                where,
                skip: (page - 1) * limit,
                take: limit,
                orderBy: { createdAt: 'desc' },
                select: {
                    id: true,
                    email: true,
                    firstName: true,
                    lastName: true,
                    role: true,
                    isActive: true,
                    createdAt: true,
                    _count: { select: { orders: true, organizedEvents: true } },
                },
            }),
            this.prisma.user.count({ where }),
        ]);
        return { users, total, page, limit, totalPages: Math.ceil(total / limit) };
    }
    async updateUser(id, data) {
        const user = await this.prisma.user.findUnique({ where: { id } });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        return this.prisma.user.update({
            where: { id },
            data,
            select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
                role: true,
                isActive: true,
            },
        });
    }
    async getEvents(options) {
        const { page = 1, limit = 20, status, search } = options || {};
        const where = {};
        if (status)
            where.status = status;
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
                orderBy: { createdAt: 'desc' },
                include: {
                    category: { select: { id: true, name: true } },
                    venue: { select: { id: true, name: true } },
                    organizer: { select: { id: true, firstName: true, lastName: true, email: true } },
                    _count: { select: { orders: true } },
                },
            }),
            this.prisma.event.count({ where }),
        ]);
        return { events, total, page, limit, totalPages: Math.ceil(total / limit) };
    }
    async updateEventStatus(id, status) {
        const event = await this.prisma.event.findUnique({ where: { id } });
        if (!event) {
            throw new common_1.NotFoundException('Event not found');
        }
        return this.prisma.event.update({
            where: { id },
            data: { status },
            include: { category: true, venue: true },
        });
    }
    async getPlugins() {
        return this.prisma.plugin.findMany({
            orderBy: { name: 'asc' },
            include: { settings: true },
        });
    }
    async togglePlugin(id) {
        const plugin = await this.prisma.plugin.findUnique({ where: { id } });
        if (!plugin) {
            throw new common_1.NotFoundException('Plugin not found');
        }
        return this.prisma.plugin.update({
            where: { id },
            data: { isActive: !plugin.isActive },
        });
    }
    async getReports(options) {
        const where = { status: 'CONFIRMED' };
        if (options?.startDate || options?.endDate) {
            where.paidAt = {};
            if (options.startDate)
                where.paidAt.gte = new Date(options.startDate);
            if (options.endDate)
                where.paidAt.lte = new Date(options.endDate);
        }
        const [totalOrders, totalRevenue, newUsers, ordersByCategory] = await Promise.all([
            this.prisma.order.count({ where }),
            this.prisma.order.aggregate({ where, _sum: { totalAmount: true } }),
            this.prisma.user.count({
                where: {
                    createdAt: {
                        gte: options?.startDate ? new Date(options.startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
                    },
                },
            }),
            this.prisma.order.groupBy({
                by: ['eventId'],
                where,
                _count: { id: true },
                _sum: { totalAmount: true },
            }),
        ]);
        const eventIds = ordersByCategory.map((o) => o.eventId);
        const events = await this.prisma.event.findMany({
            where: { id: { in: eventIds } },
            select: { id: true, title: true, category: { select: { name: true } } },
        });
        const eventMap = new Map(events.map((e) => [e.id, e]));
        return {
            totalOrders,
            totalRevenue: totalRevenue._sum.totalAmount || 0,
            newUsers,
            byEvent: ordersByCategory.map((o) => ({
                event: eventMap.get(o.eventId),
                orders: o._count.id,
                revenue: o._sum.totalAmount,
            })),
        };
    }
};
exports.AdminService = AdminService;
exports.AdminService = AdminService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AdminService);
//# sourceMappingURL=admin.service.js.map