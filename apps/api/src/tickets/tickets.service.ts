import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTicketTypeDto } from './dto/create-ticket-type.dto';
import { UpdateTicketTypeDto } from './dto/update-ticket-type.dto';

@Injectable()
export class TicketsService {
  constructor(private readonly prisma: PrismaService) {}

  async findByEvent(eventId: string) {
    return this.prisma.ticketType.findMany({
      where: { eventId },
      orderBy: { price: 'asc' },
    });
  }

  async findOne(id: string) {
    const ticket = await this.prisma.ticketType.findUnique({
      where: { id },
      include: { event: { select: { id: true, title: true, organizerId: true } } },
    });

    if (!ticket) {
      throw new NotFoundException('Ticket type not found');
    }

    return ticket;
  }

  async create(eventId: string, dto: CreateTicketTypeDto, userId: string, userRole: string) {
    const event = await this.prisma.event.findUnique({ where: { id: eventId } });

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    if (event.organizerId !== userId && userRole !== 'ADMIN') {
      throw new ForbiddenException('You can only add tickets to your own events');
    }

    return this.prisma.ticketType.create({
      data: { ...dto, eventId },
    });
  }

  async update(id: string, dto: UpdateTicketTypeDto, userId: string, userRole: string) {
    const ticket = await this.findOne(id);

    if (ticket.event.organizerId !== userId && userRole !== 'ADMIN') {
      throw new ForbiddenException('You can only update your own ticket types');
    }

    return this.prisma.ticketType.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: string, userId: string, userRole: string) {
    const ticket = await this.findOne(id);

    if (ticket.event.organizerId !== userId && userRole !== 'ADMIN') {
      throw new ForbiddenException('You can only delete your own ticket types');
    }

    if (ticket.sold > 0) {
      throw new ForbiddenException('Cannot delete ticket type with sold tickets');
    }

    return this.prisma.ticketType.delete({ where: { id } });
  }
}
