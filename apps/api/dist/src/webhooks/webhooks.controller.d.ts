import type { Request, Response } from 'express';
import { OrdersService } from '../orders/orders.service';
export declare class WebhooksController {
    private readonly ordersService;
    private readonly logger;
    constructor(ordersService: OrdersService);
    handleStripeWebhook(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    handleIyzicoWebhook(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
}
