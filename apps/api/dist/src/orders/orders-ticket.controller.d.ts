import { OrdersService } from './orders.service';
import type { AuthenticatedRequest } from '../auth/types/authenticated-request';
export declare class OrdersTicketController {
    private readonly ordersService;
    constructor(ordersService: OrdersService);
    getTicket(id: string, req: AuthenticatedRequest, res: any): Promise<void>;
}
