"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrdersTicketController = void 0;
const common_1 = require("@nestjs/common");
const passport_1 = require("@nestjs/passport");
const orders_service_1 = require("./orders.service");
let OrdersTicketController = class OrdersTicketController {
    ordersService;
    constructor(ordersService) {
        this.ordersService = ordersService;
    }
    async getTicket(id, req, res) {
        const order = await this.ordersService.findOne(id, req.user.id);
        const itemsHtml = order.items
            .map((item) => {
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
};
exports.OrdersTicketController = OrdersTicketController;
__decorate([
    (0, common_1.Get)(':id/ticket'),
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)('access-token')),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], OrdersTicketController.prototype, "getTicket", null);
exports.OrdersTicketController = OrdersTicketController = __decorate([
    (0, common_1.Controller)('orders'),
    __metadata("design:paramtypes", [orders_service_1.OrdersService])
], OrdersTicketController);
//# sourceMappingURL=orders-ticket.controller.js.map