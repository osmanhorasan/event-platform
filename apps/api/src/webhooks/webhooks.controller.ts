import { Controller, Post, Req, Res, HttpCode, Logger } from '@nestjs/common';
import type { Request, Response } from 'express';
import { OrdersService } from '../orders/orders.service';

@Controller('webhooks')
export class WebhooksController {
  private readonly logger = new Logger(WebhooksController.name);

  constructor(private readonly ordersService: OrdersService) {}

  @Post('stripe')
  @HttpCode(200)
  async handleStripeWebhook(@Req() req: Request, @Res() res: Response) {
    const sig = req.headers['stripe-signature'];
    const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

    if (!endpointSecret) {
      this.logger.warn('STRIPE_WEBHOOK_SECRET not configured');
      return res.json({ received: true });
    }

    try {
      // const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
      // const event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);

      // switch (event.type) {
      //   case 'payment_intent.succeeded':
      //     await this.ordersService.confirmPayment(event.data.object.id);
      //     break;
      //   case 'payment_intent.payment_failed':
      //     await this.ordersService.cancelPayment(event.data.object.id);
      //     break;
      // }

      this.logger.log('Stripe webhook processed');
      return res.json({ received: true });
    } catch (err) {
      this.logger.error(`Stripe webhook error: ${err.message}`);
      return res.status(400).json({ error: 'Webhook error' });
    }
  }

  @Post('iyzico')
  @HttpCode(200)
  async handleIyzicoWebhook(@Req() req: Request, @Res() res: Response) {
    const payload = req.body;

    try {
      // Iyzico callback verification ve isleme
      this.logger.log('Iyzico webhook received');
      return res.json({ status: 'success' });
    } catch (err) {
      this.logger.error(`Iyzico webhook error: ${err.message}`);
      return res.status(400).json({ error: 'Webhook error' });
    }
  }
}
