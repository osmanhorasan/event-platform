import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
@Injectable()
export class RedisService implements OnModuleInit {
  private client: Redis;
  constructor(private readonly config: ConfigService) {
    this.client = new Redis(this.config.getOrThrow<string>('REDIS_URL'));
  }
  async onModuleInit() {
    await this.client.ping();
  }
  get redis() {
    return this.client;
  }
}
