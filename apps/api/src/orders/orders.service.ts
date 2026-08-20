import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EmailService } from '../email/email.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { OrderStatus } from '@prisma/client';
import { randomBytes } from 'node:crypto';

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly email: EmailService,
  ) {}

  private generateOrderNumber(): string {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = randomBytes(4).toString('hex').toUpperCase();
    return `ORD-${timestamp}-${random}`;
  }

  async create(dto: CreateOrderDto, userId: string) {
    const event = await this.prisma.event.findUnique({
      where: { id: dto.eventId },
      include: { ticketTypes: { where: { isActive: true } } },
    });

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    if (event.status !== 'PUBLISHED') {
      throw new BadRequestException('Event is not available for purchase');
    }

    let totalAmount = 0;
    const orderItems: Array<{
      ticketTypeId: string;
      quantity: number;
      unitPrice: number;
      totalPrice: number;
    }> = [];

    for (const item of dto.items) {
      const ticketType = event.ticketTypes.find((t) => t.id === item.ticketTypeId);

      if (!ticketType) {
        throw new NotFoundException(`Ticket type ${item.ticketTypeId} not found`);
      }

      if (ticketType.quantity - ticketType.sold < item.quantity) {
        throw new BadRequestException(
          `Not enough tickets available for ${ticketType.name}. Available: ${ticketType.quantity - ticketType.sold}`,
        );
      }

      if (item.quantity < ticketType.minPerOrder) {
        throw new BadRequestException(
          `Minimum ${ticketType.minPerOrder} tickets per order for ${ticketType.name}`,
        );
      }

      if (item.quantity > ticketType.maxPerOrder) {
        throw new BadRequestException(
          `Maximum ${ticketType.maxPerOrder} tickets per order for ${ticketType.name}`,
        );
      }

      const unitPrice = Number(ticketType.price);
      const totalPrice = unitPrice * item.quantity;
      totalAmount += totalPrice;

      orderItems.push({
        ticketTypeId: item.ticketTypeId,
        quantity: item.quantity,
        unitPrice,
        totalPrice,
      });
    }

    let discountAmount = 0;
    let couponId: string | undefined;

    if (dto.couponCode) {
      const coupon = await this.prisma.coupon.findUnique({
        where: { code: dto.couponCode },
      });

      if (!coupon || !coupon.isActive) {
        throw new BadRequestException('Invalid coupon code');
      }

      if (coupon.validUntil < new Date()) {
        throw new BadRequestException('Coupon has expired');
      }

      if (coupon.maxUses && coupon.usedCount >= coupon.maxUses) {
        throw new BadRequestException('Coupon usage limit reached');
      }

      if (coupon.minAmount && totalAmount < Number(coupon.minAmount)) {
        throw new BadRequestException(
          `Minimum amount for this coupon is ${coupon.minAmount}`,
        );
      }

      if (coupon.type === 'PERCENTAGE') {
        discountAmount = totalAmount * (Number(coupon.value) / 100);
      } else {
        discountAmount = Number(coupon.value);
      }

      totalAmount = Math.max(0, totalAmount - discountAmount);
      couponId = coupon.id;
    }

    const order = await this.prisma.$transaction(async (tx) => {
      const newOrder = await tx.order.create({
        data: {
          orderNumber: this.generateOrderNumber(),
          totalAmount,
          couponId,
          paymentMethod: dto.paymentMethod,
          notes: dto.notes,
          userId,
          eventId: dto.eventId,
          items: {
            create: orderItems,
          },
        },
        include: {
          items: { include: { ticketType: true } },
          event: { select: { id: true, title: true } },
        },
      });

      for (const item of orderItems) {
        await tx.ticketType.update({
          where: { id: item.ticketTypeId },
          data: { sold: { increment: item.quantity } },
        });
      }

      if (couponId) {
        await tx.coupon.update({
          where: { id: couponId },
          data: { usedCount: { increment: 1 } },
        });
      }

      return newOrder;
    });

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, firstName: true },
    });

    if (user) {
      this.email.sendOrderConfirmation(user.email, {
        orderNumber: order.orderNumber,
        eventTitle: order.event.title,
        items: order.items.map((item) => ({
          ticketType: item.ticketType.name,
          quantity: item.quantity,
          unitPrice: Number(item.unitPrice),
        })),
        totalAmount: Number(order.totalAmount),
      }).catch(() => {});
    }

    return order;
  }

  async findAll(userId: string, options?: { page?: number; limit?: number }) {
    const { page = 1, limit = 20 } = options || {};

    const [orders, total] = await Promise.all([
      this.prisma.order.findMany({
        where: { userId },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          event: { select: { id: true, title: true, date: true, imageUrl: true } },
          items: { include: { ticketType: { select: { id: true, name: true } } } },
        },
      }),
      this.prisma.order.count({ where: { userId } }),
    ]);

    return { orders, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: string, userId: string) {
    const order = await this.prisma.order.findFirst({
      where: { id, userId },
      include: {
        event: true,
        items: { include: { ticketType: true } },
        coupon: { select: { code: true, type: true, value: true } },
      },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return order;
  }

  async updateStatus(id: string, dto: UpdateOrderStatusDto) {
    const order = await this.prisma.order.findUnique({ where: { id } });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    const validTransitions: Record<OrderStatus, OrderStatus[]> = {
      PENDING: ['CONFIRMED', 'CANCELLED'],
      CONFIRMED: ['REFUNDED'],
      CANCELLED: [],
      REFUNDED: [],
    };

    if (!validTransitions[order.status].includes(dto.status)) {
      throw new BadRequestException(
        `Cannot transition from ${order.status} to ${dto.status}`,
      );
    }

    return this.prisma.$transaction(async (tx) => {
      const updatedOrder = await tx.order.update({
        where: { id },
        data: {
          status: dto.status,
          paymentId: dto.paymentId,
          notes: dto.notes,
          paidAt: dto.status === 'CONFIRMED' ? new Date() : undefined,
          cancelledAt: dto.status === 'CANCELLED' ? new Date() : undefined,
        },
        include: {
          items: { include: { ticketType: true } },
        },
      });

      if (dto.status === 'CANCELLED' || dto.status === 'REFUNDED') {
        for (const item of updatedOrder.items) {
          await tx.ticketType.update({
            where: { id: item.ticketTypeId },
            data: { sold: { decrement: item.quantity } },
          });
        }

        if (updatedOrder.couponId) {
          await tx.coupon.update({
            where: { id: updatedOrder.couponId },
            data: { usedCount: { decrement: 1 } },
          });
        }
      }

      return updatedOrder;
    });
  }

  async findByEvent(eventId: string, options?: { page?: number; limit?: number }) {
    const { page = 1, limit = 20 } = options || {};

    const [orders, total] = await Promise.all([
      this.prisma.order.findMany({
        where: { eventId },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, firstName: true, lastName: true, email: true } },
          items: { include: { ticketType: { select: { id: true, name: true } } } },
        },
      }),
      this.prisma.order.count({ where: { eventId } }),
    ]);

    return { orders, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async confirmPayment(orderId: string, paymentId: string, provider: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: {
        items: { include: { ticketType: true } },
        user: { select: { email: true, firstName: true } },
        event: { select: { title: true } },
      },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    if (order.status !== 'PENDING') {
      return order;
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      const updatedOrder = await tx.order.update({
        where: { id: orderId },
        data: {
          status: 'CONFIRMED',
          paymentId,
          paidAt: new Date(),
        },
        include: {
          items: { include: { ticketType: true } },
          event: { select: { title: true } },
        },
      });

      return updatedOrder;
    });

    if (order.user?.email) {
      this.email.sendOrderConfirmation(order.user.email, {
        orderNumber: order.orderNumber,
        eventTitle: order.event.title,
        items: order.items.map((item) => ({
          ticketType: item.ticketType.name,
          quantity: item.quantity,
          unitPrice: Number(item.unitPrice),
        })),
        totalAmount: Number(order.totalAmount),
      }).catch(() => {});
    }

    return updated;
  }

  async cancelPayment(orderId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true, coupon: true },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    if (order.status !== 'PENDING') {
      return order;
    }

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.order.update({
        where: { id: orderId },
        data: {
          status: 'CANCELLED',
          cancelledAt: new Date(),
        },
        include: { items: { include: { ticketType: true } } },
      });

      for (const item of order.items) {
        await tx.ticketType.update({
          where: { id: item.ticketTypeId },
          data: { sold: { decrement: item.quantity } },
        });
      }

      if (order.couponId) {
        await tx.coupon.update({
          where: { id: order.couponId },
          data: { usedCount: { decrement: 1 } },
        });
      }

      return updated;
    });
  }
}
