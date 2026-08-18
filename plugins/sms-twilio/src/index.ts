import {
  Plugin,
  PluginMetadata,
  PluginHooks,
  PluginType,
  PluginSettingDefinition,
  TicketPurchaseData,
} from '../../_core/src/plugin.interface';

export default function createSmsTwilioPlugin(): Plugin {
  const metadata: PluginMetadata = {
    id: 'sms-twilio',
    name: 'Twilio SMS',
    slug: 'sms-twilio',
    description: 'Twilio ile SMS gonderimi (uluslararasi)',
    version: '1.0.0',
    type: PluginType.SMS,
    author: 'Event Platform',
    homepage: 'https://twilio.com',
  };

  const settings: PluginSettingDefinition[] = [
    {
      key: 'accountSid',
      label: 'Account SID',
      type: 'string',
      required: true,
      isSecret: true,
      description: 'Twilio Account SID',
    },
    {
      key: 'authToken',
      label: 'Auth Token',
      type: 'string',
      required: true,
      isSecret: true,
      description: 'Twilio Auth Token',
    },
    {
      key: 'fromNumber',
      label: 'Gonderen Numara',
      type: 'string',
      required: true,
      description: 'Twilio phone number (ornegin: +1234567890)',
    },
  ];

  const hooks: PluginHooks = {
    onTicketPurchase: async (data: TicketPurchaseData) => {
      console.log(`[SmsTwilio] Sending purchase SMS for order: ${data.orderId}`);
      // TODO: Twilio API ile SMS gonder
      // const client = twilio(accountSid, authToken);
      // await client.messages.create({...});
    },

    onOrderConfirm: async (data) => {
      console.log(`[SmsTwilio] Sending confirmation SMS: ${data.orderId}`);
    },
  };

  return {
    metadata,
    settings,
    hooks,
    install: async () => {
      console.log('[SmsTwilio] Plugin installed');
    },
    uninstall: async () => {
      console.log('[SmsTwilio] Plugin uninstalled');
    },
  };
}
