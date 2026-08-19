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
exports.CategoriesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const redis_service_1 = require("../redis/redis.service");
const CACHE_TTL = {
    CATEGORY_LIST: 300,
};
let CategoriesService = class CategoriesService {
    prisma;
    redis;
    constructor(prisma, redis) {
        this.prisma = prisma;
        this.redis = redis;
    }
    async findAll() {
        const cacheKey = 'categories:list';
        const cached = await this.redis.get(cacheKey);
        if (cached) {
            return JSON.parse(cached);
        }
        const categories = await this.prisma.category.findMany({
            orderBy: { name: 'asc' },
            where: { deletedAt: null },
            include: { _count: { select: { events: true } } },
        });
        await this.redis.setWithExpiry(cacheKey, JSON.stringify(categories), CACHE_TTL.CATEGORY_LIST);
        return categories;
    }
    async findOne(id) {
        const category = await this.prisma.category.findUnique({
            where: { id, deletedAt: null },
            include: { _count: { select: { events: true } } },
        });
        if (!category) {
            throw new common_1.NotFoundException('Category not found');
        }
        return category;
    }
    async findBySlug(slug) {
        const category = await this.prisma.category.findUnique({
            where: { slug, deletedAt: null },
            include: { _count: { select: { events: true } } },
        });
        if (!category) {
            throw new common_1.NotFoundException('Category not found');
        }
        return category;
    }
    async create(dto) {
        const existing = await this.prisma.category.findFirst({
            where: { OR: [{ name: dto.name }, { slug: dto.slug }], deletedAt: null },
        });
        if (existing) {
            throw new common_1.ConflictException('Category with this name or slug already exists');
        }
        const category = await this.prisma.category.create({ data: dto });
        await this.invalidateCache();
        return category;
    }
    async update(id, dto) {
        await this.findOne(id);
        if (dto.slug || dto.name) {
            const existing = await this.prisma.category.findFirst({
                where: {
                    OR: [{ name: dto.name }, { slug: dto.slug }],
                    id: { not: id },
                    deletedAt: null,
                },
            });
            if (existing) {
                throw new common_1.ConflictException('Category with this name or slug already exists');
            }
        }
        const updated = await this.prisma.category.update({ where: { id }, data: dto });
        await this.invalidateCache();
        return updated;
    }
    async remove(id) {
        await this.findOne(id);
        const eventCount = await this.prisma.event.count({ where: { categoryId: id, deletedAt: null } });
        if (eventCount > 0) {
            throw new common_1.ConflictException('Cannot delete category with associated events');
        }
        await this.prisma.category.update({ where: { id }, data: { deletedAt: new Date() } });
        await this.invalidateCache();
        return { message: 'Category deleted' };
    }
    async invalidateCache() {
        await this.redis.del('categories:list');
    }
};
exports.CategoriesService = CategoriesService;
exports.CategoriesService = CategoriesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        redis_service_1.RedisService])
], CategoriesService);
//# sourceMappingURL=categories.service.js.map