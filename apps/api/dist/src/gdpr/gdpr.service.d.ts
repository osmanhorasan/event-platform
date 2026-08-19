import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
export declare class GdprService {
    private readonly prisma;
    private readonly redis;
    constructor(prisma: PrismaService, redis: RedisService);
    exportUserData(userId: string): Promise<{
        exportDate: string;
        userData: {
            orders: {
                items: {
                    ticketType: {
                        name: string;
                    };
                    unitPrice: number;
                    totalPrice: number;
                    id: string;
                    createdAt: Date;
                    quantity: number;
                    ticketTypeId: string;
                    orderId: string;
                }[];
                totalAmount: number;
                event: {
                    title: string;
                    date: Date;
                };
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
                currency: string;
                paidAt: Date | null;
                cancelledAt: Date | null;
                couponId: string | null;
            }[];
            sessions: {
                id: string;
                createdAt: Date;
                deletedAt: Date | null;
                userId: string;
                refreshTokenHash: string;
                ipAddress: string | null;
                userAgent: string | null;
                deviceName: string | null;
                expiresAt: Date;
                revokedAt: Date | null;
                lastUsedAt: Date | null;
            }[];
            id: string;
            email: string;
            name: string | null;
            firstName: string | null;
            lastName: string | null;
            phone: string | null;
            role: import("@prisma/client").$Enums.UserRole;
            isActive: boolean;
            emailVerifiedAt: Date | null;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
        };
    }>;
    deleteAccount(userId: string): Promise<{
        message: string;
    }>;
}
