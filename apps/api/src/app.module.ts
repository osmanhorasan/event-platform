import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { HealthModule } from './health/health.module';
import { PrismaModule } from './prisma/prisma.module';
import { ConfigModule } from '@nestjs/config';
import { envSchema } from './config/env.schema';
import { RedisModule } from './redis/redis.module';
import { AuthModule } from './auth/auth.module';
import { CategoriesModule } from './categories/categories.module';
import { EventsModule } from './events/events.module';
import { TicketsModule } from './tickets/tickets.module';
import { OrdersModule } from './orders/orders.module';
import { VenuesModule } from './venues/venues.module';
import { CouponsModule } from './coupons/coupons.module';
import { OrganizerModule } from './organizer/organizer.module';
import { AdminModule } from './admin/admin.module';
import { PluginCoreModule } from './plugins/core/plugin-core.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
      validate: (config) => envSchema.parse(config),
    }),
    PrismaModule,
    HealthModule,
    RedisModule,
    AuthModule,
    CategoriesModule,
    EventsModule,
    TicketsModule,
    OrdersModule,
    VenuesModule,
    CouponsModule,
    OrganizerModule,
    AdminModule,
    PluginCoreModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
