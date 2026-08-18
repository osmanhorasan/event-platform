import { OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
export declare class RedisService implements OnModuleInit {
    private readonly config;
    private client;
    constructor(config: ConfigService);
    onModuleInit(): Promise<void>;
    get redis(): Redis<"legacy">;
}
