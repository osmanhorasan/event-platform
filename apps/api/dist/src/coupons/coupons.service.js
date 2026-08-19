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
exports.CouponsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let CouponsService = class CouponsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findAll() {
        return this.prisma.coupon.findMany({
            orderBy: { createdAt: 'desc' },
            include: {
                event: { select: { id: true, title: true } },
                _count: { select: { orders: true } },
            },
        });
    }
    async findOne(id) {
        const coupon = await this.prisma.coupon.findUnique({
            where: { id },
            include: {
                event: { select: { id: true, title: true } },
                _count: { select: { orders: true } },
            },
        });
        if (!coupon) {
            throw new common_1.NotFoundException('Coupon not found');
        }
        return coupon;
    }
    async validate(code, eventId) {
        const coupon = await this.prisma.coupon.findUnique({
            where: { code },
        });
        if (!coupon || !coupon.isActive) {
            throw new common_1.NotFoundException('Invalid coupon code');
        }
        if (coupon.validUntil < new Date()) {
            throw new common_1.ConflictException('Coupon has expired');
        }
        if (coupon.maxUses && coupon.usedCount >= coupon.maxUses) {
            throw new common_1.ConflictException('Coupon usage limit reached');
        }
        if (coupon.eventId && coupon.eventId !== eventId) {
            throw new common_1.ConflictException('Coupon is not valid for this event');
        }
        return {
            id: coupon.id,
            code: coupon.code,
            type: coupon.type,
            value: coupon.value,
            minAmount: coupon.minAmount,
        };
    }
    async create(dto) {
        const existing = await this.prisma.coupon.findUnique({
            where: { code: dto.code },
        });
        if (existing) {
            throw new common_1.ConflictException('Coupon with this code already exists');
        }
        return this.prisma.coupon.create({
            data: {
                ...dto,
                validUntil: new Date(dto.validUntil),
            },
            include: { event: { select: { id: true, title: true } } },
        });
    }
    async update(id, dto) {
        await this.findOne(id);
        if (dto.code) {
            const existing = await this.prisma.coupon.findFirst({
                where: { code: dto.code, id: { not: id } },
            });
            if (existing) {
                throw new common_1.ConflictException('Coupon with this code already exists');
            }
        }
        return this.prisma.coupon.update({
            where: { id },
            data: {
                ...dto,
                validUntil: dto.validUntil ? new Date(dto.validUntil) : undefined,
            },
            include: { event: { select: { id: true, title: true } } },
        });
    }
    async remove(id) {
        await this.findOne(id);
        const orderCount = await this.prisma.order.count({ where: { couponId: id } });
        if (orderCount > 0) {
            throw new common_1.ConflictException('Cannot delete coupon with associated orders');
        }
        return this.prisma.coupon.delete({ where: { id } });
    }
};
exports.CouponsService = CouponsService;
exports.CouponsService = CouponsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], CouponsService);
//# sourceMappingURL=coupons.service.js.map