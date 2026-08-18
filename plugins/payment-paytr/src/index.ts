import {
  Plugin,
  PluginMetadata,
  PluginHooks,
  PluginType,
  PluginSettingDefinition,
  OrderCreateData,
  OrderCreateResult,
} from '../../_core/src/plugin.interface';

export default function createPayTRPaymentPlugin(): Plugin {
  const metadata: PluginMetadata = {
    id: 'payment-paytr',
    name: 'PayTR Payment',
    slug: 'payment-paytr',
    description: 'PayTR ile yerli odeme entegrasyonu (iframe, taksit)',
    version: '1.0.0',
    type: PluginType.PAYMENT,
    author: 'Event Platform',
    homepage: 'https://paytr.com',
  };

  const settings: PluginSettingDefinition[] = [
    {
      key: 'merchantKey',
      label: 'Merchant Key',
      type: 'string',
      required: true,
      isSecret: true,
      description: 'PayTR isyeri anahtari',
    },
    {
      key: 'merchantSalt',
      label: 'Merchant Salt',
      type: 'string',
      required: true,
      isSecret: true,
      description: 'PayTR isyeri tuzu',
    },
    {
      key: 'merchantId',
      label: 'Merchant ID',
      type: 'string',
      required: true,
      description: 'PayTR isyeri numarasi',
    },
    {
      key: 'successUrl',
      label: 'Basari URL',
      type: 'string',
      required: true,
      defaultValue: 'http://localhost:3000/checkout/success',
      description: 'Odeme basarili yonlendirme URL',
    },
    {
      key: 'failUrl',
      label: 'Hata URL',
      type: 'string',
      required: true,
      defaultValue: 'http://localhost:3000/checkout/fail',
      description: 'Odeme basarisiz yonlendirme URL',
    },
    {
      key: 'callbackUrl',
      label: 'Callback URL',
      type: 'string',
      required: true,
      defaultValue: 'http://localhost:4000/api/v1/payments/paytr/callback',
      description: 'PayTR callback URL',
    },
  ];

  const hooks: PluginHooks = {
    onOrderCreate: async (data: OrderCreateData): Promise<OrderCreateResult> => {
      console.log(`[PayTRPayment] Creating payment for order: ${data.orderNumber}`);

      // TODO: Gercek PayTR entegrasyonu
      // const paytr = new PayTR({...});
      // const token = paytr.getInstallmentOptions({...});
      // const iframeToken = await paytr.getPayToken({...});

      return {
        success: true,
        paymentUrl: `https://www.paytr.com/odeme/guvenli/${data.orderId}`,
        paymentId: `paytr_${Date.now()}`,
      };
    },

    onOrderConfirm: async (data) => {
      console.log(`[PayTRPayment] Payment confirmed: ${data.orderId}`);
    },

    onOrderCancel: async (data) => {
      console.log(`[PayTRPayment] Refunding: ${data.orderId}`);
      // TODO: PayTR refund
    },
  };

  return {
    metadata,
    settings,
    hooks,
    install: async () => {
      console.log('[PayTRPayment] Plugin installed');
    },
    uninstall: async () => {
      console.log('[PayTRPayment] Plugin uninstalled');
    },
  };
}
