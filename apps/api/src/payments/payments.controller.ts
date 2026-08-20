import {
  Controller,
  Post,
  Get,
  Body,
  Query,
  Param,
  Req,
  Res,
  HttpCode,
  HttpStatus,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import type { RawBodyRequest } from '@nestjs/common';
import type { Request, Response } from 'express';
import type Stripe from 'stripe';
import { PaymentService } from './payment.service';
import type { CreatePaymentInput, PaymentProvider } from './payment.service';
import { IyzicoService } from './iyzico.service';
import { StripeService } from './stripe.service';
import { OrdersService } from '../orders/orders.service';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { ConfigService } from '@nestjs/config';

const JwtAuthGuard = AuthGuard('access-token');

@Controller('payments')
export class PaymentsController {
  constructor(
    private readonly paymentService: PaymentService,
    private readonly iyzico: IyzicoService,
    private readonly stripe: StripeService,
    private readonly ordersService: OrdersService,
    private readonly config: ConfigService,
  ) {}

  private getClientUrl(): string {
    return this.config.get<string>('CLIENT_URL') || this.config.getOrThrow<string>('APP_URL');
  }

  @Get('providers')
  getProviders() {
    return {
      providers: this.paymentService.getAvailableProviders(),
      platformFee: {
        percent: this.config.get<number>('PLATFORM_FEE_PERCENT') ?? 4,
        fixed: this.config.get<number>('PLATFORM_FEE_FIXED') ?? 2,
      },
    };
  }

  @Post('initiate')
  @UseGuards(JwtAuthGuard)
  async initiatePayment(@Body() body: Partial<CreatePaymentInput>, @Req() req: Request) {
    const user = req.user as {
      id: string;
      firstName?: string;
      lastName?: string;
      email: string;
    };

    if (!body.orderId || !body.provider) {
      throw new BadRequestException('orderId and provider are required');
    }

    const order = await this.ordersService.findOne(body.orderId, user.id);
    if (order.status !== 'PENDING') {
      throw new BadRequestException('Order is not awaiting payment');
    }

    const buyer = body.buyer;
    if (!buyer?.identityNumber?.trim()) {
      throw new BadRequestException('buyer.identityNumber is required');
    }
    if (!buyer.address?.trim() || !buyer.city?.trim()) {
      throw new BadRequestException('buyer.address and buyer.city are required');
    }

    const input: CreatePaymentInput = {
      provider: body.provider,
      orderId: order.id,
      amount: Number(order.totalAmount),
      currency: body.currency || 'TRY',
      buyer: {
        id: user.id,
        name: buyer.name || user.firstName || 'Musteri',
        surname: buyer.surname || user.lastName || 'Hesap',
        email: user.email,
        phone: buyer.phone,
        identityNumber: buyer.identityNumber.trim(),
        address: buyer.address.trim(),
        city: buyer.city.trim(),
        country: buyer.country || 'Turkey',
        zipCode: buyer.zipCode || '34000',
        ip: req.ip || '127.0.0.1',
      },
      items:
        body.items ||
        order.items.map((item) => ({
          id: item.ticketTypeId,
          name: item.ticketType.name,
          category: 'Ticket',
          price: Number(item.unitPrice),
          quantity: item.quantity,
          type: 'VIRTUAL' as const,
        })),
      returnUrl: body.returnUrl,
    };

    return this.paymentService.createPayment(input);
  }

  @Get('callback/iyzico')
  @HttpCode(HttpStatus.OK)
  async iyzicoCallback(
    @Query() query: Record<string, string>,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const clientUrl = this.getClientUrl();
    try {
      const orderId = query.orderId || query.conversationId;
      if (!orderId) {
        throw new BadRequestException('Missing orderId');
      }

      const signature =
        (req.headers['x-iyz-signature'] as string) ||
        (req.headers['x-iyzi-signature'] as string) ||
        query.signature;

      if (signature) {
        const payload = JSON.stringify(query);
        if (!this.iyzico.verifyCallbackSignature(payload, signature)) {
          throw new BadRequestException('Invalid Iyzico callback signature');
        }
      }

      const result = (await this.paymentService.handleCallback('iyzico', query)) as {
        status: string;
        paymentId: string;
        conversationId?: string;
      };

      const confirmedOrderId = result.conversationId || orderId;
      const ok = result.status === 'SUCCESS' || result.status === 'success';

      if (ok) {
        await this.ordersService.confirmPayment(confirmedOrderId, result.paymentId, 'iyzico');
        return res.redirect(`${clientUrl}/checkout/success?orderId=${confirmedOrderId}&provider=iyzico`);
      }

      await this.ordersService.cancelPayment(confirmedOrderId);
      return res.redirect(`${clientUrl}/checkout/cancel?orderId=${confirmedOrderId}&provider=iyzico`);
    } catch (error: any) {
      return res.redirect(
        `${clientUrl}/checkout/cancel?message=${encodeURIComponent(error.message || 'Payment error')}`,
      );
    }
  }

  @Post('webhook/stripe')
  @HttpCode(HttpStatus.OK)
  async stripeWebhook(@Req() req: RawBodyRequest<Request>, @Res() res: Response) {
    const signature = req.headers['stripe-signature'] as string;
    const payload = req.rawBody ?? req.body;

    try {
      const event = this.stripe.constructWebhookEvent(payload, signature);

      switch (event.type) {
        case 'checkout.session.completed': {
          const session = event.data.object as Stripe.Checkout.Session;
          const orderId = session.metadata?.orderId;
          const paymentIntentId =
            typeof session.payment_intent === 'string'
              ? session.payment_intent
              : session.payment_intent?.id || session.id;

          if (orderId) {
            await this.ordersService.confirmPayment(orderId, paymentIntentId, 'stripe');
          }
          break;
        }
        case 'payment_intent.payment_failed': {
          const paymentIntent = event.data.object as Stripe.PaymentIntent;
          const orderId = paymentIntent.metadata?.orderId;
          if (orderId) {
            await this.ordersService.cancelPayment(orderId);
          }
          break;
        }
        default:
          break;
      }

      res.json({ received: true });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  @Post('webhook/iyzico')
  @HttpCode(HttpStatus.OK)
  async iyzicoWebhook(@Req() req: Request, @Res() res: Response) {
    const body = req.body as Record<string, string>;
    const orderId = body.orderId || body.conversationId;
    const signature =
      (req.headers['x-iyz-signature'] as string) ||
      (req.headers['x-iyzi-signature'] as string);

    if (signature) {
      const payload = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
      if (!this.iyzico.verifyCallbackSignature(payload, signature)) {
        throw new BadRequestException('Invalid Iyzico webhook signature');
      }
    }

    if (orderId && body.token) {
      const result = (await this.paymentService.handleCallback('iyzico', body)) as {
        status: string;
        paymentId: string;
      };
      const ok = result.status === 'SUCCESS' || result.status === 'success';
      if (ok) {
        await this.ordersService.confirmPayment(orderId, result.paymentId, 'iyzico');
      }
    }

    res.json({ status: 'success' });
  }

  @Post('refund')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async refund(
    @Body() body: { provider: PaymentProvider; paymentId: string; amount?: number; reason?: string },
  ) {
    return this.paymentService.refund(body.provider, body.paymentId, body.amount, body.reason);
  }

  @Get('status/:provider/:paymentId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'ORGANIZER')
  async getPaymentStatus(
    @Param('provider') provider: PaymentProvider,
    @Param('paymentId') paymentId: string,
  ) {
    if (provider === 'iyzico') {
      return this.iyzico.retrievePayment(paymentId);
    }
    if (provider === 'stripe') {
      return this.stripe.retrievePaymentIntent(paymentId);
    }
    throw new BadRequestException('Invalid provider');
  }
}
