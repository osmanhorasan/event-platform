import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PluginManager } from '../plugins/core/plugin-manager';
import { UserRole, EventStatus } from '@prisma/client';

@Injectable()
export class AdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly pluginManager: PluginManager,
  ) {}

  async getDashboard() {
    const [
      totalUsers,
      totalOrganizers,
      totalEvents,
      publishedEvents,
      totalOrders,
      totalRevenue,
      recentOrders,
      activePlugins,
    ] = await Promise.all([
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

  async getUsers(options?: { page?: number; limit?: number; role?: UserRole; search?: string }) {
    const { page = 1, limit = 20, role, search } = options || {};

    const where: Record<string, unknown> = {};
    if (role) where.role = role;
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

  async updateUser(id: string, data: { role?: UserRole; isActive?: boolean }) {
    const user = await this.prisma.user.findUnique({ where: { id } });

    if (!user) {
      throw new NotFoundException('User not found');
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

  async getEvents(options?: { page?: number; limit?: number; status?: EventStatus; search?: string }) {
    const { page = 1, limit = 20, status, search } = options || {};

    const where: Record<string, unknown> = {};
    if (status) where.status = status;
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

  async updateEventStatus(id: string, status: EventStatus) {
    const event = await this.prisma.event.findUnique({ where: { id } });

    if (!event) {
      throw new NotFoundException('Event not found');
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

  async togglePlugin(id: string) {
    const plugin = await this.prisma.plugin.findUnique({ where: { id } });

    if (!plugin) {
      throw new NotFoundException('Plugin not found');
    }

    const nextActive = !plugin.isActive;

    try {
      if (nextActive) {
        await this.pluginManager.activatePlugin(plugin.slug);
      } else {
        await this.pluginManager.deactivatePlugin(plugin.slug);
      }
    } catch (error: any) {
      // Plugin may be registered in DB but not loadable (stub) — still flip DB flag
      if (!String(error?.message || '').includes('not found')) {
        throw new BadRequestException(error?.message || 'Plugin toggle failed');
      }
    }

    return this.prisma.plugin.update({
      where: { id },
      data: { isActive: nextActive },
    });
  }

  async getReports(options?: { startDate?: string; endDate?: string }) {
    const where: Record<string, unknown> = { status: 'CONFIRMED' };

    if (options?.startDate || options?.endDate) {
      where.paidAt = {};
      if (options.startDate) (where.paidAt as Record<string, unknown>).gte = new Date(options.startDate);
      if (options.endDate) (where.paidAt as Record<string, unknown>).lte = new Date(options.endDate);
    }

    const [totalOrders, totals, newUsers, ordersByCategory] = await Promise.all([
      this.prisma.order.count({ where }),
      this.prisma.order.aggregate({
        where,
        _sum: { totalAmount: true, platformFee: true, subtotal: true },
      }),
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
        _sum: { totalAmount: true, platformFee: true },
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
      totalRevenue: totals._sum.totalAmount || 0,
      totalPlatformFee: totals._sum.platformFee || 0,
      totalSubtotal: totals._sum.subtotal || 0,
      newUsers,
      byEvent: ordersByCategory.map((o) => ({
        event: eventMap.get(o.eventId),
        orders: o._count.id,
        revenue: o._sum.totalAmount,
        platformFee: o._sum.platformFee,
      })),
    };
  }
}
