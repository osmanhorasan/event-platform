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
exports.TicketsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let TicketsService = class TicketsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findByEvent(eventId) {
        return this.prisma.ticketType.findMany({
            where: { eventId },
            orderBy: { price: 'asc' },
        });
    }
    async findOne(id) {
        const ticket = await this.prisma.ticketType.findUnique({
            where: { id },
            include: { event: { select: { id: true, title: true, organizerId: true } } },
        });
        if (!ticket) {
            throw new common_1.NotFoundException('Ticket type not found');
        }
        return ticket;
    }
    async create(eventId, dto, userId, userRole) {
        const event = await this.prisma.event.findUnique({ where: { id: eventId } });
        if (!event) {
            throw new common_1.NotFoundException('Event not found');
        }
        if (event.organizerId !== userId && userRole !== 'ADMIN') {
            throw new common_1.ForbiddenException('You can only add tickets to your own events');
        }
        return this.prisma.ticketType.create({
            data: { ...dto, eventId },
        });
    }
    async update(id, dto, userId, userRole) {
        const ticket = await this.findOne(id);
        if (ticket.event.organizerId !== userId && userRole !== 'ADMIN') {
            throw new common_1.ForbiddenException('You can only update your own ticket types');
        }
        return this.prisma.ticketType.update({
            where: { id },
            data: dto,
        });
    }
    async remove(id, userId, userRole) {
        const ticket = await this.findOne(id);
        if (ticket.event.organizerId !== userId && userRole !== 'ADMIN') {
            throw new common_1.ForbiddenException('You can only delete your own ticket types');
        }
        if (ticket.sold > 0) {
            throw new common_1.ForbiddenException('Cannot delete ticket type with sold tickets');
        }
        return this.prisma.ticketType.delete({ where: { id } });
    }
};
exports.TicketsService = TicketsService;
exports.TicketsService = TicketsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], TicketsService);
//# sourceMappingURL=tickets.service.js.map