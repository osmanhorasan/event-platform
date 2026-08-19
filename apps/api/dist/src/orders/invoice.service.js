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
exports.InvoiceService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let InvoiceService = class InvoiceService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async generateInvoice(orderId) {
        const order = await this.prisma.order.findUnique({
            where: { id: orderId, deletedAt: null },
            include: {
                user: { select: { firstName: true, lastName: true, email: true } },
                event: { select: { title: true, date: true } },
                items: {
                    include: { ticketType: { select: { name: true } } },
                },
            },
        });
        if (!order) {
            throw new common_1.NotFoundException('Order not found');
        }
        const invoiceNumber = `INV-${order.orderNumber}`;
        const invoiceDate = new Date();
        const dueDate = new Date(order.paidAt || order.createdAt);
        const lines = order.items.map((item) => ({
            description: `${order.event.title} - ${item.ticketType.name}`,
            quantity: item.quantity,
            unitPrice: Number(item.unitPrice),
            totalPrice: Number(item.totalPrice),
        }));
        const subtotal = lines.reduce((sum, line) => sum + line.totalPrice, 0);
        const taxRate = 0.20;
        const tax = subtotal * taxRate;
        const total = subtotal + tax;
        return {
            invoiceNumber,
            invoiceDate: invoiceDate.toISOString(),
            dueDate: dueDate.toISOString(),
            seller: {
                name: 'Event Platform',
                address: 'Istanbul, Turkiye',
                email: 'destek@eventplatform.com',
            },
            buyer: {
                name: `${order.user.firstName || ''} ${order.user.lastName || ''}`.trim(),
                email: order.user.email,
            },
            event: {
                title: order.event.title,
                date: order.event.date,
            },
            lines,
            subtotal,
            taxRate,
            tax,
            total,
            currency: order.currency,
            paymentMethod: order.paymentMethod || 'Kredi Karti',
            paymentDate: order.paidAt?.toISOString(),
            orderNumber: order.orderNumber,
        };
    }
};
exports.InvoiceService = InvoiceService;
exports.InvoiceService = InvoiceService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], InvoiceService);
//# sourceMappingURL=invoice.service.js.map