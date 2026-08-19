import { OrderStatus } from '@prisma/client';
export declare class UpdateOrderStatusDto {
    status: OrderStatus;
    paymentId?: string;
    notes?: string;
}
