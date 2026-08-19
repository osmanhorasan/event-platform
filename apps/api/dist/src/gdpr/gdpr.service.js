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
Object.defineProperty(exports, "__esModule", { value: true });
exports.GdprService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const redis_service_1 = require("../redis/redis.service");
let GdprService = class GdprService {
    prisma;
    redis;
    constructor(prisma, redis) {
        this.prisma = prisma;
        this.redis = redis;
    }
    async exportUserData(userId) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            include: {
                orders: {
                    include: {
                        items: { include: { ticketType: true } },
                        event: { select: { title: true, date: true } },
                    },
                },
                sessions: true,
            },
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        const { passwordHash, ...userData } = user;
        return {
            exportDate: new Date().toISOString(),
            userData: {
                ...userData,
                orders: userData.orders.map((order) => ({
                    ...order,
                    items: order.items.map((item) => ({
                        ...item,
                        ticketType: { name: item.ticketType.name },
                        unitPrice: Number(item.unitPrice),
                        totalPrice: Number(item.totalPrice),
                    })),
                    totalAmount: Number(order.totalAmount),
                })),
            },
        };
    }
    async deleteAccount(userId) {
        const user = await this.prisma.user.findUnique({ where: { id: userId } });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        const hasActiveOrders = await this.prisma.order.findFirst({
            where: { userId, status: 'PENDING' },
        });
        if (hasActiveOrders) {
            throw new Error('Aktif siparisleriniz oldugu icin hesabiniz silinemez');
        }
        await this.prisma.$transaction([
            this.prisma.order.updateMany({ where: { userId }, data: { deletedAt: new Date() } }),
            this.prisma.userSession.updateMany({ where: { userId }, data: { deletedAt: new Date() } }),
            this.prisma.user.update({
                where: { id: userId },
                data: {
                    deletedAt: new Date(),
                    email: `deleted_${userId}@deleted.local`,
                    firstName: null,
                    lastName: null,
                    phone: null,
                    passwordHash: 'DELETED',
                    isActive: false,
                },
            }),
        ]);
        const sessionKeys = await this.redis.redis.keys(`session:${userId}:*`);
        if (sessionKeys.length > 0) {
            await this.redis.redis.del(...sessionKeys);
        }
        return { message: 'Hesabiniz basariyla silindi' };
    }
};
exports.GdprService = GdprService;
exports.GdprService = GdprService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        redis_service_1.RedisService])
], GdprService);
//# sourceMappingURL=gdpr.service.js.map