import { Injectable, BadRequestException, InternalServerErrorException, Logger } from '@nestjs/common';
import Stripe from 'stripe';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class StripeService {
  private readonly logger = new Logger(StripeService.name);
  private readonly client: Stripe | null = null;

  constructor(private readonly config: ConfigService) {
    const secret = this.config.get<string>('STRIPE_SECRET_KEY');
    if (secret) {
      this.client = new Stripe(secret, {
        apiVersion: '2024-12-18.acacia',
        typescript: true,
      });
    } else {
      this.logger.warn('Stripe secret key not configured — provider disabled');
    }
  }

  isConfigured(): boolean {
    return this.client !== null;
  }

  get stripeClient(): Stripe {
    if (!this.client) {
      throw new BadRequestException('Stripe is not configured');
    }
    return this.client;
  }

  async createPaymentIntent(data: {
    orderId: string;
    amount: number;
    currency: string;
    customerEmail: string;
    customerName: string;
    metadata?: Record<string, string>;
    automaticPaymentMethods?: boolean;
  }) {
    try {
      const paymentIntent = await this.stripeClient.paymentIntents.create({
        amount: Math.round(data.amount * 100),
        currency: data.currency.toLowerCase(),
        metadata: {
          orderId: data.orderId,
          customerName: data.customerName,
          ...data.metadata,
        },
        automatic_payment_methods: {
          enabled: data.automaticPaymentMethods ?? true,
          allow_redirects: 'always',
        },
        receipt_email: data.customerEmail,
      });

      return {
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id,
        status: paymentIntent.status,
      };
    } catch (error: any) {
      throw new InternalServerErrorException('Stripe payment intent failed: ' + error.message);
    }
  }

  async createCheckoutSession(data: {
    orderId: string;
    amount: number;
    currency: string;
    customerEmail: string;
    customerName: string;
    lineItems: Array<{
      name: string;
      amount: number;
      quantity: number;
      currency: string;
    }>;
    successUrl: string;
    cancelUrl: string;
    metadata?: Record<string, string>;
  }) {
    try {
      const session = await this.stripeClient.checkout.sessions.create({
        payment_method_types: ['card'],
        mode: 'payment',
        customer_email: data.customerEmail,
        line_items: data.lineItems.map((item) => ({
          price_data: {
            currency: item.currency.toLowerCase(),
            product_data: { name: item.name },
            unit_amount: Math.round(item.amount * 100),
          },
          quantity: item.quantity,
        })),
        success_url: data.successUrl,
        cancel_url: data.cancelUrl,
        metadata: {
          orderId: data.orderId,
          customerName: data.customerName,
          ...data.metadata,
        },
        payment_intent_data: {
          metadata: {
            orderId: data.orderId,
            ...data.metadata,
          },
        },
      });

      return {
        sessionId: session.id,
        url: session.url,
      };
    } catch (error: any) {
      throw new InternalServerErrorException('Stripe checkout session failed: ' + error.message);
    }
  }

  async retrievePaymentIntent(paymentIntentId: string) {
    try {
      const pi = await this.stripeClient.paymentIntents.retrieve(paymentIntentId, {
        expand: ['charges'],
      });
      const charges = (pi as any).charges;
      return {
        id: pi.id,
        status: pi.status,
        amount: pi.amount / 100,
        currency: pi.currency,
        metadata: pi.metadata,
        charges: charges?.data || [],
      };
    } catch (error: any) {
      throw new InternalServerErrorException('Stripe retrieve failed: ' + error.message);
    }
  }

  async refundPayment(paymentIntentId: string, amount?: number, reason?: string) {
    try {
      const refund = await this.stripeClient.refunds.create({
        payment_intent: paymentIntentId,
        amount: amount ? Math.round(amount * 100) : undefined,
        reason: (reason as Stripe.RefundCreateParams.Reason) || 'requested_by_customer',
      });

      return {
        refundId: refund.id,
        status: refund.status,
        amount: refund.amount / 100,
      };
    } catch (error: any) {
      throw new InternalServerErrorException('Stripe refund failed: ' + error.message);
    }
  }

  constructWebhookEvent(payload: string | Buffer, signature: string) {
    const webhookSecret = this.config.get<string>('STRIPE_WEBHOOK_SECRET');
    if (!webhookSecret) {
      throw new BadRequestException('STRIPE_WEBHOOK_SECRET is not configured');
    }
    try {
      return this.stripeClient.webhooks.constructEvent(payload, signature, webhookSecret);
    } catch (error: any) {
      throw new BadRequestException('Stripe webhook signature verification failed: ' + error.message);
    }
  }
}
