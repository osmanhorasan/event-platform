import { OrdersService } from './orders.service';
import { InvoiceService } from './invoice.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import type { AuthenticatedRequest } from '../auth/types/authenticated-request';
export declare class OrdersController {
    private readonly ordersService;
    private readonly invoiceService;
    constructor(ordersService: OrdersService, invoiceService: InvoiceService);
    create(dto: CreateOrderDto, req: AuthenticatedRequest): Promise<{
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
    findAll(req: AuthenticatedRequest, page?: string, limit?: string): Promise<{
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
    findOne(id: string, req: AuthenticatedRequest): Promise<{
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
    findByEvent(eventId: string, page?: string, limit?: string): Promise<{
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
    getInvoice(id: string, req: AuthenticatedRequest): Promise<{
        invoiceNumber: string;
        invoiceDate: string;
        dueDate: string;
        seller: {
            name: string;
            address: string;
            email: string;
        };
        buyer: {
            name: string;
            email: string;
        };
        event: {
            title: string;
            date: Date;
        };
        lines: {
            description: string;
            quantity: number;
            unitPrice: number;
            totalPrice: number;
        }[];
        subtotal: number;
        taxRate: number;
        tax: number;
        total: number;
        currency: string;
        paymentMethod: string;
        paymentDate: string | undefined;
        orderNumber: string;
    }>;
}
