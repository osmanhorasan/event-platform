import { OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
export declare class RedisService implements OnModuleInit {
    private readonly config;
    private client;
    constructor(config: ConfigService);
    onModuleInit(): Promise<void>;
    get redis(): Redis<"legacy">;
    increment(key: string): Promise<number>;
    decrement(key: string): Promise<number>;
    setWithExpiry(key: string, value: string | number, ttlSeconds: number): Promise<void>;
    get(key: string): Promise<string | null>;
    del(key: string): Promise<void>;
    getTTL(key: string): Promise<number>;
}
