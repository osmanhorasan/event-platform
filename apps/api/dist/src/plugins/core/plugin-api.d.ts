import { PluginManager } from './plugin-manager';
import { OrderCreateData, OrderConfirmData, TicketPurchaseData } from './plugin.interface';
export declare class PluginApi {
    private readonly pluginManager;
    private readonly logger;
    constructor(pluginManager: PluginManager);
    processOrderCreate(data: OrderCreateData): Promise<import("./plugin.interface").OrderCreateResult>;
    processOrderConfirm(data: OrderConfirmData): Promise<void>;
    processOrderCancel(data: {
        orderId: string;
        reason?: string;
    }): Promise<void>;
    processTicketPurchase(data: TicketPurchaseData): Promise<void>;
    processEventCreate(data: {
        eventId: string;
        title: string;
        organizerId: string;
    }): Promise<void>;
    getAvailablePaymentPlugins(): string[];
    getAvailableSmsPlugins(): string[];
    getAvailableEmailPlugins(): string[];
}
