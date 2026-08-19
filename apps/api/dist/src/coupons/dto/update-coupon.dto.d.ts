import { CouponType } from '@prisma/client';
export declare class UpdateCouponDto {
    code?: string;
    type?: CouponType;
    value?: number;
    maxUses?: number;
    minAmount?: number;
    validUntil?: string;
    eventId?: string;
    isActive?: boolean;
}
