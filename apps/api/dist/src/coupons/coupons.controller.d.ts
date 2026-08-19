import { CouponsService } from './coupons.service';
import { CreateCouponDto } from './dto/create-coupon.dto';
import { UpdateCouponDto } from './dto/update-coupon.dto';
export declare class CouponsController {
    private readonly couponsService;
    constructor(couponsService: CouponsService);
    findAll(): Promise<({
        event: {
            id: string;
            title: string;
        } | null;
        _count: {
            orders: number;
        };
    } & {
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        eventId: string | null;
        code: string;
        type: import("@prisma/client").$Enums.CouponType;
        value: import("@prisma/client/runtime/library").Decimal;
        maxUses: number | null;
        usedCount: number;
        minAmount: import("@prisma/client/runtime/library").Decimal | null;
        validFrom: Date;
        validUntil: Date;
        userId: string | null;
    })[]>;
    validate(code: string, eventId?: string): Promise<{
        id: string;
        code: string;
        type: import("@prisma/client").$Enums.CouponType;
        value: import("@prisma/client/runtime/library").Decimal;
        minAmount: import("@prisma/client/runtime/library").Decimal | null;
    }>;
    findOne(id: string): Promise<{
        event: {
            id: string;
            title: string;
        } | null;
        _count: {
            orders: number;
        };
    } & {
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        eventId: string | null;
        code: string;
        type: import("@prisma/client").$Enums.CouponType;
        value: import("@prisma/client/runtime/library").Decimal;
        maxUses: number | null;
        usedCount: number;
        minAmount: import("@prisma/client/runtime/library").Decimal | null;
        validFrom: Date;
        validUntil: Date;
        userId: string | null;
    }>;
    create(dto: CreateCouponDto): Promise<{
        event: {
            id: string;
            title: string;
        } | null;
    } & {
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        eventId: string | null;
        code: string;
        type: import("@prisma/client").$Enums.CouponType;
        value: import("@prisma/client/runtime/library").Decimal;
        maxUses: number | null;
        usedCount: number;
        minAmount: import("@prisma/client/runtime/library").Decimal | null;
        validFrom: Date;
        validUntil: Date;
        userId: string | null;
    }>;
    update(id: string, dto: UpdateCouponDto): Promise<{
        event: {
            id: string;
            title: string;
        } | null;
    } & {
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        eventId: string | null;
        code: string;
        type: import("@prisma/client").$Enums.CouponType;
        value: import("@prisma/client/runtime/library").Decimal;
        maxUses: number | null;
        usedCount: number;
        minAmount: import("@prisma/client/runtime/library").Decimal | null;
        validFrom: Date;
        validUntil: Date;
        userId: string | null;
    }>;
    remove(id: string): Promise<{
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        eventId: string | null;
        code: string;
        type: import("@prisma/client").$Enums.CouponType;
        value: import("@prisma/client/runtime/library").Decimal;
        maxUses: number | null;
        usedCount: number;
        minAmount: import("@prisma/client/runtime/library").Decimal | null;
        validFrom: Date;
        validUntil: Date;
        userId: string | null;
    }>;
}
