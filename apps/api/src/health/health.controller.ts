import { Controller, Get, Version } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
@Controller('health')
export class HealthController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}
  @Get() @Version('1') async check() {
    await this.prisma.$queryRaw`SELECT 1`;
    await this.redis.redis.ping();
    return {
      status: 'ok',
      database: 'connected',
      redis: 'connected',
      service: 'api',
    };
  }
}
