import { Test, TestingModule } from '@nestjs/testing';
import { OrganizerService } from './organizer.service';
import { PrismaService } from '../prisma/prisma.service';
import { NotFoundException, ForbiddenException } from '@nestjs/common';

describe('OrganizerService', () => {
  let service: OrganizerService;
  let prisma: {
    event: {
      findMany: jest.Mock;
      findUnique: jest.Mock;
      count: jest.Mock;
    };
    order: {
      findMany: jest.Mock;
      count: jest.Mock;
      aggregate: jest.Mock;
      groupBy: jest.Mock;
    };
  };

  beforeEach(async () => {
    prisma = {
      event: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        count: jest.fn(),
      },
      order: {
        findMany: jest.fn(),
        count: jest.fn(),
        aggregate: jest.fn(),
        groupBy: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrganizerService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<OrganizerService>(OrganizerService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getDashboard', () => {
    it('should return dashboard stats', async () => {
      prisma.event.count
        .mockResolvedValueOnce(10)
        .mockResolvedValueOnce(5);
      prisma.order.count.mockResolvedValue(50);
      prisma.order.aggregate.mockResolvedValue({ _sum: { totalAmount: 25000 } });
      prisma.order.findMany.mockResolvedValue([]);
      prisma.event.findMany.mockResolvedValue([]);

      const result = await service.getDashboard('org-1');

      expect(result.stats.totalEvents).toBe(10);
      expect(result.stats.publishedEvents).toBe(5);
      expect(result.stats.totalOrders).toBe(50);
      expect(result.stats.totalRevenue).toBe(25000);
    });
  });

  describe('getEvents', () => {
    it('should return paginated events', async () => {
      prisma.event.findMany.mockResolvedValue([{ id: '1', title: 'Test' }]);
      prisma.event.count.mockResolvedValue(1);

      const result = await service.getEvents('org-1', { page: 1, limit: 10 });

      expect(result.events).toHaveLength(1);
      expect(result.total).toBe(1);
    });
  });

  describe('getEventDetail', () => {
    it('should return event detail for owner', async () => {
      prisma.event.findUnique.mockResolvedValue({ id: '1', organizerId: 'org-1' });

      const result = await service.getEventDetail('1', 'org-1');

      expect(result).toBeDefined();
    });

    it('should throw NotFoundException when event not found', async () => {
      prisma.event.findUnique.mockResolvedValue(null);

      await expect(service.getEventDetail('nonexistent', 'org-1')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw ForbiddenException when not owner', async () => {
      prisma.event.findUnique.mockResolvedValue({ id: '1', organizerId: 'other-org' });

      await expect(service.getEventDetail('1', 'org-1')).rejects.toThrow(ForbiddenException);
    });
  });

  describe('getReports', () => {
    it('should return report data', async () => {
      prisma.order.count.mockResolvedValue(25);
      prisma.order.aggregate.mockResolvedValue({ _sum: { totalAmount: 15000 } });
      prisma.order.groupBy.mockResolvedValue([
        { eventId: 'e1', _count: { id: 15 }, _sum: { totalAmount: 9000 } },
      ]);
      prisma.event.findMany.mockResolvedValue([{ id: 'e1', title: 'Event 1', date: new Date() }]);

      const result = await service.getReports('org-1');

      expect(result.totalOrders).toBe(25);
      expect(result.totalRevenue).toBe(15000);
      expect(result.byEvent).toHaveLength(1);
    });
  });
});
