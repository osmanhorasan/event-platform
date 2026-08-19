import { PrismaService } from '../prisma/prisma.service';
import { EmailService } from '../email/email.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
export declare class OrdersService {
    private readonly prisma;
    private readonly email;
    constructor(prisma: PrismaService, email: EmailService);
    private generateOrderNumber;
    create(dto: CreateOrderDto, userId: string): Promise<{
        event: {
            id: string;
            title: string;
        };
        items: ({
            ticketType: {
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
    }>;
    findAll(userId: string, options?: {
        page?: number;
        limit?: number;
    }): Promise<{
        orders: ({
            event: {
                id: string;
                title: string;
                imageUrl: string | null;
                date: Date;
            };
            items: ({
                ticketType: {
                    id: string;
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
    findOne(id: string, userId: string): Promise<{
        event: {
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
        };
        coupon: {
            code: string;
            type: import("@prisma/client").$Enums.CouponType;
            value: import("@prisma/client/runtime/library").Decimal;
        } | null;
        items: ({
            ticketType: {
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
    }>;
    updateStatus(id: string, dto: UpdateOrderStatusDto): Promise<{
        items: ({
            ticketType: {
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
    }>;
    findByEvent(eventId: string, options?: {
        page?: number;
        limit?: number;
    }): Promise<{
        orders: ({
            user: {
                id: string;
                email: string;
                firstName: string | null;
                lastName: string | null;
            };
            items: ({
                ticketType: {
                    id: string;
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
}
