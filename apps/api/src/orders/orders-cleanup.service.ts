import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { EmailService } from '../email/email.service';

@Injectable()
export class OrdersCleanupService {
  private readonly logger = new Logger(OrdersCleanupService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly email: EmailService,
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
        user: { select: { email: true } },
        event: { select: { title: true } },
      },
    });

    if (expiredOrders.length === 0) {
      return;
    }

    this.logger.log(`Canceling ${expiredOrders.length} expired PENDING orders`);

    for (const order of expiredOrders) {
      await this.prisma.$transaction(async (tx) => {
        await tx.order.update({
          where: { id: order.id },
          data: {
            status: 'CANCELLED',
            cancelledAt: new Date(),
            notes: 'Otomatik iptal: 30 dakika odeme yapilmadi',
          },
        });

        if (order.couponId) {
          await tx.coupon.update({
            where: { id: order.couponId },
            data: { usedCount: { decrement: 1 } },
          });
        }
      });

      if (order.user?.email) {
        this.email
          .sendPaymentFailed(order.user.email, order.orderNumber, order.event.title)
          .catch(() => {});
      }

      this.logger.log(`Order ${order.orderNumber} canceled (expired)`);
    }

    const eventKeys = await this.redis.redis.keys('events:list:*');
    if (eventKeys.length > 0) {
      await this.redis.redis.del(...eventKeys);
    }
  }
}
