import { Controller, Post, Get, Body, Query, Param, Req, Res, HttpCode, HttpStatus, UseGuards } from '@nestjs/common';
import type { Request, Response } from 'express';
import { PaymentService } from './payment.service';
import type { CreatePaymentInput } from './payment.service';
import { IyzicoService } from './iyzico.service';
import { StripeService } from './stripe.service';
import { OrdersService } from '../orders/orders.service';
import { AuthGuard } from '@nestjs/passport';

const JwtAuthGuard = AuthGuard('access-token');

interface AuthenticatedUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  isActive: boolean;
}
type AuthenticatedRequest = Request & { user: AuthenticatedUser };

@Controller('payments')
export class PaymentsController {
  constructor(
    private readonly paymentService: PaymentService,
    private readonly iyzico: IyzicoService,
    private readonly stripe: StripeService,
    private readonly ordersService: OrdersService,
  ) {}

  @Get('providers')
  getProviders() {
    return { providers: this.paymentService.getAvailableProviders() };
  }

  @Post('initiate')
  @UseGuards(JwtAuthGuard)
  async initiatePayment(@Body() input: CreatePaymentInput, @Req() req: Request) {
    const user = req.user as { id: string; firstName?: string; lastName?: string; email: string; isActive: boolean };
    if (!input.buyer) {
      input.buyer = {
        id: user.id,
        name: user.firstName || '',
        surname: user.lastName || '',
        email: user.email,
        phone: '',
        identityNumber: '11111111111',
        address: '',
        city: '',
        country: 'Turkey',
        zipCode: '',
        ip: req.ip || '127.0.0.1',
      };
    }
    return this.paymentService.createPayment(input);
  }

  @Get('callback/iyzico')
  @HttpCode(HttpStatus.OK)
  async iyzicoCallback(@Query() query: any, @Res() res: Response) {
    try {
      const result = await this.paymentService.handleCallback('iyzico', query) as { status: string; paymentId: string };
      const orderId = query.conversationId;

      if (result.status === 'SUCCESS') {
        await this.ordersService.confirmPayment(orderId, result.paymentId, 'iyzico');
        return res.redirect(`${process.env.APP_URL}/checkout/success?orderId=${orderId}&provider=iyzico`);
      } else {
        await this.ordersService.cancelPayment(orderId);
        return res.redirect(`${process.env.APP_URL}/checkout/cancel?orderId=${orderId}&provider=iyzico`);
      }
    } catch (error) {
      console.error('Iyzico callback error:', error);
      return res.redirect(`${process.env.APP_URL}/checkout/error?message=${encodeURIComponent(error.message)}`);
    }
  }

  @Post('webhook/stripe')
  @HttpCode(HttpStatus.OK)
  async stripeWebhook(@Req() req: Request, @Res() res: Response) {
    const signature = req.headers['stripe-signature'] as string;
    const payload = req.body;

    try {
      const event = this.stripe.constructWebhookEvent(payload, signature);

      switch (event.type) {
        case 'checkout.session.completed': {
          const session = event.data.object as any;
          const orderId = session.metadata?.orderId;
          const paymentIntentId = session.payment_intent as string;

          if (orderId) {
            await this.ordersService.confirmPayment(orderId, paymentIntentId, 'stripe');
          }
          break;
        }
        case 'payment_intent.payment_failed': {
          const paymentIntent = event.data.object as any;
          const orderId = paymentIntent.metadata?.orderId;
          if (orderId) {
            await this.ordersService.cancelPayment(orderId);
          }
          break;
        }
        case 'charge.refunded': {
          const charge = event.data.object as any;
          const paymentIntentId = charge.payment_intent as string;
          // Handle refund notification
          break;
        }
      }

      res.json({ received: true });
    } catch (error) {
      console.error('Stripe webhook error:', error);
      res.status(400).json({ error: error.message });
    }
  }

  @Post('webhook/iyzico')
  @HttpCode(HttpStatus.OK)
  async iyzicoWebhook(@Req() req: Request, @Res() res: Response) {
    // Iyzico callback notification (alternatif olarak callback URL kullanılır)
    console.log('Iyzico webhook received:', req.body);
    res.json({ status: 'success' });
  }

  @Post('refund')
  @UseGuards(JwtAuthGuard)
  async refund(
    @Body() body: { provider: 'iyzico' | 'stripe'; paymentId: string; amount?: number; reason?: string },
  ) {
    return this.paymentService.refund(body.provider, body.paymentId, body.amount, body.reason);
  }

  @Get('status/:provider/:paymentId')
  @UseGuards(JwtAuthGuard)
  async getPaymentStatus(@Param('provider') provider: 'iyzico' | 'stripe', @Param('paymentId') paymentId: string) {
    if (provider === 'iyzico') {
      return this.iyzico.retrievePayment(paymentId);
    }
    if (provider === 'stripe') {
      return this.stripe.retrievePaymentIntent(paymentId);
    }
    throw new Error('Invalid provider');
  }
}