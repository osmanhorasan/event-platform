"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const app_controller_1 = require("./app.controller");
const app_service_1 = require("./app.service");
const health_module_1 = require("./health/health.module");
const prisma_module_1 = require("./prisma/prisma.module");
const config_1 = require("@nestjs/config");
const env_schema_1 = require("./config/env.schema");
const redis_module_1 = require("./redis/redis.module");
const auth_module_1 = require("./auth/auth.module");
const categories_module_1 = require("./categories/categories.module");
const events_module_1 = require("./events/events.module");
const tickets_module_1 = require("./tickets/tickets.module");
const orders_module_1 = require("./orders/orders.module");
const venues_module_1 = require("./venues/venues.module");
const coupons_module_1 = require("./coupons/coupons.module");
const organizer_module_1 = require("./organizer/organizer.module");
const admin_module_1 = require("./admin/admin.module");
const plugin_core_module_1 = require("./plugins/core/plugin-core.module");
const logging_middleware_1 = require("./common/middleware/logging.middleware");
const request_id_middleware_1 = require("./common/middleware/request-id.middleware");
const app_logger_service_1 = require("./common/logger/app-logger.service");
const throttler_1 = require("@nestjs/throttler");
const email_module_1 = require("./email/email.module");
const gdpr_module_1 = require("./gdpr/gdpr.module");
const schedule_1 = require("@nestjs/schedule");
const webhooks_module_1 = require("./webhooks/webhooks.module");
let AppModule = class AppModule {
    configure(consumer) {
        consumer.apply(request_id_middleware_1.RequestIdMiddleware, logging_middleware_1.LoggingMiddleware).forRoutes('*');
    }
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                envFilePath: '.env',
                validate: (config) => env_schema_1.envSchema.parse(config),
            }),
            throttler_1.ThrottlerModule.forRoot([
                {
                    name: 'global',
                    ttl: 60000,
                    limit: 60,
                },
                {
                    name: 'auth',
                    ttl: 60000,
                    limit: 5,
                },
            ]),
            prisma_module_1.PrismaModule,
            health_module_1.HealthModule,
            redis_module_1.RedisModule,
            auth_module_1.AuthModule,
            categories_module_1.CategoriesModule,
            events_module_1.EventsModule,
            tickets_module_1.TicketsModule,
            orders_module_1.OrdersModule,
            venues_module_1.VenuesModule,
            coupons_module_1.CouponsModule,
            organizer_module_1.OrganizerModule,
            admin_module_1.AdminModule,
            plugin_core_module_1.PluginCoreModule,
            email_module_1.EmailModule,
            gdpr_module_1.GdprModule,
            schedule_1.ScheduleModule.forRoot(),
            webhooks_module_1.WebhooksModule,
        ],
        controllers: [app_controller_1.AppController],
        providers: [app_service_1.AppService, app_logger_service_1.AppLoggerService],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map