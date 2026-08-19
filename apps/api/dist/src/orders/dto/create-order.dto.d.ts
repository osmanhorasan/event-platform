export declare class CreateOrderItemDto {
    ticketTypeId: string;
    quantity: number;
}
export declare class CreateOrderDto {
    eventId: string;
    couponCode?: string;
    paymentMethod?: string;
    notes?: string;
    items: CreateOrderItemDto[];
}
