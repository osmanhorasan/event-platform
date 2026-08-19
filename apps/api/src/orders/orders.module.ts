import { Module } from '@nestjs/common';
import { OrdersController } from './orders.controller';
import { OrdersTicketController } from './orders-ticket.controller';
import { OrdersService } from './orders.service';
import { OrdersCleanupService } from './orders-cleanup.service';
import { InvoiceService } from './invoice.service';

@Module({
  controllers: [OrdersController, OrdersTicketController],
  providers: [OrdersService, OrdersCleanupService, InvoiceService],
  exports: [OrdersService],
})
export class OrdersModule {}
