import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class InvoiceService {
  constructor(private readonly prisma: PrismaService) {}

  async generateInvoice(orderId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId, deletedAt: null },
      include: {
        user: { select: { firstName: true, lastName: true, email: true } },
        event: { select: { title: true, date: true } },
        items: {
          include: { ticketType: { select: { name: true } } },
        },
      },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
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
    const taxRate = 0.20;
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
