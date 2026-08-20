import { Test, TestingModule } from '@nestjs/testing';
import { AdminService } from './admin.service';
import { PrismaService } from '../prisma/prisma.service';
import { PluginManager } from '../plugins/core/plugin-manager';
import { NotFoundException } from '@nestjs/common';

describe('AdminService', () => {
  let service: AdminService;
  let prisma: {
    user: {
      findMany: jest.Mock;
      findUnique: jest.Mock;
      count: jest.Mock;
      update: jest.Mock;
    };
    event: {
      findMany: jest.Mock;
      findUnique: jest.Mock;
      count: jest.Mock;
      update: jest.Mock;
    };
    order: {
      count: jest.Mock;
      aggregate: jest.Mock;
      findMany: jest.Mock;
      groupBy: jest.Mock;
    };
    plugin: {
      findMany: jest.Mock;
      findUnique: jest.Mock;
      count: jest.Mock;
      update: jest.Mock;
    };
  };

  beforeEach(async () => {
    prisma = {
      user: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        count: jest.fn(),
        update: jest.fn(),
      },
      event: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        count: jest.fn(),
        update: jest.fn(),
      },
      order: {
        count: jest.fn(),
        aggregate: jest.fn(),
        findMany: jest.fn(),
        groupBy: jest.fn(),
      },
      plugin: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        count: jest.fn(),
        update: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AdminService,
        { provide: PrismaService, useValue: prisma },
        {
          provide: PluginManager,
          useValue: {
            activatePlugin: jest.fn().mockResolvedValue(undefined),
            deactivatePlugin: jest.fn().mockResolvedValue(undefined),
          },
        },
      ],
    }).compile();

    service = module.get<AdminService>(AdminService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getDashboard', () => {
    it('should return admin dashboard stats', async () => {
      prisma.user.count
        .mockResolvedValueOnce(100)
        .mockResolvedValueOnce(10);
      prisma.event.count
        .mockResolvedValueOnce(50)
        .mockResolvedValueOnce(30);
      prisma.order.count.mockResolvedValue(200);
      prisma.order.aggregate.mockResolvedValue({ _sum: { totalAmount: 150000 } });
      prisma.order.findMany.mockResolvedValue([]);
      prisma.plugin.count.mockResolvedValue(5);

      const result = await service.getDashboard();

      expect(result.stats.totalUsers).toBe(100);
      expect(result.stats.totalOrganizers).toBe(10);
      expect(result.stats.totalEvents).toBe(50);
      expect(result.stats.publishedEvents).toBe(30);
      expect(result.stats.totalOrders).toBe(200);
      expect(result.stats.totalRevenue).toBe(150000);
      expect(result.stats.activePlugins).toBe(5);
    });
  });

  describe('getUsers', () => {
    it('should return paginated users', async () => {
      prisma.user.findMany.mockResolvedValue([{ id: '1', email: 'test@test.com' }]);
      prisma.user.count.mockResolvedValue(1);

      const result = await service.getUsers({ page: 1, limit: 10 });

      expect(result.users).toHaveLength(1);
      expect(result.total).toBe(1);
    });

    it('should filter by role', async () => {
      prisma.user.findMany.mockResolvedValue([]);
      prisma.user.count.mockResolvedValue(0);

      await service.getUsers({ role: 'ADMIN' });

      expect(prisma.user.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ role: 'ADMIN' }),
        }),
      );
    });

    it('should search by name or email', async () => {
      prisma.user.findMany.mockResolvedValue([]);
      prisma.user.count.mockResolvedValue(0);

      await service.getUsers({ search: 'test' });

      expect(prisma.user.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            OR: expect.arrayContaining([
              expect.objectContaining({ email: expect.objectContaining({ contains: 'test' }) }),
            ]),
          }),
        }),
      );
    });
  });

  describe('updateUser', () => {
    it('should update user role', async () => {
      prisma.user.findUnique.mockResolvedValue({ id: '1', role: 'CUSTOMER' });
      prisma.user.update.mockResolvedValue({ id: '1', role: 'ADMIN' });

      const result = await service.updateUser('1', { role: 'ADMIN' });

      expect(result.role).toBe('ADMIN');
    });

    it('should throw NotFoundException when user not found', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(service.updateUser('nonexistent', { role: 'ADMIN' })).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('getPlugins', () => {
    it('should return all plugins', async () => {
      const plugins = [{ id: '1', name: 'payment-mock', isActive: true }];
      prisma.plugin.findMany.mockResolvedValue(plugins);

      const result = await service.getPlugins();

      expect(result).toEqual(plugins);
    });
  });

  describe('togglePlugin', () => {
    it('should toggle plugin active state', async () => {
      prisma.plugin.findUnique.mockResolvedValue({ id: '1', isActive: true });
      prisma.plugin.update.mockResolvedValue({ id: '1', isActive: false });

      const result = await service.togglePlugin('1');

      expect(result.isActive).toBe(false);
    });

    it('should throw NotFoundException when plugin not found', async () => {
      prisma.plugin.findUnique.mockResolvedValue(null);

      await expect(service.togglePlugin('nonexistent')).rejects.toThrow(NotFoundException);
    });
  });
});
