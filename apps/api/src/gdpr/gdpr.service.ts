import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class GdprService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async exportUserData(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        orders: {
          include: {
            items: { include: { ticketType: true } },
            event: { select: { title: true, date: true } },
          },
        },
        sessions: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const { passwordHash, ...userData } = user;

    return {
      exportDate: new Date().toISOString(),
      userData: {
        ...userData,
        orders: userData.orders.map((order) => ({
          ...order,
          items: order.items.map((item) => ({
            ...item,
            ticketType: { name: item.ticketType.name },
            unitPrice: Number(item.unitPrice),
            totalPrice: Number(item.totalPrice),
          })),
          totalAmount: Number(order.totalAmount),
        })),
      },
    };
  }

  async deleteAccount(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const hasActiveOrders = await this.prisma.order.findFirst({
      where: { userId, status: 'PENDING' },
    });

    if (hasActiveOrders) {
      throw new Error('Aktif siparisleriniz oldugu icin hesabiniz silinemez');
    }

    await this.prisma.$transaction([
      this.prisma.order.updateMany({ where: { userId }, data: { deletedAt: new Date() } }),
      this.prisma.userSession.updateMany({ where: { userId }, data: { deletedAt: new Date() } }),
      this.prisma.user.update({
        where: { id: userId },
        data: {
          deletedAt: new Date(),
          email: `deleted_${userId}@deleted.local`,
          firstName: null,
          lastName: null,
          phone: null,
          passwordHash: 'DELETED',
          isActive: false,
        },
      }),
    ]);

    const sessionKeys = await this.redis.redis.keys(`session:${userId}:*`);
    if (sessionKeys.length > 0) {
      await this.redis.redis.del(...sessionKeys);
    }

    return { message: 'Hesabiniz basariyla silindi' };
  }
}
