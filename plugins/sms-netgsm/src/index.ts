import {
  Plugin,
  PluginMetadata,
  PluginHooks,
  PluginType,
  PluginSettingDefinition,
  TicketPurchaseData,
} from '../../_core/src/plugin.interface';

export default function createSmsNetgsmPlugin(): Plugin {
  const metadata: PluginMetadata = {
    id: 'sms-netgsm',
    name: 'NetGSM SMS',
    slug: 'sms-netgsm',
    description: 'NetGSM ile SMS gonderimi (Turkiye icin)',
    version: '1.0.0',
    type: PluginType.SMS,
    author: 'Event Platform',
    homepage: 'https://netgsm.com.tr',
  };

  const settings: PluginSettingDefinition[] = [
    {
      key: 'apiId',
      label: 'API ID',
      type: 'string',
      required: true,
      isSecret: true,
      description: 'NetGSM API ID',
    },
    {
      key: 'apiKey',
      label: 'API Key',
      type: 'string',
      required: true,
      isSecret: true,
      description: 'NetGSM API Key',
    },
    {
      key: 'sender',
      label: 'Gonderen',
      type: 'string',
      required: true,
      defaultValue: 'BILDIRIM',
      description: 'SMS gonderen adi (onayli gonderen)',
    },
    {
      key: 'msgHeader',
      label: 'Mesaj Basligi',
      type: 'string',
      required: false,
      defaultValue: 'Event Platform',
      description: 'SMS mesaj basligi',
    },
  ];

  const hooks: PluginHooks = {
    onTicketPurchase: async (data: TicketPurchaseData) => {
      console.log(`[SmsNetgsm] Sending purchase SMS for order: ${data.orderId}`);
      // TODO: NetGSM API ile SMS gonder
      // const response = await fetch('https://api.netgsm.com.tr/sms/send/advanced', {...});
    },

    onOrderConfirm: async (data) => {
      console.log(`[SmsNetgsm] Sending confirmation SMS: ${data.orderId}`);
    },
  };

  return {
    metadata,
    settings,
    hooks,
    install: async () => {
      console.log('[SmsNetgsm] Plugin installed');
    },
    uninstall: async () => {
      console.log('[SmsNetgsm] Plugin uninstalled');
    },
  };
}
