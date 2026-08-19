"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var EmailService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const nodemailer = __importStar(require("nodemailer"));
let EmailService = EmailService_1 = class EmailService {
    config;
    logger = new common_1.Logger(EmailService_1.name);
    transporter = null;
    constructor(config) {
        this.config = config;
    }
    async onModuleInit() {
        const host = this.config.get('SMTP_HOST');
        const port = this.config.get('SMTP_PORT');
        const user = this.config.get('SMTP_USER');
        const pass = this.config.get('SMTP_PASS');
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
            }
            catch {
                this.logger.warn('SMTP connection failed. Emails will not be sent.');
                this.transporter = null;
            }
        }
        else {
            this.logger.warn('SMTP not configured. Emails will be logged instead.');
        }
    }
    async send(to, subject, html) {
        const fromName = this.config.get('EMAIL_FROM_NAME', 'Event Platform');
        const fromAddress = this.config.get('EMAIL_FROM_ADDRESS', 'noreply@eventplatform.com');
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
            }
            catch (error) {
                this.logger.error(`Failed to send email to ${to}: ${error}`);
                return { success: false, error: 'Failed to send email' };
            }
        }
        else {
            this.logger.log(`[DEV] Email to ${to}: ${subject}`);
            return { success: true, dev: true };
        }
    }
    async sendWelcome(to, firstName) {
        return this.send(to, 'Event Platform - Hesabiniz Olusturuldu', `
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
      `);
    }
    async sendOrderConfirmation(to, order) {
        const itemRows = order.items
            .map((item) => `
        <tr>
          <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${item.ticketType}</td>
          <td style="padding: 8px; border-bottom: 1px solid #e5e7eb; text-align: center;">${item.quantity}</td>
          <td style="padding: 8px; border-bottom: 1px solid #e5e7eb; text-align: right;">${Number(item.unitPrice).toFixed(2)} TL</td>
        </tr>
      `)
            .join('');
        return this.send(to, `Siparis Onayi - ${order.orderNumber}`, `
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
          <p style="margin: 0; color: #1e40af;">
            Biletlerinizi profil sayfasindan "Biletlerim" bolumunden goruntuleyebilirsiniz.
            Her biletinizde QR kodu bulunmaktadir.
          </p>
        </div>

        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 20px 0;" />
        <p style="color: #6b7280; font-size: 12px;">
          Bu e-posta Event Platform tarafindan gonderilmistir.
        </p>
      </div>
      `);
    }
    async sendPasswordReset(to, firstName, resetToken) {
        const resetUrl = `${this.config.get('APP_URL', 'http://localhost:3000')}/reset-password?token=${resetToken}`;
        return this.send(to, 'Event Platform - Sifre Sifirlama', `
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
      `);
    }
    async sendEmailVerification(to, firstName, verifyToken) {
        const verifyUrl = `${this.config.get('APP_URL', 'http://localhost:3000')}/verify-email?token=${verifyToken}`;
        return this.send(to, 'Event Platform - E-posta Dogrulama', `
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
      `);
    }
    async sendEventUpdate(to, firstName, eventTitle, updateMessage) {
        return this.send(to, `Etkinlik Guncellemesi - ${eventTitle}`, `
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
      `);
    }
};
exports.EmailService = EmailService;
exports.EmailService = EmailService = EmailService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], EmailService);
//# sourceMappingURL=email.service.js.map