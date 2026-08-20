import { Test, TestingModule } from '@nestjs/testing';
import { OrdersService } from './orders.service';
import { PrismaService } from '../prisma/prisma.service';
import { EmailService } from '../email/email.service';
import { ConfigService } from '@nestjs/config';
import { NotFoundException, BadRequestException } from '@nestjs/common';

describe('OrdersService', () => {
  let service: OrdersService;
  let prisma: {
    event: {
      findUnique: jest.Mock;
    };
    order: {
      findMany: jest.Mock;
      findUnique: jest.Mock;
      findFirst: jest.Mock;
      create: jest.Mock;
      update: jest.Mock;
      count: jest.Mock;
    };
    orderItem: {
      aggregate: jest.Mock;
    };
    ticketType: {
      findUnique: jest.Mock;
      update: jest.Mock;
    };
    coupon: {
      findUnique: jest.Mock;
      update: jest.Mock;
    };
    $transaction: jest.Mock;
  };

  beforeEach(async () => {
    prisma = {
      event: {
        findUnique: jest.fn(),
      },
      order: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        findFirst: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        count: jest.fn(),
      },
      orderItem: {
        aggregate: jest.fn().mockResolvedValue({ _sum: { quantity: 0 } }),
      },
      ticketType: {
        findUnique: jest.fn(),
        update: jest.fn(),
      },
      coupon: {
        findUnique: jest.fn(),
        update: jest.fn(),
      },
      $transaction: jest.fn(async (fnOrArray: Function | Function[]) => {
        if (Array.isArray(fnOrArray)) {
          return Promise.all(fnOrArray.map((fn) => fn()));
        }
        return fnOrArray();
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrdersService,
        { provide: PrismaService, useValue: prisma },
        {
          provide: EmailService,
          useValue: { sendOrderConfirmation: jest.fn().mockResolvedValue(undefined) },
        },
        {
          provide: ConfigService,
          useValue: {
            get: (key: string) => {
              if (key === 'PLATFORM_FEE_PERCENT') return 4;
              if (key === 'PLATFORM_FEE_FIXED') return 2;
              return undefined;
            },
          },
        },
      ],
    }).compile();

    service = module.get<OrdersService>(OrdersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create an order', async () => {
      prisma.event.findUnique.mockResolvedValue({
        id: 'event-1',
        status: 'PUBLISHED',
        organizationId: null,
        ticketTypes: [
          {
            id: 'tt-1',
            name: 'VIP',
            price: 100,
            quantity: 100,
            sold: 0,
            minPerOrder: 1,
            maxPerOrder: 4,
            isActive: true,
          },
        ],
      });

      const mockOrder = {
        id: 'order-1',
        orderNumber: 'ORD-TEST-123',
        totalAmount: 200,
        items: [{ ticketTypeId: 'tt-1', quantity: 2, unitPrice: 100, totalPrice: 200 }],
      };

      prisma.$transaction.mockImplementation(async (fn: Function) => {
        const tx = {
          order: { create: jest.fn().mockResolvedValue(mockOrder) },
          ticketType: { update: jest.fn() },
        };
        return fn(tx);
      });

      const result = await service.create(
        {
          eventId: 'event-1',
          items: [{ ticketTypeId: 'tt-1', quantity: 2 }],
          kvkkConsent: true,
          distanceSalesConsent: true,
        },
        'user-1',
      );

      expect(result).toBeDefined();
    });

    it('should throw NotFoundException when event not found', async () => {
      prisma.event.findUnique.mockResolvedValue(null);

      await expect(
        service.create(
          {
            eventId: 'nonexistent',
            items: [{ ticketTypeId: 'tt-1', quantity: 1 }],
            kvkkConsent: true,
            distanceSalesConsent: true,
          },
          'user-1',
        ),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException when event not published', async () => {
      prisma.event.findUnique.mockResolvedValue({
        id: 'event-1',
        status: 'DRAFT',
        ticketTypes: [],
      });

      await expect(
        service.create(
          {
            eventId: 'event-1',
            items: [{ ticketTypeId: 'tt-1', quantity: 1 }],
            kvkkConsent: true,
            distanceSalesConsent: true,
          },
          'user-1',
        ),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException when not enough tickets', async () => {
      prisma.event.findUnique.mockResolvedValue({
        id: 'event-1',
        status: 'PUBLISHED',
        ticketTypes: [
          {
            id: 'tt-1',
            name: 'VIP',
            price: 100,
            quantity: 10,
            sold: 9,
            minPerOrder: 1,
            maxPerOrder: 4,
            isActive: true,
          },
        ],
      });

      await expect(
        service.create(
          {
            eventId: 'event-1',
            items: [{ ticketTypeId: 'tt-1', quantity: 5 }],
            kvkkConsent: true,
            distanceSalesConsent: true,
          },
          'user-1',
        ),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('findOne', () => {
    it('should return an order', async () => {
      const order = { id: 'order-1', userId: 'user-1' };
      prisma.order.findFirst.mockResolvedValue(order);

      const result = await service.findOne('order-1', 'user-1');

      expect(result).toEqual(order);
    });

    it('should throw NotFoundException when order not found', async () => {
      prisma.order.findFirst.mockResolvedValue(null);

      await expect(service.findOne('nonexistent', 'user-1')).rejects.toThrow(NotFoundException);
    });
  });

  describe('updateStatus', () => {
    it('should confirm a pending order', async () => {
      prisma.order.findUnique.mockResolvedValue({
        id: 'order-1',
        status: 'PENDING',
        orderNumber: 'ORD-1',
        totalAmount: 100,
        items: [],
        user: { email: 'a@b.com' },
        event: { title: 'Event' },
      });
      prisma.$transaction.mockImplementation(async (fn: Function) => {
        const tx = {
          order: {
            update: jest.fn().mockResolvedValue({
              id: 'order-1',
              status: 'CONFIRMED',
              items: [],
              event: { title: 'Event' },
            }),
          },
          ticketType: { update: jest.fn() },
        };
        return fn(tx);
      });

      const result = await service.updateStatus('order-1', { status: 'CONFIRMED' });

      expect(result).toBeDefined();
    });

    it('should throw NotFoundException when order not found', async () => {
      prisma.order.findUnique.mockResolvedValue(null);

      await expect(
        service.updateStatus('nonexistent', { status: 'CONFIRMED' }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException for invalid status transition', async () => {
      prisma.order.findUnique.mockResolvedValue({ id: 'order-1', status: 'CANCELLED' });

      await expect(
        service.updateStatus('order-1', { status: 'CONFIRMED' }),
      ).rejects.toThrow(BadRequestException);
    });
  });
});
