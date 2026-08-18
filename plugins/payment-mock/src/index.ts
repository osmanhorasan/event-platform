import {
  Plugin,
  PluginMetadata,
  PluginHooks,
  PluginType,
  OrderCreateData,
  OrderCreateResult,
} from '../../_core/src/plugin.interface';

export default function createMockPaymentPlugin(): Plugin {
  const metadata: PluginMetadata = {
    id: 'payment-mock',
    name: 'Mock Payment',
    slug: 'payment-mock',
    description: 'Test amacli odeme plugini. Gercek odeme yapilmaz.',
    version: '1.0.0',
    type: PluginType.PAYMENT,
    author: 'Event Platform',
  };

  const hooks: PluginHooks = {
    onOrderCreate: async (data: OrderCreateData): Promise<OrderCreateResult> => {
      console.log(`[MockPayment] Order creating: ${data.orderNumber}`);
      console.log(`[MockPayment] Total: ${data.totalAmount}`);

      return {
        success: true,
        paymentId: `mock-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`,
      };
    },

    onOrderConfirm: async (data) => {
      console.log(`[MockPayment] Order confirmed: ${data.orderId}, paymentId: ${data.paymentId}`);
    },

    onOrderCancel: async (data) => {
      console.log(`[MockPayment] Order cancelled: ${data.orderId}, reason: ${data.reason}`);
    },
  };

  return {
    metadata,
    hooks,
    settings: [
      {
        key: 'autoConfirm',
        label: 'Otomatik Onay',
        type: 'boolean',
        required: false,
        defaultValue: true,
        description: 'Siparisleri otomatik onaylar',
      },
    ],
    install: async () => {
      console.log('[MockPayment] Plugin installed');
    },
    uninstall: async () => {
      console.log('[MockPayment] Plugin uninstalled');
    },
  };
}
