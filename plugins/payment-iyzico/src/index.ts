import {
  Plugin,
  PluginMetadata,
  PluginHooks,
  PluginType,
  PluginSettingDefinition,
  OrderCreateData,
  OrderCreateResult,
} from '../../_core/src/plugin.interface';

export default function createIyzicoPaymentPlugin(): Plugin {
  const metadata: PluginMetadata = {
    id: 'payment-iyzico',
    name: 'Iyzico Payment',
    slug: 'payment-iyzico',
    description: 'Iyzico ile yerli odeme entegrasyonu (3D Secure, taksit)',
    version: '1.0.0',
    type: PluginType.PAYMENT,
    author: 'Event Platform',
    homepage: 'https://iyzico.com',
  };

  const settings: PluginSettingDefinition[] = [
    {
      key: 'apiKey',
      label: 'Iyzico API Key',
      type: 'string',
      required: true,
      isSecret: true,
      description: 'Iyzico API anahtari',
    },
    {
      key: 'secretKey',
      label: 'Iyzico Secret Key',
      type: 'string',
      required: true,
      isSecret: true,
      description: 'Iyzico gizli anahtari',
    },
    {
      key: 'merchantId',
      label: 'Merchant ID',
      type: 'string',
      required: true,
      description: 'Iyzico isyeri numarasi',
    },
    {
      key: 'callbackUrl',
      label: 'Callback URL',
      type: 'string',
      required: true,
      defaultValue: 'http://localhost:4000/api/v1/payments/iyzico/callback',
      description: '3D Secure callback URL',
    },
  ];

  const hooks: PluginHooks = {
    onOrderCreate: async (data: OrderCreateData): Promise<OrderCreateResult> => {
      console.log(`[IyzicoPayment] Creating payment for order: ${data.orderNumber}`);

      // TODO: Gercek Iyzico entegrasyonu
      // const iyzipay = new Iyzipay({...});
      // const result = await iyzipay.request({...});

      return {
        success: true,
        paymentUrl: `https://sandbox.iyziupay.com/payment/3dsecure/${data.orderId}`,
        paymentId: `iyzi_${Date.now()}`,
      };
    },

    onOrderConfirm: async (data) => {
      console.log(`[IyzicoPayment] Payment confirmed: ${data.orderId}`);
    },

    onOrderCancel: async (data) => {
      console.log(`[IyzicoPayment] Refunding: ${data.orderId}`);
      // TODO: Iyzico refund
    },
  };

  return {
    metadata,
    settings,
    hooks,
    install: async () => {
      console.log('[IyzicoPayment] Plugin installed');
    },
    uninstall: async () => {
      console.log('[IyzicoPayment] Plugin uninstalled');
    },
  };
}
