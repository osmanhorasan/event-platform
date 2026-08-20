import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class OrganizerService {
  constructor(private readonly prisma: PrismaService) {}

  private async eventScope(userId: string): Promise<
    { organizationId: string } | { organizerId: string }
  > {
    const membership = await this.prisma.organizationMember.findFirst({
      where: { userId },
      orderBy: { createdAt: 'asc' },
    });
    if (membership) {
      return { organizationId: membership.organizationId };
    }
    return { organizerId: userId };
  }

  private async assertCanAccessEvent(
    event: { organizerId: string; organizationId: string | null },
    userId: string,
  ) {
    if (event.organizerId === userId) return;
    if (event.organizationId) {
      const member = await this.prisma.organizationMember.findFirst({
        where: { userId, organizationId: event.organizationId },
      });
      if (member) return;
    }
    throw new ForbiddenException('You can only view your own events');
  }

  async getDashboard(organizerId: string) {
    const scope = await this.eventScope(organizerId);
    const eventFilter = { event: scope };

    const [totalEvents, publishedEvents, totalOrders, totalRevenue, recentOrders, upcomingEvents] =
      await Promise.all([
        this.prisma.event.count({ where: scope }),
        this.prisma.event.count({ where: { ...scope, status: 'PUBLISHED' } }),
        this.prisma.order.count({
          where: { ...eventFilter, status: 'CONFIRMED' },
        }),
        this.prisma.order.aggregate({
          where: { ...eventFilter, status: 'CONFIRMED' },
          _sum: { totalAmount: true },
        }),
        this.prisma.order.findMany({
          where: eventFilter,
          take: 10,
          orderBy: { createdAt: 'desc' },
          include: {
            user: { select: { id: true, firstName: true, lastName: true, email: true } },
            event: { select: { id: true, title: true } },
            items: { include: { ticketType: { select: { name: true } } } },
          },
        }),
        this.prisma.event.findMany({
          where: { ...scope, status: 'PUBLISHED', date: { gte: new Date() } },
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

  async getEvents(organizerId: string, options?: { page?: number; limit?: number; status?: string }) {
    const { page = 1, limit = 20, status } = options || {};
    const scope = await this.eventScope(organizerId);

    const where: Record<string, unknown> = { ...scope };
    if (status) where.status = status;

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

  async getEventDetail(eventId: string, organizerId: string) {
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
      throw new NotFoundException('Event not found');
    }

    await this.assertCanAccessEvent(event, organizerId);
    return event;
  }

  async getEventOrders(
    eventId: string,
    organizerId: string,
    options?: { page?: number; limit?: number; status?: string },
  ) {
    const event = await this.prisma.event.findUnique({ where: { id: eventId } });

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    await this.assertCanAccessEvent(event, organizerId);

    const { page = 1, limit = 20, status } = options || {};
    const where: Record<string, unknown> = { eventId };
    if (status) where.status = status;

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

  async getAllOrders(
    organizerId: string,
    options?: { page?: number; limit?: number; status?: string; search?: string },
  ) {
    const { page = 1, limit = 20, status, search } = options || {};
    const scope = await this.eventScope(organizerId);

    const where: Record<string, unknown> = {
      event: scope,
    };
    if (status) where.status = status;
    if (search?.trim()) {
      where.OR = [
        { orderNumber: { contains: search.trim(), mode: 'insensitive' } },
        { event: { title: { contains: search.trim(), mode: 'insensitive' }, ...scope } },
      ];
    }

    const [orders, total] = await Promise.all([
      this.prisma.order.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, firstName: true, lastName: true, email: true } },
          event: { select: { id: true, title: true } },
          items: { include: { ticketType: { select: { name: true } } } },
        },
      }),
      this.prisma.order.count({ where }),
    ]);

    return { orders, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async getOrderById(organizerId: string, orderId: string) {
    const scope = await this.eventScope(organizerId);
    const order = await this.prisma.order.findFirst({
      where: {
        id: orderId,
        event: scope,
      },
      include: {
        user: { select: { id: true, firstName: true, lastName: true, email: true } },
        event: { select: { id: true, title: true, date: true, imageUrl: true } },
        items: { include: { ticketType: { select: { id: true, name: true } } } },
        coupon: { select: { code: true, type: true, value: true } },
      },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return order;
  }

  async getReports(organizerId: string, options?: { startDate?: string; endDate?: string }) {
    const scope = await this.eventScope(organizerId);
    const where: Record<string, unknown> = {
      event: scope,
      status: 'CONFIRMED',
    };

    if (options?.startDate || options?.endDate) {
      where.paidAt = {};
      if (options.startDate) (where.paidAt as Record<string, unknown>).gte = new Date(options.startDate);
      if (options.endDate) (where.paidAt as Record<string, unknown>).lte = new Date(options.endDate);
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
}
