import { Test, TestingModule } from '@nestjs/testing';
import { CouponsService } from './coupons.service';
import { PrismaService } from '../prisma/prisma.service';
import { NotFoundException, ConflictException } from '@nestjs/common';

describe('CouponsService', () => {
  let service: CouponsService;
  let prisma: {
    coupon: {
      findMany: jest.Mock;
      findUnique: jest.Mock;
      findFirst: jest.Mock;
      create: jest.Mock;
      update: jest.Mock;
      delete: jest.Mock;
    };
    order: {
      count: jest.Mock;
    };
  };

  beforeEach(async () => {
    prisma = {
      coupon: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        findFirst: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
      order: {
        count: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CouponsService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<CouponsService>(CouponsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return all coupons', async () => {
      const coupons = [{ id: '1', code: 'TEST10', type: 'PERCENTAGE' }];
      prisma.coupon.findMany.mockResolvedValue(coupons);

      const result = await service.findAll();

      expect(result).toEqual(coupons);
    });
  });

  describe('findOne', () => {
    it('should return a coupon by id', async () => {
      const coupon = { id: '1', code: 'TEST10' };
      prisma.coupon.findUnique.mockResolvedValue(coupon);

      const result = await service.findOne('1');

      expect(result).toEqual(coupon);
    });

    it('should throw NotFoundException when coupon not found', async () => {
      prisma.coupon.findUnique.mockResolvedValue(null);

      await expect(service.findOne('nonexistent')).rejects.toThrow(NotFoundException);
    });
  });

  describe('validate', () => {
    it('should validate a valid coupon', async () => {
      const coupon = {
        id: '1',
        code: 'TEST10',
        type: 'PERCENTAGE',
        value: 10,
        isActive: true,
        validUntil: new Date('2099-12-31'),
        maxUses: 100,
        usedCount: 5,
        minAmount: null,
        eventId: null,
      };
      prisma.coupon.findUnique.mockResolvedValue(coupon);

      const result = await service.validate('TEST10');

      expect(result.code).toBe('TEST10');
    });

    it('should throw NotFoundException for invalid coupon', async () => {
      prisma.coupon.findUnique.mockResolvedValue(null);

      await expect(service.validate('INVALID')).rejects.toThrow(NotFoundException);
    });

    it('should throw NotFoundException for inactive coupon', async () => {
      prisma.coupon.findUnique.mockResolvedValue({
        id: '1',
        code: 'TEST10',
        isActive: false,
      });

      await expect(service.validate('TEST10')).rejects.toThrow(NotFoundException);
    });

    it('should throw ConflictException for expired coupon', async () => {
      prisma.coupon.findUnique.mockResolvedValue({
        id: '1',
        code: 'TEST10',
        isActive: true,
        validUntil: new Date('2020-01-01'),
        maxUses: null,
        usedCount: 0,
        eventId: null,
      });

      await expect(service.validate('TEST10')).rejects.toThrow(ConflictException);
    });

    it('should throw ConflictException when max uses reached', async () => {
      prisma.coupon.findUnique.mockResolvedValue({
        id: '1',
        code: 'TEST10',
        isActive: true,
        validUntil: new Date('2099-12-31'),
        maxUses: 10,
        usedCount: 10,
        eventId: null,
      });

      await expect(service.validate('TEST10')).rejects.toThrow(ConflictException);
    });
  });

  describe('create', () => {
    it('should create a new coupon', async () => {
      const dto = {
        code: 'NEW10',
        type: 'PERCENTAGE' as const,
        value: 10,
        validUntil: '2026-12-31',
      };
      prisma.coupon.findUnique.mockResolvedValue(null);
      prisma.coupon.create.mockResolvedValue({ id: '1', ...dto });

      const result = await service.create(dto);

      expect(result).toBeDefined();
    });

    it('should throw ConflictException when code already exists', async () => {
      const dto = {
        code: 'EXISTING',
        type: 'PERCENTAGE' as const,
        value: 10,
        validUntil: '2026-12-31',
      };
      prisma.coupon.findUnique.mockResolvedValue({ id: '1', code: 'EXISTING' });

      await expect(service.create(dto)).rejects.toThrow(ConflictException);
    });
  });

  describe('remove', () => {
    it('should delete a coupon', async () => {
      prisma.coupon.findUnique.mockResolvedValue({ id: '1', code: 'TEST10' });
      prisma.order.count.mockResolvedValue(0);
      prisma.coupon.delete.mockResolvedValue({ id: '1', code: 'TEST10' });

      const result = await service.remove('1');

      expect(result).toBeDefined();
    });

    it('should throw ConflictException when coupon has orders', async () => {
      prisma.coupon.findUnique.mockResolvedValue({ id: '1', code: 'TEST10' });
      prisma.order.count.mockResolvedValue(5);

      await expect(service.remove('1')).rejects.toThrow(ConflictException);
    });
  });
});
