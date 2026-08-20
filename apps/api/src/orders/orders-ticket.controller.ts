import { Controller, Get, Param, UseGuards, Req, Res, HttpException, HttpStatus } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import type { Response } from 'express';
import * as QRCode from 'qrcode';
import * as puppeteer from 'puppeteer';
import { OrdersService } from './orders.service';
import type { AuthenticatedRequest } from '../auth/types/authenticated-request';

@Controller('orders')
export class OrdersTicketController {
  private readonly browserPromise = puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  constructor(private readonly ordersService: OrdersService) {}

  @Get(':id/ticket')
  @UseGuards(AuthGuard('access-token'))
  async getTicket(
    @Param('id') id: string,
    @Req() req: AuthenticatedRequest,
    @Res() res: Response,
  ) {
    const order = await this.ordersService.findOne(id, req.user.id);

    if (order.status !== 'CONFIRMED') {
      throw new HttpException('Only confirmed orders can generate tickets', HttpStatus.BAD_REQUEST);
    }

    const format = req.query.format as 'pdf' | 'html' | undefined;
    const ticketHtml = await this.generateTicketHtml(order);

    if (format === 'pdf') {
      const pdfBuffer = await this.generatePdf(ticketHtml);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="bilet-${order.orderNumber}.pdf"`);
      return res.send(pdfBuffer);
    }

    res.setHeader('Content-Type', 'text/html');
    return res.send(ticketHtml);
  }

  private async generateTicketHtml(order: any): Promise<string> {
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

    const qrData = JSON.stringify({
      orderId: order.id,
      orderNumber: order.orderNumber,
      eventId: order.event.id,
      eventTitle: order.event.title,
      userId: order.userId,
      ticketCount: order.items.reduce((sum: number, item: any) => sum + item.quantity, 0),
    });

    const qrCodeDataUrl = await QRCode.toDataURL(qrData, {
      width: 200,
      margin: 2,
      color: { dark: '#1a1a2e', light: '#ffffff' },
    });

    const badgeClass = order.status === 'CONFIRMED' ? 'badge-confirmed' : 'badge-pending';

    return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Bilet - ${order.orderNumber}</title>
  <style>
    body { font-family: Arial, sans-serif; padding: 40px; background: #f5f5f5; }
    .ticket { border: 2px dashed #333; padding: 30px; max-width: 500px; margin: 0 auto; background: white; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
    .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 15px; margin-bottom: 20px; }
    .event-name { font-size: 24px; font-weight: bold; color: #1a1a2e; margin-bottom: 5px; }
    .event-date { color: #666; font-size: 14px; }
    .details { margin: 20px 0; }
    .details div { margin: 8px 0; display: flex; justify-content: space-between; }
    .label { color: #666; font-size: 13px; font-weight: 500; }
    .value { font-weight: bold; color: #1a1a2e; }
    .items-table { width: 100%; border-collapse: collapse; margin: 15px 0; }
    .items-table th { text-align: left; padding: 8px; border-bottom: 1px solid #ddd; font-size: 12px; color: #666; }
    .items-table td { padding: 8px; border-bottom: 1px solid #eee; font-size: 13px; }
    .items-table tr:last-child td { border-bottom: none; }
    .total-row { font-weight: bold; font-size: 14px; border-top: 2px solid #333; }
    .qr-section { text-align: center; margin-top: 25px; padding-top: 20px; border-top: 1px dashed #ccc; }
    .qr-code { margin: 15px auto; }
    .qr-note { font-size: 11px; color: #999; margin-top: 8px; }
    .footer { text-align: center; margin-top: 20px; font-size: 11px; color: #999; }
    .badge { display: inline-block; padding: 2px 8px; border-radius: 4px; font-size: 11px; font-weight: bold; }
    .badge-confirmed { background: #d4edda; color: #155724; }
    .badge-pending { background: #fff3cd; color: #856404; }
    @media print {
      body { padding: 0; background: white; }
      .ticket { border: none; box-shadow: none; max-width: 100%; }
    }
  </style>
</head>
<body>
  <div class="ticket">
    <div class="header">
      <div class="event-name">${order.event.title}</div>
      <div class="event-date">${new Date(order.event.date).toLocaleDateString('tr-TR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })}</div>
      <span class="badge ${badgeClass}">${order.status}</span>
    </div>
    <div class="details">
      <div><span class="label">Sipariş No:</span><span class="value">${order.orderNumber}</span></div>
      <div><span class="label">Tarih:</span><span class="value">${new Date(order.createdAt).toLocaleDateString('tr-TR')}</span></div>
    </div>
    <table class="items-table" style="width: 100%; border-collapse: collapse; margin: 15px 0;">
      <thead>
        <tr>
          <th style="text-align: left; padding: 8px; border-bottom: 1px solid #ddd; font-size: 12px; color: #666;">Bilet Tipi</th>
          <th style="text-align: right; padding: 8px; border-bottom: 1px solid #ddd; font-size: 12px; color: #666;">Adet</th>
          <th style="text-align: right; padding: 8px; border-bottom: 1px solid #ddd; font-size: 12px; color: #666;">Birim Fiyat</th>
          <th style="text-align: right; padding: 8px; border-bottom: 1px solid #ddd; font-size: 12px; color: #666;">Toplam</th>
        </tr>
      </thead>
      <tbody>
        ${order.items
          .map((item: any) => {
            const total = Number(item.unitPrice) * item.quantity;
            return `
        <tr>
          <td style="padding: 8px; border-bottom: 1px solid #eee; font-size: 13px;">${item.ticketType.name}</td>
          <td style="text-align: right; padding: 8px; border-bottom: 1px solid #eee; font-size: 13px;">${item.quantity}</td>
          <td style="text-align: right; padding: 8px; border-bottom: 1px solid #eee; font-size: 13px;">${Number(item.unitPrice).toLocaleString('tr-TR')} TL</td>
          <td style="text-align: right; padding: 8px; border-bottom: 1px solid #eee; font-size: 13px;">${total.toLocaleString('tr-TR')} TL</td>
        </tr>`;
          })
          .join('')}
        <tr class="total-row" style="font-weight: bold; font-size: 14px; border-top: 2px solid #333;">
          <td colspan="3" style="text-align: right; padding: 8px;">GENEL TOPLAM</td>
          <td style="text-align: right; padding: 8px;">${Number(order.totalAmount).toLocaleString('tr-TR')} TL</td>
        </tr>
      </tbody>
    </table>
    <div class="qr-section" style="text-align: center; margin-top: 25px; padding-top: 20px; border-top: 1px dashed #ccc;">
      <div class="qr-code" style="margin: 15px auto;">
        <img src="${qrCodeDataUrl}" alt="QR Code" style="width: 180px; height: 180px;" />
      </div>
      <div class="qr-note" style="font-size: 11px; color: #999; margin-top: 8px;">Bilet kodunu etkinlik girişinde gösterin</div>
      <div class="qr-note" style="font-size: 11px; color: #999; margin-top: 4px;">Sipariş: ${order.orderNumber}</div>
    </div>
    <div class="footer" style="text-align: center; margin-top: 20px; font-size: 11px; color: #999;">
      Event Platform | Bu bilet kopyalanamaz ve transfer edilemez | ${order.orderNumber}
    </div>
  </div>
</body>
</html>`;
  }

  private async generatePdf(html: string): Promise<Buffer> {
    const browser = await this.browserPromise;
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'load' });
    const pdf = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '20mm', right: '20mm', bottom: '20mm', left: '20mm' },
    });
    await page.close();
    return Buffer.from(pdf);
  }
}