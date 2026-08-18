import { Test, TestingModule } from '@nestjs/testing';
import { EventsService } from './events.service';
import { PrismaService } from '../prisma/prisma.service';
import { NotFoundException, ConflictException, ForbiddenException } from '@nestjs/common';

describe('EventsService', () => {
  let service: EventsService;
  let prisma: {
    event: {
      findMany: jest.Mock;
      findUnique: jest.Mock;
      findFirst: jest.Mock;
      create: jest.Mock;
      update: jest.Mock;
      delete: jest.Mock;
      count: jest.Mock;
    };
  };

  beforeEach(async () => {
    prisma = {
      event: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        findFirst: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
        count: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EventsService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<EventsService>(EventsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return paginated events', async () => {
      const events = [{ id: '1', title: 'Test Event' }];
      prisma.event.findMany.mockResolvedValue(events);
      prisma.event.count.mockResolvedValue(1);

      const result = await service.findAll({ page: 1, limit: 10 });

      expect(result.events).toEqual(events);
      expect(result.total).toBe(1);
      expect(result.totalPages).toBe(1);
    });

    it('should filter by category', async () => {
      prisma.event.findMany.mockResolvedValue([]);
      prisma.event.count.mockResolvedValue(0);

      await service.findAll({ categoryId: 'cat-1' });

      expect(prisma.event.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ categoryId: 'cat-1' }),
        }),
      );
    });

    it('should filter by status', async () => {
      prisma.event.findMany.mockResolvedValue([]);
      prisma.event.count.mockResolvedValue(0);

      await service.findAll({ status: 'PUBLISHED' });

      expect(prisma.event.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ status: 'PUBLISHED' }),
        }),
      );
    });

    it('should search by title', async () => {
      prisma.event.findMany.mockResolvedValue([]);
      prisma.event.count.mockResolvedValue(0);

      await service.findAll({ search: 'tarkan' });

      expect(prisma.event.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            OR: expect.arrayContaining([
              expect.objectContaining({ title: expect.objectContaining({ contains: 'tarkan' }) }),
            ]),
          }),
        }),
      );
    });
  });

  describe('findOne', () => {
    it('should return an event by id', async () => {
      const event = { id: '1', title: 'Test Event' };
      prisma.event.findFirst.mockResolvedValue(event);

      const result = await service.findOne('1');

      expect(result).toEqual(event);
    });

    it('should throw NotFoundException when event not found', async () => {
      prisma.event.findFirst.mockResolvedValue(null);

      await expect(service.findOne('nonexistent')).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    it('should create a new event', async () => {
      const dto = {
        title: 'New Event',
        slug: 'new-event',
        date: '2026-12-01T20:00:00',
        categoryId: 'cat-1',
      };
      prisma.event.findUnique.mockResolvedValue(null);
      prisma.event.create.mockResolvedValue({ id: '1', ...dto, organizerId: 'org-1' });

      const result = await service.create(dto, 'org-1');

      expect(result).toBeDefined();
      expect(prisma.event.create).toHaveBeenCalled();
    });

    it('should throw ConflictException when slug already exists', async () => {
      const dto = {
        title: 'New Event',
        slug: 'existing-slug',
        date: '2026-12-01T20:00:00',
        categoryId: 'cat-1',
      };
      prisma.event.findUnique.mockResolvedValue({ id: '1', slug: 'existing-slug' });

      await expect(service.create(dto, 'org-1')).rejects.toThrow(ConflictException);
    });
  });

  describe('update', () => {
    it('should update an event as owner', async () => {
      prisma.event.findUnique.mockResolvedValue({ id: '1', organizerId: 'org-1' });
      prisma.event.findFirst.mockResolvedValue(null);
      prisma.event.update.mockResolvedValue({ id: '1', title: 'Updated' });

      const result = await service.update('1', { title: 'Updated' }, 'org-1', 'ORGANIZER');

      expect(result).toBeDefined();
    });

    it('should update an event as admin', async () => {
      prisma.event.findUnique.mockResolvedValue({ id: '1', organizerId: 'org-1' });
      prisma.event.findFirst.mockResolvedValue(null);
      prisma.event.update.mockResolvedValue({ id: '1', title: 'Updated' });

      const result = await service.update('1', { title: 'Updated' }, 'admin-1', 'ADMIN');

      expect(result).toBeDefined();
    });

    it('should throw NotFoundException when event not found', async () => {
      prisma.event.findUnique.mockResolvedValue(null);

      await expect(
        service.update('nonexistent', { title: 'Test' }, 'org-1', 'ORGANIZER'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException when not owner or admin', async () => {
      prisma.event.findUnique.mockResolvedValue({ id: '1', organizerId: 'org-1' });

      await expect(
        service.update('1', { title: 'Test' }, 'other-user', 'ORGANIZER'),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should throw ConflictException when slug already exists', async () => {
      prisma.event.findUnique.mockResolvedValue({ id: '1', organizerId: 'org-1' });
      prisma.event.findFirst.mockResolvedValue({ id: '2', slug: 'taken-slug' });

      await expect(
        service.update('1', { slug: 'taken-slug' }, 'org-1', 'ORGANIZER'),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('remove', () => {
    it('should delete an event as owner', async () => {
      prisma.event.findUnique.mockResolvedValue({
        id: '1',
        organizerId: 'org-1',
        _count: { orders: 0 },
      });
      prisma.event.delete.mockResolvedValue({ id: '1' });

      const result = await service.remove('1', 'org-1', 'ORGANIZER');

      expect(result).toBeDefined();
    });

    it('should throw NotFoundException when event not found', async () => {
      prisma.event.findUnique.mockResolvedValue(null);

      await expect(service.remove('nonexistent', 'org-1', 'ORGANIZER')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw ForbiddenException when not owner or admin', async () => {
      prisma.event.findUnique.mockResolvedValue({
        id: '1',
        organizerId: 'org-1',
        _count: { orders: 0 },
      });

      await expect(service.remove('1', 'other-user', 'ORGANIZER')).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('should throw ConflictException when event has orders', async () => {
      prisma.event.findUnique.mockResolvedValue({
        id: '1',
        organizerId: 'org-1',
        _count: { orders: 5 },
      });

      await expect(service.remove('1', 'org-1', 'ORGANIZER')).rejects.toThrow(
        ConflictException,
      );
    });
  });
});
