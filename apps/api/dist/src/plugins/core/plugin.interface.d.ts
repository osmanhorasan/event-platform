export declare enum PluginType {
    PAYMENT = "PAYMENT",
    SEATMAP = "SEATMAP",
    SMS = "SMS",
    EMAIL = "EMAIL",
    EVENT_TYPE = "EVENT_TYPE"
}
export interface PluginMetadata {
    id: string;
    name: string;
    slug: string;
    description: string;
    version: string;
    type: PluginType;
    author?: string;
    homepage?: string;
}
export interface PluginSettingDefinition {
    key: string;
    label: string;
    type: 'string' | 'number' | 'boolean' | 'select';
    required: boolean;
    defaultValue?: string | number | boolean;
    options?: Array<{
        label: string;
        value: string;
    }>;
    isSecret?: boolean;
    description?: string;
}
export interface PluginHooks {
    onOrderCreate?: (data: OrderCreateData) => Promise<OrderCreateResult>;
    onOrderConfirm?: (data: OrderConfirmData) => Promise<void>;
    onOrderCancel?: (data: OrderCancelData) => Promise<void>;
    onTicketPurchase?: (data: TicketPurchaseData) => Promise<void>;
    onEventCreate?: (data: EventCreateData) => Promise<void>;
    onEventUpdate?: (data: EventUpdateData) => Promise<void>;
}
export interface OrderCreateData {
    orderId: string;
    orderNumber: string;
    eventId: string;
    userId: string;
    totalAmount: number;
    items: Array<{
        ticketTypeId: string;
        ticketTypeName: string;
        quantity: number;
        unitPrice: number;
    }>;
}
export interface OrderCreateResult {
    success: boolean;
    paymentUrl?: string;
    paymentId?: string;
    error?: string;
}
export interface OrderConfirmData {
    orderId: string;
    paymentId: string;
}
export interface OrderCancelData {
    orderId: string;
    reason?: string;
}
export interface TicketPurchaseData {
    orderId: string;
    userId: string;
    eventId: string;
    tickets: Array<{
        ticketTypeName: string;
        quantity: number;
    }>;
}
export interface EventCreateData {
    eventId: string;
    title: string;
    organizerId: string;
}
export interface EventUpdateData {
    eventId: string;
    title: string;
    organizerId: string;
}
export interface PluginRoute {
    method: 'GET' | 'POST' | 'PUT' | 'DELETE';
    path: string;
    handler: (req: unknown, res: unknown) => Promise<unknown>;
    isPublic?: boolean;
}
export interface Plugin {
    metadata: PluginMetadata;
    settings?: PluginSettingDefinition[];
    hooks: PluginHooks;
    routes?: PluginRoute[];
    install: () => Promise<void>;
    uninstall: () => Promise<void>;
}
