"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var OrdersCleanupService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrdersCleanupService = void 0;
const common_1 = require("@nestjs/common");
const schedule_1 = require("@nestjs/schedule");
const prisma_service_1 = require("../prisma/prisma.service");
const redis_service_1 = require("../redis/redis.service");
let OrdersCleanupService = OrdersCleanupService_1 = class OrdersCleanupService {
    prisma;
    redis;
    logger = new common_1.Logger(OrdersCleanupService_1.name);
    constructor(prisma, redis) {
        this.prisma = prisma;
        this.redis = redis;
    }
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
            },
        });
        if (expiredOrders.length === 0) {
            return;
        }
        this.logger.log(`Canceling ${expiredOrders.length} expired PENDING orders`);
        for (const order of expiredOrders) {
            await this.prisma.$transaction(async (tx) => {
                for (const item of order.items) {
                    await tx.ticketType.update({
                        where: { id: item.ticketTypeId },
                        data: { sold: { decrement: item.quantity } },
                    });
                }
                await tx.order.update({
                    where: { id: order.id },
                    data: {
                        status: 'CANCELLED',
                        cancelledAt: new Date(),
                        notes: 'Otomatik iptal: 30 dakika odeme yapilmadi',
                    },
                });
            });
            this.logger.log(`Order ${order.orderNumber} canceled (expired)`);
        }
        const eventKeys = await this.redis.redis.keys('events:list:*');
        if (eventKeys.length > 0) {
            await this.redis.redis.del(...eventKeys);
        }
    }
};
exports.OrdersCleanupService = OrdersCleanupService;
__decorate([
    (0, schedule_1.Cron)(schedule_1.CronExpression.EVERY_5_MINUTES),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], OrdersCleanupService.prototype, "handleExpiredOrders", null);
exports.OrdersCleanupService = OrdersCleanupService = OrdersCleanupService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        redis_service_1.RedisService])
], OrdersCleanupService);
//# sourceMappingURL=orders-cleanup.service.js.map