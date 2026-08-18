import { Test, TestingModule } from '@nestjs/testing';
import { CategoriesService } from './categories.service';
import { PrismaService } from '../prisma/prisma.service';
import { NotFoundException, ConflictException } from '@nestjs/common';

describe('CategoriesService', () => {
  let service: CategoriesService;
  let prisma: {
    category: {
      findMany: jest.Mock;
      findUnique: jest.Mock;
      findFirst: jest.Mock;
      create: jest.Mock;
      update: jest.Mock;
      delete: jest.Mock;
    };
    event: {
      count: jest.Mock;
    };
  };

  beforeEach(async () => {
    prisma = {
      category: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        findFirst: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
      event: {
        count: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CategoriesService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<CategoriesService>(CategoriesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return all categories', async () => {
      const categories = [
        { id: '1', name: 'Konser', slug: 'konser', _count: { events: 5 } },
      ];
      prisma.category.findMany.mockResolvedValue(categories);

      const result = await service.findAll();

      expect(result).toEqual(categories);
      expect(prisma.category.findMany).toHaveBeenCalledWith({
        orderBy: { name: 'asc' },
        include: { _count: { select: { events: true } } },
      });
    });
  });

  describe('findOne', () => {
    it('should return a category by id', async () => {
      const category = { id: '1', name: 'Konser', slug: 'konser' };
      prisma.category.findUnique.mockResolvedValue(category);

      const result = await service.findOne('1');

      expect(result).toEqual(category);
    });

    it('should throw NotFoundException when category not found', async () => {
      prisma.category.findUnique.mockResolvedValue(null);

      await expect(service.findOne('nonexistent')).rejects.toThrow(NotFoundException);
    });
  });

  describe('findBySlug', () => {
    it('should return a category by slug', async () => {
      const category = { id: '1', name: 'Konser', slug: 'konser' };
      prisma.category.findUnique.mockResolvedValue(category);

      const result = await service.findBySlug('konser');

      expect(result).toEqual(category);
    });

    it('should throw NotFoundException when slug not found', async () => {
      prisma.category.findUnique.mockResolvedValue(null);

      await expect(service.findBySlug('nonexistent')).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    it('should create a new category', async () => {
      const dto = { name: 'Konser', slug: 'konser' };
      prisma.category.findFirst.mockResolvedValue(null);
      prisma.category.create.mockResolvedValue({ id: '1', ...dto });

      const result = await service.create(dto);

      expect(result).toEqual({ id: '1', ...dto });
      expect(prisma.category.create).toHaveBeenCalledWith({ data: dto });
    });

    it('should throw ConflictException when name or slug exists', async () => {
      const dto = { name: 'Konser', slug: 'konser' };
      prisma.category.findFirst.mockResolvedValue({ id: '1', name: 'Konser' });

      await expect(service.create(dto)).rejects.toThrow(ConflictException);
    });
  });

  describe('update', () => {
    it('should update a category', async () => {
      const dto = { name: 'Updated' };
      prisma.category.findUnique.mockResolvedValue({ id: '1', name: 'Konser' });
      prisma.category.findFirst.mockResolvedValue(null);
      prisma.category.update.mockResolvedValue({ id: '1', name: 'Updated' });

      const result = await service.update('1', dto);

      expect(result).toEqual({ id: '1', name: 'Updated' });
    });

    it('should throw NotFoundException when category not found', async () => {
      prisma.category.findUnique.mockResolvedValue(null);

      await expect(service.update('nonexistent', { name: 'Test' })).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw ConflictException when name or slug already exists', async () => {
      prisma.category.findUnique.mockResolvedValue({ id: '1', name: 'Konser' });
      prisma.category.findFirst.mockResolvedValue({ id: '2', name: 'Tiyatro' });

      await expect(service.update('1', { name: 'Tiyatro' })).rejects.toThrow(ConflictException);
    });
  });

  describe('remove', () => {
    it('should delete a category', async () => {
      prisma.category.findUnique.mockResolvedValue({ id: '1', name: 'Konser' });
      prisma.event.count.mockResolvedValue(0);
      prisma.category.delete.mockResolvedValue({ id: '1', name: 'Konser' });

      const result = await service.remove('1');

      expect(result).toEqual({ id: '1', name: 'Konser' });
    });

    it('should throw NotFoundException when category not found', async () => {
      prisma.category.findUnique.mockResolvedValue(null);

      await expect(service.remove('nonexistent')).rejects.toThrow(NotFoundException);
    });

    it('should throw ConflictException when category has events', async () => {
      prisma.category.findUnique.mockResolvedValue({ id: '1', name: 'Konser' });
      prisma.event.count.mockResolvedValue(3);

      await expect(service.remove('1')).rejects.toThrow(ConflictException);
    });
  });
});
