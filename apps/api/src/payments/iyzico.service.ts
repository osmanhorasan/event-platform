import { Injectable, BadRequestException, InternalServerErrorException, Logger } from '@nestjs/common';
import * as Iyzipay from 'iyzipay';
import { ConfigService } from '@nestjs/config';
import { createHmac, timingSafeEqual } from 'node:crypto';

@Injectable()
export class IyzicoService {
  private readonly logger = new Logger(IyzicoService.name);
  private readonly client: Iyzipay | null = null;
  private readonly secretKey: string | null = null;

  constructor(private readonly config: ConfigService) {
    const apiKey = this.config.get<string>('IYZICO_API_KEY');
    const secretKey = this.config.get<string>('IYZICO_SECRET_KEY');
    if (apiKey && secretKey) {
      this.secretKey = secretKey;
      this.client = new Iyzipay({
        apiKey,
        secretKey,
        uri: this.config.get<string>('IYZICO_BASE_URL') || 'https://sandbox-api.iyzipay.com',
      });
    } else {
      this.logger.warn('Iyzico credentials not configured — provider disabled');
    }
  }

  isConfigured(): boolean {
    return this.client !== null;
  }

  private assertClient(): Iyzipay {
    if (!this.client) {
      throw new BadRequestException('Iyzico is not configured');
    }
    return this.client;
  }

  async createPayment(data: {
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
      registrationAddress: string;
      city: string;
      country: string;
      zipCode: string;
      ip: string;
    };
    billingAddress: {
      contactName: string;
      city: string;
      country: string;
      address: string;
      zipCode: string;
    };
    shippingAddress?: {
      contactName: string;
      city: string;
      country: string;
      address: string;
      zipCode: string;
    };
    basketItems: Array<{
      id: string;
      name: string;
      category1: string;
      category2?: string;
      itemType: 'PHYSICAL' | 'VIRTUAL';
      price: number;
    }>;
    callbackUrl: string;
    locale?: string;
    conversationId?: string;
  }) {
    const client = this.assertClient();
    const request = {
      locale: data.locale || 'tr',
      conversationId: data.conversationId || data.orderId,
      price: data.amount.toFixed(2),
      paidPrice: data.amount.toFixed(2),
      currency: data.currency || 'TRY',
      installment: '1',
      basketId: data.orderId,
      paymentChannel: 'WEB',
      paymentGroup: 'PRODUCT',
      callbackUrl: data.callbackUrl,
      buyer: {
        id: data.buyer.id,
        name: data.buyer.name,
        surname: data.buyer.surname,
        gsmNumber: data.buyer.phone || '+905555555555',
        email: data.buyer.email,
        identityNumber: data.buyer.identityNumber,
        lastLoginDate: new Date().toISOString().split('T')[0] + ' 10:00:00',
        registrationDate: new Date().toISOString().split('T')[0] + ' 10:00:00',
        registrationAddress: data.buyer.registrationAddress,
        ip: data.buyer.ip,
        city: data.buyer.city,
        country: data.buyer.country,
        zipCode: data.buyer.zipCode,
      },
      billingAddress: {
        contactName: data.billingAddress.contactName,
        city: data.billingAddress.city,
        country: data.billingAddress.country,
        address: data.billingAddress.address,
        zipCode: data.billingAddress.zipCode,
      },
      shippingAddress: data.shippingAddress || data.billingAddress,
      basketItems: data.basketItems.map((item) => ({
        id: item.id,
        name: item.name,
        category1: item.category1,
        category2: item.category2 || 'General',
        itemType: item.itemType,
        price: item.price.toFixed(2),
      })),
    };

    return new Promise((resolve, reject) => {
      client.checkoutFormInitialize.create(request, (err: any, result: any) => {
        if (err) {
          reject(new InternalServerErrorException('Iyzico payment init failed: ' + JSON.stringify(err)));
        } else if (result.status === 'failure') {
          reject(new BadRequestException('Iyzico error: ' + result.errorMessage));
        } else {
          resolve({
            checkoutFormContent: result.checkoutFormContent,
            token: result.token,
            paymentId: result.paymentId,
          });
        }
      });
    });
  }

  async retrievePayment(token: string) {
    const client = this.assertClient();
    return new Promise((resolve, reject) => {
      client.checkoutForm.retrieve({ locale: 'tr', conversationId: token, token }, (err: any, result: any) => {
        if (err) {
          reject(new InternalServerErrorException('Iyzico retrieve failed: ' + JSON.stringify(err)));
        } else if (result.status === 'failure') {
          reject(new BadRequestException('Iyzico retrieve error: ' + result.errorMessage));
        } else {
          resolve({
            paymentId: result.paymentId,
            status: result.paymentStatus,
            price: result.price,
            paidPrice: result.paidPrice,
            currency: result.currency,
            conversationId: result.conversationId,
            basketItems: result.basketItems,
          });
        }
      });
    });
  }

  async refundPayment(paymentId: string, amount: number, reason: string) {
    const client = this.assertClient();
    return new Promise((resolve, reject) => {
      client.refund.create(
        {
          locale: 'tr',
          conversationId: `refund-${paymentId}-${Date.now()}`,
          paymentTransactionId: paymentId,
          price: amount.toFixed(2),
          currency: 'TRY',
          reason,
        },
        (err: any, result: any) => {
          if (err) {
            reject(new InternalServerErrorException('Iyzico refund failed: ' + JSON.stringify(err)));
          } else if (result.status === 'failure') {
            reject(new BadRequestException('Iyzico refund error: ' + result.errorMessage));
          } else {
            resolve({
              refundId: result.paymentTransactionId,
              status: result.status,
              price: result.price,
            });
          }
        },
      );
    });
  }

  verifyCallbackSignature(payload: string, signature: string): boolean {
    if (!this.secretKey || !signature) {
      return false;
    }
    try {
      const expectedSignature = createHmac('sha256', this.secretKey).update(payload).digest('base64');
      const a = Buffer.from(signature);
      const b = Buffer.from(expectedSignature);
      if (a.length !== b.length) {
        return false;
      }
      return timingSafeEqual(a, b);
    } catch {
      return false;
    }
  }
}
