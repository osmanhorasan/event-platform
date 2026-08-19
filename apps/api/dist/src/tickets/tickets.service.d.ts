import { PrismaService } from '../prisma/prisma.service';
import { CreateTicketTypeDto } from './dto/create-ticket-type.dto';
import { UpdateTicketTypeDto } from './dto/update-ticket-type.dto';
export declare class TicketsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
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
    create(eventId: string, dto: CreateTicketTypeDto, userId: string, userRole: string): Promise<{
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
    update(id: string, dto: UpdateTicketTypeDto, userId: string, userRole: string): Promise<{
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
    remove(id: string, userId: string, userRole: string): Promise<{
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
