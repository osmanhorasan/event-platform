import { Controller, Get, Param, UseGuards, Req, Res } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { OrdersService } from './orders.service';
import type { AuthenticatedRequest } from '../auth/types/authenticated-request';

@Controller('orders')
export class OrdersTicketController {
  constructor(private readonly ordersService: OrdersService) {}

  @Get(':id/ticket')
  @UseGuards(AuthGuard('access-token'))
  async getTicket(
    @Param('id') id: string,
    @Req() req: AuthenticatedRequest,
    @Res() res: any,
  ) {
    const order = await this.ordersService.findOne(id, req.user.id);

    const itemsHtml = order.items
      .map((item: any) => {
        const name = item.ticketType.name;
        const qty = item.quantity;
        const price = Number(item.unitPrice).toLocaleString('tr-TR');
        return `<div><span class="label">${name} x${qty}</span> - <span class="value">${price} TL</span></div>`;
      })
      .join('');

    const eventDate = order.event.date
      ? new Date(order.event.date).toLocaleDateString('tr-TR', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })
      : '';

    const ticketHtml = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Bilet - ${order.orderNumber}</title>
  <style>
    body { font-family: Arial, sans-serif; padding: 40px; }
    .ticket { border: 2px dashed #333; padding: 30px; max-width: 500px; margin: 0 auto; }
    .header { text-align: center; border-bottom: 1px solid #ccc; padding-bottom: 15px; margin-bottom: 15px; }
    .event-name { font-size: 20px; font-weight: bold; }
    .details { margin: 15px 0; }
    .details div { margin: 5px 0; }
    .label { color: #666; font-size: 12px; }
    .value { font-weight: bold; }
    .qr { text-align: center; margin-top: 20px; font-size: 10px; color: #999; }
  </style>
</head>
<body>
  <div class="ticket">
    <div class="header">
      <div class="event-name">${order.event.title}</div>
      <div>${eventDate}</div>
    </div>
    <div class="details">
      <div><span class="label">Siparis No: </span><span class="value">${order.orderNumber}</span></div>
      <div><span class="label">Durum: </span><span class="value">${order.status}</span></div>
      <div><span class="label">Toplam: </span><span class="value">${Number(order.totalAmount).toLocaleString('tr-TR')} TL</span></div>
    </div>
    <div class="details">
      ${itemsHtml}
    </div>
    <div class="qr">
      <div style="border:1px solid #ccc;padding:20px;display:inline-block;">
        QR: ${order.orderNumber}
      </div>
      <div>Bilet kodunu etkinlik girisinde gosterin</div>
    </div>
  </div>
</body>
</html>`;

    res.setHeader('Content-Type', 'text/html');
    res.send(ticketHtml);
  }
}
