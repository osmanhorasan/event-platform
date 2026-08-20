import { Injectable, BadRequestException } from '@nestjs/common';
import { IyzicoService } from './iyzico.service';
import { StripeService } from './stripe.service';
import { ConfigService } from '@nestjs/config';
import type Stripe from 'stripe';

export type PaymentProvider = 'iyzico' | 'stripe';

export interface CreatePaymentInput {
  provider: PaymentProvider;
  orderId: string;
  amount: number;
  currency: string;
  buyer: {
    id: string;
    name: string;
    surname: string;
    email: string;
    phone?: string;
    identityNumber: string;
    address: string;
    city: string;
    country: string;
    zipCode: string;
    ip: string;
  };
  items: Array<{
    id: string;
    name: string;
    category: string;
    price: number;
    quantity: number;
    type: 'PHYSICAL' | 'VIRTUAL';
  }>;
  callbackUrl?: string;
  returnUrl?: string;
}

export interface PaymentResult {
  provider: PaymentProvider;
  paymentId: string;
  clientSecret?: string;
  checkoutUrl?: string;
  checkoutFormContent?: string;
  token?: string;
  sessionId?: string;
}

@Injectable()
export class PaymentService {
  constructor(
    private readonly iyzico: IyzicoService,
    private readonly stripe: StripeService,
    private readonly config: ConfigService,
  ) {}

  private getApiPublicUrl(): string {
    return (
      this.config.get<string>('API_PUBLIC_URL') ||
      `http://localhost:${this.config.get<number>('PORT') || 4000}`
    );
  }

  private getClientUrl(): string {
    return this.config.get<string>('CLIENT_URL') || this.config.getOrThrow<string>('APP_URL');
  }

  async createPayment(input: CreatePaymentInput): Promise<PaymentResult> {
    if (!input.buyer?.identityNumber?.trim()) {
      throw new BadRequestException('Buyer identityNumber is required');
    }
    if (!input.buyer.address?.trim() || !input.buyer.city?.trim()) {
      throw new BadRequestException('Buyer address and city are required');
    }

    const apiUrl = this.getApiPublicUrl();
    const clientUrl = this.getClientUrl();
    const callbackUrl =
      input.callbackUrl ||
      `${apiUrl}/api/v1/payments/callback/${input.provider}?orderId=${input.orderId}`;
    const returnUrl =
      input.returnUrl || `${clientUrl}/checkout/success?orderId=${input.orderId}`;

    if (input.provider === 'iyzico') {
      if (!this.iyzico.isConfigured()) {
        throw new BadRequestException('Iyzico is not configured');
      }

      const basketItems = input.items.map((item) => ({
        id: item.id,
        name: item.name,
        category1: item.category,
        category2: 'Event Ticket',
        itemType: item.type,
        price: item.price * item.quantity,
      }));

      const result = (await this.iyzico.createPayment({
        orderId: input.orderId,
        amount: input.amount,
        currency: input.currency,
        buyer: {
          id: input.buyer.id,
          name: input.buyer.name,
          surname: input.buyer.surname,
          email: input.buyer.email,
          phone: input.buyer.phone,
          identityNumber: input.buyer.identityNumber,
          registrationAddress: input.buyer.address,
          city: input.buyer.city,
          country: input.buyer.country,
          zipCode: input.buyer.zipCode,
          ip: input.buyer.ip,
        },
        billingAddress: {
          contactName: `${input.buyer.name} ${input.buyer.surname}`,
          city: input.buyer.city,
          country: input.buyer.country,
          address: input.buyer.address,
          zipCode: input.buyer.zipCode,
        },
        basketItems,
        callbackUrl,
      })) as { paymentId?: string; checkoutFormContent?: string; token?: string };

      return {
        provider: 'iyzico',
        paymentId: result.paymentId || result.token || '',
        checkoutFormContent: result.checkoutFormContent,
        token: result.token,
      };
    }

    if (input.provider === 'stripe') {
      if (!this.stripe.isConfigured()) {
        throw new BadRequestException('Stripe is not configured');
      }

      const lineItems = input.items.map((item) => ({
        name: item.name,
        amount: item.price,
        quantity: item.quantity,
        currency: input.currency,
      }));

      const session = await this.stripe.createCheckoutSession({
        orderId: input.orderId,
        amount: input.amount,
        currency: input.currency,
        customerEmail: input.buyer.email,
        customerName: `${input.buyer.name} ${input.buyer.surname}`,
        lineItems,
        successUrl: returnUrl,
        cancelUrl: `${clientUrl}/checkout/cancel?orderId=${input.orderId}`,
      });

      return {
        provider: 'stripe',
        paymentId: session.sessionId,
        sessionId: session.sessionId,
        checkoutUrl: session.url || undefined,
      };
    }

    throw new BadRequestException(`Unsupported payment provider: ${input.provider}`);
  }

  async handleCallback(provider: PaymentProvider, data: any) {
    if (provider === 'iyzico') {
      const token = data.token;
      return this.iyzico.retrievePayment(token);
    }

    if (provider === 'stripe') {
      const sessionId = data.session_id;
      const session = await this.stripe.stripeClient.checkout.sessions.retrieve(sessionId, {
        expand: ['payment_intent'],
      });
      return {
        paymentId: session.payment_intent as string,
        status: session.payment_status,
        amount: session.amount_total ? session.amount_total / 100 : 0,
        currency: session.currency?.toUpperCase() || 'TRY',
      };
    }

    throw new BadRequestException(`Unsupported provider: ${provider}`);
  }

  async refund(provider: PaymentProvider, paymentId: string, amount?: number, reason?: string) {
    if (provider === 'iyzico') {
      return this.iyzico.refundPayment(paymentId, amount || 0, reason || 'Müşteri talebi');
    }

    if (provider === 'stripe') {
      return this.stripe.refundPayment(paymentId, amount, reason as Stripe.RefundCreateParams.Reason);
    }

    throw new BadRequestException(`Unsupported provider: ${provider}`);
  }

  getAvailableProviders(): PaymentProvider[] {
    const providers: PaymentProvider[] = [];
    if (this.iyzico.isConfigured()) {
      providers.push('iyzico');
    }
    if (this.stripe.isConfigured()) {
      providers.push('stripe');
    }
    return providers;
  }
}
