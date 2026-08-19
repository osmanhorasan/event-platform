import { EventsService } from './events.service';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import type { EventStatus } from '@prisma/client';
import type { AuthenticatedRequest } from '../auth/types/authenticated-request';
export declare class EventsController {
    private readonly eventsService;
    constructor(eventsService: EventsService);
    findAll(categoryId?: string, status?: EventStatus, featured?: string, search?: string, page?: string, limit?: string): Promise<any>;
    findOne(idOrSlug: string): Promise<any>;
    create(dto: CreateEventDto, req: AuthenticatedRequest): Promise<{
        category: {
            id: string;
            name: string;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            slug: string;
            icon: string | null;
        };
        venue: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            address: string | null;
            city: string | null;
            country: string | null;
            capacity: number | null;
            mapConfig: import("@prisma/client/runtime/library").JsonValue | null;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        slug: string;
        title: string;
        description: string | null;
        imageUrl: string | null;
        date: Date;
        dateEnd: Date | null;
        doorsOpen: Date | null;
        status: import("@prisma/client").$Enums.EventStatus;
        isFeatured: boolean;
        maxPerOrder: number;
        organizerId: string;
        categoryId: string;
        venueId: string | null;
    }>;
    update(id: string, dto: UpdateEventDto, req: AuthenticatedRequest): Promise<{
        category: {
            id: string;
            name: string;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            slug: string;
            icon: string | null;
        };
        venue: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            address: string | null;
            city: string | null;
            country: string | null;
            capacity: number | null;
            mapConfig: import("@prisma/client/runtime/library").JsonValue | null;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        slug: string;
        title: string;
        description: string | null;
        imageUrl: string | null;
        date: Date;
        dateEnd: Date | null;
        doorsOpen: Date | null;
        status: import("@prisma/client").$Enums.EventStatus;
        isFeatured: boolean;
        maxPerOrder: number;
        organizerId: string;
        categoryId: string;
        venueId: string | null;
    }>;
    updateStatus(id: string, status: EventStatus, req: AuthenticatedRequest): Promise<{
        category: {
            id: string;
            name: string;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            slug: string;
            icon: string | null;
        };
        venue: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            address: string | null;
            city: string | null;
            country: string | null;
            capacity: number | null;
            mapConfig: import("@prisma/client/runtime/library").JsonValue | null;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        slug: string;
        title: string;
        description: string | null;
        imageUrl: string | null;
        date: Date;
        dateEnd: Date | null;
        doorsOpen: Date | null;
        status: import("@prisma/client").$Enums.EventStatus;
        isFeatured: boolean;
        maxPerOrder: number;
        organizerId: string;
        categoryId: string;
        venueId: string | null;
    }>;
    remove(id: string, req: AuthenticatedRequest): Promise<{
        message: string;
    }>;
}
