import { Controller, Get, Version } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';

@Controller('health')
export class HealthController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  @Get('live') @Version('1')
  async liveness() {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }

  @Get('ready') @Version('1')
  async readiness() {
    const checks: Record<string, string> = {};
    let healthy = true;

    try {
      await this.prisma.$queryRaw`SELECT 1`;
      checks.database = 'connected';
    } catch {
      checks.database = 'disconnected';
      healthy = false;
    }

    try {
      await this.redis.redis.ping();
      checks.redis = 'connected';
    } catch {
      checks.redis = 'disconnected';
      healthy = false;
    }

    const response = {
      status: healthy ? 'ok' : 'error',
      timestamp: new Date().toISOString(),
      checks,
      service: 'api',
    };

    return response;
  }

  @Get() @Version('1')
  async check() {
    return this.readiness();
  }
}
