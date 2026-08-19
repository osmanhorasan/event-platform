import { TicketsService } from './tickets.service';
import { CreateTicketTypeDto } from './dto/create-ticket-type.dto';
import { UpdateTicketTypeDto } from './dto/update-ticket-type.dto';
import type { AuthenticatedRequest } from '../auth/types/authenticated-request';
export declare class TicketsController {
    private readonly ticketsService;
    constructor(ticketsService: TicketsService);
    findByEvent(eventId: string): Promise<{
        id: string;
        name: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        description: string | null;
        maxPerOrder: number;
        price: import("@prisma/client/runtime/library").Decimal;
        quantity: number;
        sold: number;
        minPerOrder: number;
        eventId: string;
    }[]>;
    findOne(id: string): Promise<{
        event: {
            id: string;
            title: string;
            organizerId: string;
        };
    } & {
        id: string;
        name: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        description: string | null;
        maxPerOrder: number;
        price: import("@prisma/client/runtime/library").Decimal;
        quantity: number;
        sold: number;
        minPerOrder: number;
        eventId: string;
    }>;
    create(eventId: string, dto: CreateTicketTypeDto, req: AuthenticatedRequest): Promise<{
        id: string;
        name: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        description: string | null;
        maxPerOrder: number;
        price: import("@prisma/client/runtime/library").Decimal;
        quantity: number;
        sold: number;
        minPerOrder: number;
        eventId: string;
    }>;
    update(id: string, dto: UpdateTicketTypeDto, req: AuthenticatedRequest): Promise<{
        id: string;
        name: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        description: string | null;
        maxPerOrder: number;
        price: import("@prisma/client/runtime/library").Decimal;
        quantity: number;
        sold: number;
        minPerOrder: number;
        eventId: string;
    }>;
    remove(id: string, req: AuthenticatedRequest): Promise<{
        id: string;
        name: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        description: string | null;
        maxPerOrder: number;
        price: import("@prisma/client/runtime/library").Decimal;
        quantity: number;
        sold: number;
        minPerOrder: number;
        eventId: string;
    }>;
}
