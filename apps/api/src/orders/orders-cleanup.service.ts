import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class OrdersCleanupService {
  private readonly logger = new Logger(OrdersCleanupService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  @Cron(CronExpression.EVERY_5_MINUTES)
  async handleExpiredOrders() {
    const thirtyMinutesAgo = new Date(Date.now() - 30 * 60 * 1000);

    const expiredOrders = await this.prisma.order.findMany({
      where: {
        status: 'PENDING',
        createdAt: { lt: thirtyMinutesAgo },
        deletedAt: null,
      },
      include: {
        items: true,
      },
    });

    if (expiredOrders.length === 0) {
      return;
    }

    this.logger.log(`Canceling ${expiredOrders.length} expired PENDING orders`);

    for (const order of expiredOrders) {
      await this.prisma.$transaction(async (tx) => {
        for (const item of order.items) {
          await tx.ticketType.update({
            where: { id: item.ticketTypeId },
            data: { sold: { decrement: item.quantity } },
          });
        }

        await tx.order.update({
          where: { id: order.id },
          data: {
            status: 'CANCELLED',
            cancelledAt: new Date(),
            notes: 'Otomatik iptal: 30 dakika odeme yapilmadi',
          },
        });
      });

      this.logger.log(`Order ${order.orderNumber} canceled (expired)`);
    }

    const eventKeys = await this.redis.redis.keys('events:list:*');
    if (eventKeys.length > 0) {
      await this.redis.redis.del(...eventKeys);
    }
  }
}
