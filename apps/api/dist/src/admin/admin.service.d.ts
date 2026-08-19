import { PrismaService } from '../prisma/prisma.service';
import { UserRole, EventStatus } from '@prisma/client';
export declare class AdminService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getDashboard(): Promise<{
        stats: {
            totalUsers: number;
            totalOrganizers: number;
            totalEvents: number;
            publishedEvents: number;
            totalOrders: number;
            totalRevenue: number | import("@prisma/client/runtime/library").Decimal;
            activePlugins: number;
        };
        recentOrders: ({
            user: {
                id: string;
                email: string;
                firstName: string | null;
                lastName: string | null;
            };
            event: {
                id: string;
                title: string;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            status: import("@prisma/client").$Enums.OrderStatus;
            eventId: string;
            userId: string;
            paymentMethod: string | null;
            notes: string | null;
            paymentId: string | null;
            orderNumber: string;
            totalAmount: import("@prisma/client/runtime/library").Decimal;
            currency: string;
            paidAt: Date | null;
            cancelledAt: Date | null;
            couponId: string | null;
        })[];
    }>;
    getUsers(options?: {
        page?: number;
        limit?: number;
        role?: UserRole;
        search?: string;
    }): Promise<{
        users: {
            id: string;
            email: string;
            firstName: string | null;
            lastName: string | null;
            role: import("@prisma/client").$Enums.UserRole;
            isActive: boolean;
            createdAt: Date;
            _count: {
                organizedEvents: number;
                orders: number;
            };
        }[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    updateUser(id: string, data: {
        role?: UserRole;
        isActive?: boolean;
    }): Promise<{
        id: string;
        email: string;
        firstName: string | null;
        lastName: string | null;
        role: import("@prisma/client").$Enums.UserRole;
        isActive: boolean;
    }>;
    getEvents(options?: {
        page?: number;
        limit?: number;
        status?: EventStatus;
        search?: string;
    }): Promise<{
        events: ({
            category: {
                id: string;
                name: string;
            };
            venue: {
                id: string;
                name: string;
            } | null;
            organizer: {
                id: string;
                email: string;
                firstName: string | null;
                lastName: string | null;
            };
            _count: {
                orders: number;
            };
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
        })[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    updateEventStatus(id: string, status: EventStatus): Promise<{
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
    getPlugins(): Promise<({
        settings: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            value: string;
            key: string;
            isSecret: boolean;
            pluginId: string;
        }[];
    } & {
        id: string;
        name: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        description: string | null;
        type: import("@prisma/client").$Enums.PluginType;
        version: string;
        config: import("@prisma/client/runtime/library").JsonValue | null;
    })[]>;
    togglePlugin(id: string): Promise<{
        id: string;
        name: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        description: string | null;
        type: import("@prisma/client").$Enums.PluginType;
        version: string;
        config: import("@prisma/client/runtime/library").JsonValue | null;
    }>;
    getReports(options?: {
        startDate?: string;
        endDate?: string;
    }): Promise<{
        totalOrders: number;
        totalRevenue: number | import("@prisma/client/runtime/library").Decimal;
        newUsers: number;
        byEvent: {
            event: {
                id: string;
                category: {
                    name: string;
                };
                title: string;
            } | undefined;
            orders: number;
            revenue: import("@prisma/client/runtime/library").Decimal | null;
        }[];
    }>;
}
