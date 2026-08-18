import {
  Plugin,
  PluginMetadata,
  PluginHooks,
  PluginType,
  PluginSettingDefinition,
  OrderCreateData,
  OrderCreateResult,
} from '../../_core/src/plugin.interface';

export default function createStripePaymentPlugin(): Plugin {
  const metadata: PluginMetadata = {
    id: 'payment-stripe',
    name: 'Stripe Payment',
    slug: 'payment-stripe',
    description: 'Stripe ile uluslararasi odeme entegrasyonu',
    version: '1.0.0',
    type: PluginType.PAYMENT,
    author: 'Event Platform',
    homepage: 'https://stripe.com',
  };

  const settings: PluginSettingDefinition[] = [
    {
      key: 'apiKey',
      label: 'Stripe API Key',
      type: 'string',
      required: true,
      isSecret: true,
      description: 'Stripe gizli anahtari (sk_...)',
    },
    {
      key: 'publishableKey',
      label: 'Stripe Publishable Key',
      type: 'string',
      required: true,
      description: 'Stripe acik anahtari (pk_...)',
    },
    {
      key: 'webhookSecret',
      label: 'Webhook Secret',
      type: 'string',
      required: true,
      isSecret: true,
      description: 'Stripe webhook gizli anahtari (whsec_...)',
    },
    {
      key: 'currency',
      label: 'Para Birimi',
      type: 'select',
      required: false,
      defaultValue: 'TRY',
      options: [
        { label: 'Turk Lirasi (TRY)', value: 'TRY' },
        { label: 'ABD Doları (USD)', value: 'USD' },
        { label: 'Euro (EUR)', value: 'EUR' },
      ],
    },
  ];

  const hooks: PluginHooks = {
    onOrderCreate: async (data: OrderCreateData): Promise<OrderCreateResult> => {
      console.log(`[StripePayment] Creating checkout session for order: ${data.orderNumber}`);

      // TODO: Gercek Stripe entegrasyonu
      // const stripe = new Stripe(settingsMap.get('apiKey'));
      // const session = await stripe.checkout.sessions.create({...});

      return {
        success: true,
        paymentUrl: `https://checkout.stripe.com/pay/cs_test_${data.orderId}`,
        paymentId: `pi_mock_${Date.now()}`,
      };
    },

    onOrderConfirm: async (data) => {
      console.log(`[StripePayment] Order confirmed via webhook: ${data.orderId}`);
      // TODO: Webhook handling
    },

    onOrderCancel: async (data) => {
      console.log(`[StripePayment] Refunding order: ${data.orderId}`);
      // TODO: Refund islemi
    },
  };

  return {
    metadata,
    settings,
    hooks,
    install: async () => {
      console.log('[StripePayment] Plugin installed');
      // TODO: Stripe client'ini olustur
    },
    uninstall: async () => {
      console.log('[StripePayment] Plugin uninstalled');
      // TODO: Temizlik
    },
  };
}
