import { OrganizerService } from './organizer.service';
import type { AuthenticatedRequest } from '../auth/types/authenticated-request';
export declare class OrganizerController {
    private readonly organizerService;
    constructor(organizerService: OrganizerService);
    getDashboard(req: AuthenticatedRequest): Promise<{
        stats: {
            totalEvents: number;
            publishedEvents: number;
            totalOrders: number;
            totalRevenue: number | import("@prisma/client/runtime/library").Decimal;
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
            items: ({
                ticketType: {
                    name: string;
                };
            } & {
                id: string;
                createdAt: Date;
                quantity: number;
                ticketTypeId: string;
                unitPrice: import("@prisma/client/runtime/library").Decimal;
                totalPrice: import("@prisma/client/runtime/library").Decimal;
                orderId: string;
            })[];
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
        upcomingEvents: ({
            category: {
                name: string;
            };
            venue: {
                name: string;
            } | null;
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
    }>;
    getEvents(req: AuthenticatedRequest, page?: string, limit?: string, status?: string): Promise<{
        events: ({
            category: {
                id: string;
                name: string;
            };
            venue: {
                id: string;
                name: string;
            } | null;
            ticketTypes: {
                id: string;
                name: string;
                price: import("@prisma/client/runtime/library").Decimal;
                quantity: number;
                sold: number;
            }[];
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
    getEventDetail(eventId: string, req: AuthenticatedRequest): Promise<{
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
        ticketTypes: {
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
        }[];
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
    }>;
    getEventOrders(eventId: string, req: AuthenticatedRequest, page?: string, limit?: string, status?: string): Promise<{
        orders: ({
            user: {
                id: string;
                email: string;
                firstName: string | null;
                lastName: string | null;
            };
            items: ({
                ticketType: {
                    name: string;
                };
            } & {
                id: string;
                createdAt: Date;
                quantity: number;
                ticketTypeId: string;
                unitPrice: import("@prisma/client/runtime/library").Decimal;
                totalPrice: import("@prisma/client/runtime/library").Decimal;
                orderId: string;
            })[];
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
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    getReports(req: AuthenticatedRequest, startDate?: string, endDate?: string): Promise<{
        totalOrders: number;
        totalRevenue: number | import("@prisma/client/runtime/library").Decimal;
        byEvent: {
            event: {
                id: string;
                title: string;
                date: Date;
            } | undefined;
            orders: number;
            revenue: import("@prisma/client/runtime/library").Decimal | null;
        }[];
        byDate: {
            date: Date | null;
            orders: number;
            revenue: import("@prisma/client/runtime/library").Decimal | null;
        }[];
    }>;
}
