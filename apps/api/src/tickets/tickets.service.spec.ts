import { Test, TestingModule } from '@nestjs/testing';
import { TicketsService } from './tickets.service';
import { PrismaService } from '../prisma/prisma.service';
import { NotFoundException, ForbiddenException } from '@nestjs/common';

describe('TicketsService', () => {
  let service: TicketsService;
  let prisma: {
    ticketType: {
      findMany: jest.Mock;
      findUnique: jest.Mock;
      create: jest.Mock;
      update: jest.Mock;
      delete: jest.Mock;
    };
    event: {
      findUnique: jest.Mock;
    };
  };

  beforeEach(async () => {
    prisma = {
      ticketType: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
      event: {
        findUnique: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TicketsService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<TicketsService>(TicketsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findByEvent', () => {
    it('should return ticket types for an event', async () => {
      const tickets = [{ id: '1', name: 'VIP', price: 100 }];
      prisma.ticketType.findMany.mockResolvedValue(tickets);

      const result = await service.findByEvent('event-1');

      expect(result).toEqual(tickets);
    });
  });

  describe('findOne', () => {
    it('should return a ticket type', async () => {
      const ticket = { id: '1', name: 'VIP', event: { organizerId: 'org-1' } };
      prisma.ticketType.findUnique.mockResolvedValue(ticket);

      const result = await service.findOne('1');

      expect(result).toEqual(ticket);
    });

    it('should throw NotFoundException when ticket not found', async () => {
      prisma.ticketType.findUnique.mockResolvedValue(null);

      await expect(service.findOne('nonexistent')).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    it('should create a ticket type as owner', async () => {
      prisma.event.findUnique.mockResolvedValue({ id: 'event-1', organizerId: 'org-1' });
      prisma.ticketType.create.mockResolvedValue({ id: '1', name: 'VIP' });

      const result = await service.create(
        'event-1',
        { name: 'VIP', price: 100, quantity: 50, minPerOrder: 1, maxPerOrder: 4 },
        'org-1',
        'ORGANIZER',
      );

      expect(result).toBeDefined();
    });

    it('should throw NotFoundException when event not found', async () => {
      prisma.event.findUnique.mockResolvedValue(null);

      await expect(
        service.create(
          'nonexistent',
          { name: 'VIP', price: 100, quantity: 50, minPerOrder: 1, maxPerOrder: 4 },
          'org-1',
          'ORGANIZER',
        ),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException when not owner or admin', async () => {
      prisma.event.findUnique.mockResolvedValue({ id: 'event-1', organizerId: 'org-1' });

      await expect(
        service.create(
          'event-1',
          { name: 'VIP', price: 100, quantity: 50, minPerOrder: 1, maxPerOrder: 4 },
          'other-user',
          'ORGANIZER',
        ),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  describe('remove', () => {
    it('should delete a ticket type with no sales', async () => {
      prisma.ticketType.findUnique.mockResolvedValue({
        id: '1',
        sold: 0,
        event: { organizerId: 'org-1' },
      });
      prisma.ticketType.delete.mockResolvedValue({ id: '1' });

      const result = await service.remove('1', 'org-1', 'ORGANIZER');

      expect(result).toBeDefined();
    });

    it('should throw ForbiddenException when ticket has sales', async () => {
      prisma.ticketType.findUnique.mockResolvedValue({
        id: '1',
        sold: 5,
        event: { organizerId: 'org-1' },
      });

      await expect(service.remove('1', 'org-1', 'ORGANIZER')).rejects.toThrow(
        ForbiddenException,
      );
    });
  });
});
