import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService implements OnModuleInit {
  private readonly logger = new Logger(EmailService.name);
  private transporter: nodemailer.Transporter | null = null;

  constructor(private readonly config: ConfigService) {}

  async onModuleInit() {
    const host = this.config.get<string>('SMTP_HOST');
    const port = this.config.get<number>('SMTP_PORT');
    const user = this.config.get<string>('SMTP_USER');
    const pass = this.config.get<string>('SMTP_PASS');
    const isProd = this.config.get<string>('NODE_ENV') === 'production';

    if (host && user && pass) {
      this.transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: { user, pass },
      });

      try {
        await this.transporter.verify();
        this.logger.log('SMTP connection verified successfully');
      } catch (error) {
        this.logger.warn('SMTP connection failed. Emails will not be sent.');
        this.transporter = null;
        if (isProd) {
          throw new Error('SMTP verification failed in production');
        }
      }
    } else {
      this.logger.warn('SMTP not configured. Emails will be logged instead.');
      if (isProd) {
        throw new Error('SMTP is required in production');
      }
    }
  }

  async send(to: string, subject: string, html: string) {
    const fromName = this.config.get<string>('EMAIL_FROM_NAME', 'Event Platform');
    const fromAddress = this.config.get<string>('EMAIL_FROM_ADDRESS', 'noreply@eventplatform.com');

    const mailOptions = {
      from: `"${fromName}" <${fromAddress}>`,
      to,
      subject,
      html,
    };

    if (this.transporter) {
      try {
        await this.transporter.sendMail(mailOptions);
        this.logger.log(`Email sent to ${to}: ${subject}`);
        return { success: true };
      } catch (error) {
        this.logger.error(`Failed to send email to ${to}: ${error}`);
        return { success: false, error: 'Failed to send email' };
      }
    } else {
      this.logger.log(`[DEV] Email to ${to}: ${subject}`);
      return { success: true, dev: true };
    }
  }

  async sendWelcome(to: string, firstName: string) {
    return this.send(
      to,
      'Event Platform - Hesabiniz Olusturuldu',
      `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">Hos Geldiniz, ${firstName}!</h2>
        <p>Event Platform hesabiniz basariyla olusturuldu.</p>
        <p>Etkinlikleri kesfetmek ve bilet satin almak icin hesabiniza giris yapabilirsiniz.</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${this.config.get('APP_URL', 'http://localhost:3000')}"
             style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">
            Etkinlikleri Kesfet
          </a>
        </div>
        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 20px 0;" />
        <p style="color: #6b7280; font-size: 12px;">
          Bu e-posta Event Platform tarafindan gonderilmistir.
        </p>
      </div>
      `,
    );
  }

  async sendOrderConfirmation(to: string, order: {
    orderNumber: string;
    eventTitle: string;
    items: Array<{ ticketType: string; quantity: number; unitPrice: number }>;
    totalAmount: number;
    orderId?: string;
  }) {
    const clientUrl = this.config.get<string>('CLIENT_URL') || this.config.get('APP_URL', 'http://localhost:3000');
    const apiUrl = this.config.get<string>('API_PUBLIC_URL') || 'http://localhost:4000';
    const ticketUrl = order.orderId
      ? `${clientUrl}/my-tickets`
      : `${clientUrl}/my-tickets`;
    const ticketApiHint = order.orderId
      ? `${apiUrl}/api/v1/orders/${order.orderId}/ticket?format=pdf`
      : '';

    const itemRows = order.items
      .map(
        (item) => `
        <tr>
          <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${item.ticketType}</td>
          <td style="padding: 8px; border-bottom: 1px solid #e5e7eb; text-align: center;">${item.quantity}</td>
          <td style="padding: 8px; border-bottom: 1px solid #e5e7eb; text-align: right;">${Number(item.unitPrice).toFixed(2)} TL</td>
        </tr>
      `,
      )
      .join('');

    return this.send(
      to,
      `Siparis Onayi - ${order.orderNumber}`,
      `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #16a34a;">Siparisiniz Onaylandi!</h2>
        <p>Siparis numaraniz: <strong>${order.orderNumber}</strong></p>

        <div style="background-color: #f9fafb; border-radius: 8px; padding: 16px; margin: 20px 0;">
          <h3 style="margin: 0 0 8px 0; color: #1f2937;">${order.eventTitle}</h3>
        </div>

        <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
          <thead>
            <tr style="background-color: #f3f4f6;">
              <th style="padding: 8px; text-align: left;">Bilet</th>
              <th style="padding: 8px; text-align: center;">Adet</th>
              <th style="padding: 8px; text-align: right;">Fiyat</th>
            </tr>
          </thead>
          <tbody>
            ${itemRows}
          </tbody>
          <tfoot>
            <tr>
              <td colspan="2" style="padding: 8px; font-weight: bold;">Toplam</td>
              <td style="padding: 8px; text-align: right; font-weight: bold; color: #16a34a;">
                ${Number(order.totalAmount).toFixed(2)} TL
              </td>
            </tr>
          </tfoot>
        </table>

        <div style="background-color: #eff6ff; border-radius: 8px; padding: 16px; margin: 20px 0;">
          <h4 style="margin: 0 0 8px 0; color: #1d4ed8;">Biletleriniz</h4>
          <p style="margin: 0 0 12px 0; color: #1e40af;">
            Biletlerinizi <a href="${ticketUrl}">Biletlerim</a> sayfasindan goruntuleyebilirsiniz.
            ${ticketApiHint ? `PDF bilet (giris gerekli): ${ticketApiHint}` : ''}
          </p>
          <div style="text-align: center;">
            <a href="${ticketUrl}"
               style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">
              Biletlerime Git
            </a>
          </div>
        </div>

        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 20px 0;" />
        <p style="color: #6b7280; font-size: 12px;">
          Bu e-posta Event Platform tarafindan gonderilmistir.
        </p>
      </div>
      `,
    );
  }

  async sendPaymentFailed(to: string, orderNumber: string, eventTitle: string) {
    const clientUrl = this.config.get<string>('CLIENT_URL') || this.config.get('APP_URL', 'http://localhost:3000');
    return this.send(
      to,
      `Odeme tamamlanmadi - ${orderNumber}`,
      `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #dc2626;">Odeme tamamlanmadi</h2>
        <p>Siparis <strong>${orderNumber}</strong> icin odeme suresi doldu veya iptal edildi.</p>
        <p>Etkinlik: <strong>${eventTitle}</strong></p>
        <p>Stok rezervasyonunuz serbest birakildi. Dilerseniz tekrar satin alabilirsiniz.</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${clientUrl}/events"
             style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">
            Etkinliklere Don
          </a>
        </div>
      </div>
      `,
    );
  }

  async sendPasswordReset(to: string, firstName: string, resetToken: string) {
    const resetUrl = `${this.config.get('APP_URL', 'http://localhost:3000')}/reset-password?token=${resetToken}`;

    return this.send(
      to,
      'Event Platform - Sifre Sifirlama',
      `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">Sifre Sifirlama</h2>
        <p>Merhaba ${firstName},</p>
        <p>Sifrenizi sifirlamak icin asagidaki baglantiya tiklayin:</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${resetUrl}"
             style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">
            Sifremi Sifirla
          </a>
        </div>
        <p style="color: #6b7280; font-size: 14px;">
          Bu baglanti 24 saat icinde geersiz olacaktir.
          Eger sifre sifirlama istegini siz yapmadiysaniz, bu e-postayi ihmal edebilirsiniz.
        </p>
        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 20px 0;" />
        <p style="color: #6b7280; font-size: 12px;">
          Bu e-posta Event Platform tarafindan gonderilmistir.
        </p>
      </div>
      `,
    );
  }

  async sendEmailVerification(to: string, firstName: string, verifyToken: string) {
    const verifyUrl = `${this.config.get('APP_URL', 'http://localhost:3000')}/verify-email?token=${verifyToken}`;

    return this.send(
      to,
      'Event Platform - E-posta Dogrulama',
      `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">E-postanizi Dogrulayin</h2>
        <p>Merhaba ${firstName},</p>
        <p>Hesabinizi tamamlamak icin e-posta adresinizi dogrulamaniz gerekmektedir.</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${verifyUrl}"
             style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">
            E-postami Dogrula
          </a>
        </div>
        <p style="color: #6b7280; font-size: 14px;">
          Bu baglanti 24 saat icinde geersiz olacaktir.
        </p>
        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 20px 0;" />
        <p style="color: #6b7280; font-size: 12px;">
          Bu e-posta Event Platform tarafindan gonderilmistir.
        </p>
      </div>
      `,
    );
  }

  async sendEventUpdate(to: string, firstName: string, eventTitle: string, updateMessage: string) {
    return this.send(
      to,
      `Etkinlik Guncellemesi - ${eventTitle}`,
      `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">Etkinlik Guncellendi</h2>
        <p>Merhaba ${firstName},</p>
        <p>Satin aldiginiz <strong>${eventTitle}</strong> etkinligi guncellendi.</p>
        <div style="background-color: #f9fafb; border-radius: 8px; padding: 16px; margin: 20px 0;">
          <p style="margin: 0;">${updateMessage}</p>
        </div>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${this.config.get('APP_URL', 'http://localhost:3000')}"
             style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">
            Detaylari Gor
          </a>
        </div>
        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 20px 0;" />
        <p style="color: #6b7280; font-size: 12px;">
          Bu e-posta Event Platform tarafindan gonderilmistir.
        </p>
      </div>
      `,
    );
  }
}
