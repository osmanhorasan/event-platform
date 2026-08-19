import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

const CACHE_TTL = {
  CATEGORY_LIST: 300,
};

@Injectable()
export class CategoriesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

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

  async findOne(id: string) {
    const category = await this.prisma.category.findUnique({
      where: { id, deletedAt: null },
      include: { _count: { select: { events: true } } },
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return category;
  }

  async findBySlug(slug: string) {
    const category = await this.prisma.category.findUnique({
      where: { slug, deletedAt: null },
      include: { _count: { select: { events: true } } },
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return category;
  }

  async create(dto: CreateCategoryDto) {
    const existing = await this.prisma.category.findFirst({
      where: { OR: [{ name: dto.name }, { slug: dto.slug }], deletedAt: null },
    });

    if (existing) {
      throw new ConflictException('Category with this name or slug already exists');
    }

    const category = await this.prisma.category.create({ data: dto });
    await this.invalidateCache();
    return category;
  }

  async update(id: string, dto: UpdateCategoryDto) {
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
        throw new ConflictException('Category with this name or slug already exists');
      }
    }

    const updated = await this.prisma.category.update({ where: { id }, data: dto });
    await this.invalidateCache();
    return updated;
  }

  async remove(id: string) {
    await this.findOne(id);

    const eventCount = await this.prisma.event.count({ where: { categoryId: id, deletedAt: null } });

    if (eventCount > 0) {
      throw new ConflictException('Cannot delete category with associated events');
    }

    await this.prisma.category.update({ where: { id }, data: { deletedAt: new Date() } });
    await this.invalidateCache();
    return { message: 'Category deleted' };
  }

  private async invalidateCache() {
    await this.redis.del('categories:list');
  }
}
