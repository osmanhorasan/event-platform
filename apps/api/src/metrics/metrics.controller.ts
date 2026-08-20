import { Controller, Get, Header, Res, Version } from '@nestjs/common';
import type { Response } from 'express';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';

@Controller('metrics')
export class MetricsController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  @Get()
  @Version('1')
  @Header('Content-Type', 'text/plain; version=0.0.4; charset=utf-8')
  async prometheus(@Res() res: Response) {
    const [ordersConfirmed, ordersPending, eventsPublished, orgsActive, feeAgg] =
      await Promise.all([
        this.prisma.order.count({ where: { status: 'CONFIRMED', deletedAt: null } }),
        this.prisma.order.count({ where: { status: 'PENDING', deletedAt: null } }),
        this.prisma.event.count({ where: { status: 'PUBLISHED', deletedAt: null } }),
        this.prisma.organization.count({ where: { status: 'ACTIVE' } }),
        this.prisma.order.aggregate({
          where: { status: 'CONFIRMED', deletedAt: null },
          _sum: { platformFee: true, totalAmount: true },
        }),
      ]);

    let redisUp = 0;
    try {
      await this.redis.redis.ping();
      redisUp = 1;
    } catch {
      redisUp = 0;
    }

    const body = [
      '# HELP event_platform_orders_confirmed Total confirmed orders',
      '# TYPE event_platform_orders_confirmed gauge',
      `event_platform_orders_confirmed ${ordersConfirmed}`,
      '# HELP event_platform_orders_pending Total pending orders',
      '# TYPE event_platform_orders_pending gauge',
      `event_platform_orders_pending ${ordersPending}`,
      '# HELP event_platform_events_published Published events',
      '# TYPE event_platform_events_published gauge',
      `event_platform_events_published ${eventsPublished}`,
      '# HELP event_platform_organizations_active Active organizations',
      '# TYPE event_platform_organizations_active gauge',
      `event_platform_organizations_active ${orgsActive}`,
      '# HELP event_platform_platform_fee_try_total Sum of platform fees (TRY)',
      '# TYPE event_platform_platform_fee_try_total gauge',
      `event_platform_platform_fee_try_total ${Number(feeAgg._sum.platformFee || 0)}`,
      '# HELP event_platform_revenue_try_total Sum of confirmed order totals (TRY)',
      '# TYPE event_platform_revenue_try_total gauge',
      `event_platform_revenue_try_total ${Number(feeAgg._sum.totalAmount || 0)}`,
      '# HELP event_platform_redis_up Redis availability',
      '# TYPE event_platform_redis_up gauge',
      `event_platform_redis_up ${redisUp}`,
      '',
    ].join('\n');

    res.status(200).type('text/plain').send(body);
  }
}
