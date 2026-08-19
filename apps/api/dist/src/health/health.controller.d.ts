import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
export declare class HealthController {
    private readonly prisma;
    private readonly redis;
    constructor(prisma: PrismaService, redis: RedisService);
    liveness(): Promise<{
        status: string;
        timestamp: string;
    }>;
    readiness(): Promise<{
        status: string;
        timestamp: string;
        checks: Record<string, string>;
        service: string;
    }>;
    check(): Promise<{
        status: string;
        timestamp: string;
        checks: Record<string, string>;
        service: string;
    }>;
}
