import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { EventStatus } from '@prisma/client';
export declare class EventsService {
    private readonly prisma;
    private readonly redis;
    constructor(prisma: PrismaService, redis: RedisService);
    findAll(options?: {
        categoryId?: string;
        status?: EventStatus;
        featured?: boolean;
        search?: string;
        page?: number;
        limit?: number;
    }): Promise<any>;
    findOne(idOrSlug: string, statusFilter?: string): Promise<any>;
    create(dto: CreateEventDto, organizerId: string): Promise<{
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
    update(id: string, dto: UpdateEventDto, userId: string, userRole: string): Promise<{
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
    updateStatus(id: string, status: EventStatus, userId: string, userRole: string): Promise<{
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
    remove(id: string, userId: string, userRole: string): Promise<{
        message: string;
    }>;
    private invalidateEventCaches;
}
