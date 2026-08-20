import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class InvoiceService {
  constructor(private readonly prisma: PrismaService) {}

  async generateInvoice(
    orderId: string,
    viewer: { userId: string; role: string },
  ) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId, deletedAt: null },
      include: {
        user: { select: { firstName: true, lastName: true, email: true } },
        event: { select: { title: true, date: true, organizerId: true } },
        items: {
          include: { ticketType: { select: { name: true } } },
        },
      },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    const isOwner = order.userId === viewer.userId;
    const isAdmin = viewer.role === 'ADMIN';
    const isOrganizer = viewer.role === 'ORGANIZER' && order.event.organizerId === viewer.userId;

    if (!isOwner && !isAdmin && !isOrganizer) {
      throw new ForbiddenException('Bu faturaya erisim yetkiniz yok');
    }

    const invoiceNumber = `INV-${order.orderNumber}`;
    const invoiceDate = new Date();
    const dueDate = new Date(order.paidAt || order.createdAt);

    const lines = order.items.map((item) => ({
      description: `${order.event.title} - ${item.ticketType.name}`,
      quantity: item.quantity,
      unitPrice: Number(item.unitPrice),
      totalPrice: Number(item.totalPrice),
    }));

    const subtotal = lines.reduce((sum, line) => sum + line.totalPrice, 0);
    const taxRate = 0.2;
    const tax = subtotal * taxRate;
    const total = subtotal + tax;

    return {
      invoiceNumber,
      invoiceDate: invoiceDate.toISOString(),
      dueDate: dueDate.toISOString(),
      seller: {
        name: 'Event Platform',
        address: 'Istanbul, Turkiye',
        email: 'destek@eventplatform.com',
      },
      buyer: {
        name: `${order.user.firstName || ''} ${order.user.lastName || ''}`.trim(),
        email: order.user.email,
      },
      event: {
        title: order.event.title,
        date: order.event.date,
      },
      lines,
      subtotal,
      taxRate,
      tax,
      total,
      currency: order.currency,
      paymentMethod: order.paymentMethod || 'Kredi Karti',
      paymentDate: order.paidAt?.toISOString(),
      orderNumber: order.orderNumber,
    };
  }
}
