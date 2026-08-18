import {
  Plugin,
  PluginMetadata,
  PluginHooks,
  PluginType,
  PluginSettingDefinition,
  TicketPurchaseData,
} from '../../_core/src/plugin.interface';

export default function createEmailSmtpPlugin(): Plugin {
  const metadata: PluginMetadata = {
    id: 'email-smtp',
    name: 'SMTP Email',
    slug: 'email-smtp',
    description: 'SMTP ile e-posta gonderimi (nodemailer ile)',
    version: '1.0.0',
    type: PluginType.EMAIL,
    author: 'Event Platform',
  };

  const settings: PluginSettingDefinition[] = [
    {
      key: 'host',
      label: 'SMTP Host',
      type: 'string',
      required: true,
      description: 'SMTP sunucu adresi (ornegin: smtp.gmail.com)',
    },
    {
      key: 'port',
      label: 'SMTP Port',
      type: 'number',
      required: true,
      defaultValue: 587,
      description: 'SMTP port numarasi',
    },
    {
      key: 'secure',
      label: 'SSL/TLS',
      type: 'boolean',
      required: false,
      defaultValue: false,
      description: 'SSL/TLS baglantisi kullan',
    },
    {
      key: 'user',
      label: 'Kullanici Adi',
      type: 'string',
      required: true,
      isSecret: true,
      description: 'SMTP kullanici adi',
    },
    {
      key: 'pass',
      label: 'Sifre',
      type: 'string',
      required: true,
      isSecret: true,
      description: 'SMTP sifresi',
    },
    {
      key: 'fromName',
      label: 'Gonderen Adi',
      type: 'string',
      required: false,
      defaultValue: 'Event Platform',
      description: 'E-postalarda gorunecek gonderen adi',
    },
    {
      key: 'fromEmail',
      label: 'Gonderen E-posta',
      type: 'string',
      required: true,
      description: 'Gonderen e-posta adresi',
    },
  ];

  const hooks: PluginHooks = {
    onTicketPurchase: async (data: TicketPurchaseData) => {
      console.log(`[EmailSMTP] Sending purchase confirmation email for order: ${data.orderId}`);
      // TODO: nodemailer ile e-posta gonder
      // const transporter = nodemailer.createTransport({...});
      // await transporter.sendMail({...});
    },

    onOrderConfirm: async (data) => {
      console.log(`[EmailSMTP] Sending order confirmation: ${data.orderId}`);
    },

    onOrderCancel: async (data) => {
      console.log(`[EmailSMTP] Sending cancellation notice: ${data.orderId}`);
    },
  };

  return {
    metadata,
    settings,
    hooks,
    install: async () => {
      console.log('[EmailSMTP] Plugin installed');
    },
    uninstall: async () => {
      console.log('[EmailSMTP] Plugin uninstalled');
    },
  };
}
