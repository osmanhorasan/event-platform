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
exports.OrdersService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const email_service_1 = require("../email/email.service");
const node_crypto_1 = require("node:crypto");
let OrdersService = class OrdersService {
    prisma;
    email;
    constructor(prisma, email) {
        this.prisma = prisma;
        this.email = email;
    }
    generateOrderNumber() {
        const timestamp = Date.now().toString(36).toUpperCase();
        const random = (0, node_crypto_1.randomBytes)(4).toString('hex').toUpperCase();
        return `ORD-${timestamp}-${random}`;
    }
    async create(dto, userId) {
        const event = await this.prisma.event.findUnique({
            where: { id: dto.eventId },
            include: { ticketTypes: { where: { isActive: true } } },
        });
        if (!event) {
            throw new common_1.NotFoundException('Event not found');
        }
        if (event.status !== 'PUBLISHED') {
            throw new common_1.BadRequestException('Event is not available for purchase');
        }
        let totalAmount = 0;
        const orderItems = [];
        for (const item of dto.items) {
            const ticketType = event.ticketTypes.find((t) => t.id === item.ticketTypeId);
            if (!ticketType) {
                throw new common_1.NotFoundException(`Ticket type ${item.ticketTypeId} not found`);
            }
            if (ticketType.quantity - ticketType.sold < item.quantity) {
                throw new common_1.BadRequestException(`Not enough tickets available for ${ticketType.name}. Available: ${ticketType.quantity - ticketType.sold}`);
            }
            if (item.quantity < ticketType.minPerOrder) {
                throw new common_1.BadRequestException(`Minimum ${ticketType.minPerOrder} tickets per order for ${ticketType.name}`);
            }
            if (item.quantity > ticketType.maxPerOrder) {
                throw new common_1.BadRequestException(`Maximum ${ticketType.maxPerOrder} tickets per order for ${ticketType.name}`);
            }
            const unitPrice = Number(ticketType.price);
            const totalPrice = unitPrice * item.quantity;
            totalAmount += totalPrice;
            orderItems.push({
                ticketTypeId: item.ticketTypeId,
                quantity: item.quantity,
                unitPrice,
                totalPrice,
            });
        }
        let discountAmount = 0;
        let couponId;
        if (dto.couponCode) {
            const coupon = await this.prisma.coupon.findUnique({
                where: { code: dto.couponCode },
            });
            if (!coupon || !coupon.isActive) {
                throw new common_1.BadRequestException('Invalid coupon code');
            }
            if (coupon.validUntil < new Date()) {
                throw new common_1.BadRequestException('Coupon has expired');
            }
            if (coupon.maxUses && coupon.usedCount >= coupon.maxUses) {
                throw new common_1.BadRequestException('Coupon usage limit reached');
            }
            if (coupon.minAmount && totalAmount < Number(coupon.minAmount)) {
                throw new common_1.BadRequestException(`Minimum amount for this coupon is ${coupon.minAmount}`);
            }
            if (coupon.type === 'PERCENTAGE') {
                discountAmount = totalAmount * (Number(coupon.value) / 100);
            }
            else {
                discountAmount = Number(coupon.value);
            }
            totalAmount = Math.max(0, totalAmount - discountAmount);
            couponId = coupon.id;
        }
        const order = await this.prisma.$transaction(async (tx) => {
            const newOrder = await tx.order.create({
                data: {
                    orderNumber: this.generateOrderNumber(),
                    totalAmount,
                    couponId,
                    paymentMethod: dto.paymentMethod,
                    notes: dto.notes,
                    userId,
                    eventId: dto.eventId,
                    items: {
                        create: orderItems,
                    },
                },
                include: {
                    items: { include: { ticketType: true } },
                    event: { select: { id: true, title: true } },
                },
            });
            for (const item of orderItems) {
                await tx.ticketType.update({
                    where: { id: item.ticketTypeId },
                    data: { sold: { increment: item.quantity } },
                });
            }
            if (couponId) {
                await tx.coupon.update({
                    where: { id: couponId },
                    data: { usedCount: { increment: 1 } },
                });
            }
            return newOrder;
        });
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            select: { email: true, firstName: true },
        });
        if (user) {
            this.email.sendOrderConfirmation(user.email, {
                orderNumber: order.orderNumber,
                eventTitle: order.event.title,
                items: order.items.map((item) => ({
                    ticketType: item.ticketType.name,
                    quantity: item.quantity,
                    unitPrice: Number(item.unitPrice),
                })),
                totalAmount: Number(order.totalAmount),
            }).catch(() => { });
        }
        return order;
    }
    async findAll(userId, options) {
        const { page = 1, limit = 20 } = options || {};
        const [orders, total] = await Promise.all([
            this.prisma.order.findMany({
                where: { userId },
                skip: (page - 1) * limit,
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: {
                    event: { select: { id: true, title: true, date: true, imageUrl: true } },
                    items: { include: { ticketType: { select: { id: true, name: true } } } },
                },
            }),
            this.prisma.order.count({ where: { userId } }),
        ]);
        return { orders, total, page, limit, totalPages: Math.ceil(total / limit) };
    }
    async findOne(id, userId) {
        const order = await this.prisma.order.findFirst({
            where: { id, userId },
            include: {
                event: true,
                items: { include: { ticketType: true } },
                coupon: { select: { code: true, type: true, value: true } },
            },
        });
        if (!order) {
            throw new common_1.NotFoundException('Order not found');
        }
        return order;
    }
    async updateStatus(id, dto) {
        const order = await this.prisma.order.findUnique({ where: { id } });
        if (!order) {
            throw new common_1.NotFoundException('Order not found');
        }
        const validTransitions = {
            PENDING: ['CONFIRMED', 'CANCELLED'],
            CONFIRMED: ['REFUNDED'],
            CANCELLED: [],
            REFUNDED: [],
        };
        if (!validTransitions[order.status].includes(dto.status)) {
            throw new common_1.BadRequestException(`Cannot transition from ${order.status} to ${dto.status}`);
        }
        return this.prisma.$transaction(async (tx) => {
            const updatedOrder = await tx.order.update({
                where: { id },
                data: {
                    status: dto.status,
                    paymentId: dto.paymentId,
                    notes: dto.notes,
                    paidAt: dto.status === 'CONFIRMED' ? new Date() : undefined,
                    cancelledAt: dto.status === 'CANCELLED' ? new Date() : undefined,
                },
                include: {
                    items: { include: { ticketType: true } },
                },
            });
            if (dto.status === 'CANCELLED' || dto.status === 'REFUNDED') {
                for (const item of updatedOrder.items) {
                    await tx.ticketType.update({
                        where: { id: item.ticketTypeId },
                        data: { sold: { decrement: item.quantity } },
                    });
                }
                if (updatedOrder.couponId) {
                    await tx.coupon.update({
                        where: { id: updatedOrder.couponId },
                        data: { usedCount: { decrement: 1 } },
                    });
                }
            }
            return updatedOrder;
        });
    }
    async findByEvent(eventId, options) {
        const { page = 1, limit = 20 } = options || {};
        const [orders, total] = await Promise.all([
            this.prisma.order.findMany({
                where: { eventId },
                skip: (page - 1) * limit,
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: {
                    user: { select: { id: true, firstName: true, lastName: true, email: true } },
                    items: { include: { ticketType: { select: { id: true, name: true } } } },
                },
            }),
            this.prisma.order.count({ where: { eventId } }),
        ]);
        return { orders, total, page, limit, totalPages: Math.ceil(total / limit) };
    }
};
exports.OrdersService = OrdersService;
exports.OrdersService = OrdersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        email_service_1.EmailService])
], OrdersService);
//# sourceMappingURL=orders.service.js.map