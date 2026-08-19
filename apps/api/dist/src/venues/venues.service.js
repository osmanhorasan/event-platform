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
exports.VenuesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let VenuesService = class VenuesService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findAll(city) {
        const where = city ? { city: { contains: city, mode: 'insensitive' } } : {};
        return this.prisma.venue.findMany({
            where,
            orderBy: { name: 'asc' },
            include: { _count: { select: { events: true } } },
        });
    }
    async findOne(id) {
        const venue = await this.prisma.venue.findUnique({
            where: { id },
            include: { _count: { select: { events: true } } },
        });
        if (!venue) {
            throw new common_1.NotFoundException('Venue not found');
        }
        return venue;
    }
    async create(dto) {
        return this.prisma.venue.create({
            data: {
                ...dto,
                mapConfig: dto.mapConfig,
            },
        });
    }
    async update(id, dto) {
        await this.findOne(id);
        return this.prisma.venue.update({
            where: { id },
            data: {
                ...dto,
                mapConfig: dto.mapConfig,
            },
        });
    }
    async remove(id) {
        await this.findOne(id);
        const eventCount = await this.prisma.event.count({ where: { venueId: id } });
        if (eventCount > 0) {
            throw new common_1.ConflictException('Cannot delete venue with associated events');
        }
        return this.prisma.venue.delete({ where: { id } });
    }
};
exports.VenuesService = VenuesService;
exports.VenuesService = VenuesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], VenuesService);
//# sourceMappingURL=venues.service.js.map