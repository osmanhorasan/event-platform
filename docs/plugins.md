# Plugin Geliştirme Rehberi

## Genel Bakış

Event Platform, plugin-first SaaS mimarisi ile çalışır. Her özellik (ödeme, SMS, koltuk haritası) bağımsız bir plugin olarak paketlenir.

## Plugin Yapısı

```
plugins/
├── my-plugin/
│   └── src/
│       └── index.ts      # Plugin tanımı
```

## Plugin Oluşturma

### 1. Temel Plugin Şablonu

```typescript
import {
  Plugin,
  PluginMetadata,
  PluginHooks,
  PluginType,
  PluginSettingDefinition,
} from '../../_core/src/plugin.interface';

export default function createMyPlugin(): Plugin {
  const metadata: PluginMetadata = {
    id: 'my-plugin',
    name: 'My Plugin',
    slug: 'my-plugin',
    description: 'Plugin açıklaması',
    version: '1.0.0',
    type: PluginType.PAYMENT, // PAYMENT, SEATMAP, SMS, EMAIL, EVENT_TYPE
    author: 'Your Name',
  };

  const settings: PluginSettingDefinition[] = [
    {
      key: 'apiKey',
      label: 'API Key',
      type: 'string',
      required: true,
      isSecret: true,
      description: 'API anahtarı',
    },
  ];

  const hooks: PluginHooks = {
    onOrderCreate: async (data) => {
      console.log(`Order created: ${data.orderNumber}`);
      return { success: true, paymentId: 'mock-123' };
    },
  };

  return {
    metadata,
    settings,
    hooks,
    install: async () => {
      console.log('Plugin installed');
    },
    uninstall: async () => {
      console.log('Plugin uninstalled');
    },
  };
}
```

### 2. Plugin Türleri

| Tür | Açıklama | Hook'lar |
|-----|----------|----------|
| PAYMENT | Ödeme entegrasyonu | onOrderCreate, onOrderConfirm, onOrderCancel |
| SEATMAP | Koltuk haritası | onEventCreate, onEventUpdate |
| SMS | SMS gönderimi | onTicketPurchase |
| EMAIL | E-posta gönderimi | onTicketPurchase, onOrderConfirm |
| EVENT_TYPE | Etkinlik türü | onEventCreate |

### 3. Hook Kullanımı

```typescript
const hooks: PluginHooks = {
  onOrderCreate: async (data) => {
    // data.orderId, data.orderNumber, data.totalAmount, data.items
    return { success: true, paymentId: '...' };
  },

  onTicketPurchase: async (data) => {
    // data.orderId, data.userId, data.tickets
    // SMS veya e-posta gönder
  },
};
```

### 4. Plugin Ayarları

```typescript
const settings: PluginSettingDefinition[] = [
  {
    key: 'apiKey',
    label: 'API Key',
    type: 'string', // string, number, boolean, select
    required: true,
    isSecret: true, // Şifre gibi gizli değerler
    description: 'Açıklama',
  },
  {
    key: 'environment',
    label: 'Ortam',
    type: 'select',
    required: false,
    defaultValue: 'sandbox',
    options: [
      { label: 'Sandbox', value: 'sandbox' },
      { label: 'Production', value: 'production' },
    ],
  },
];
```

## Plugin Yönetim API'si

### Admin Endpoint'leri

```
GET    /api/v1/admin/plugins              - Plugin listesi
POST   /api/v1/admin/plugins/:id/toggle   - Plugin aktif/pasif
```

### Plugin Manager Kullanımı

```typescript
// Plugin listesi
const plugins = pluginManager.getAllPlugins();

// Plugin aktif et
await pluginManager.activatePlugin('payment-stripe');

// Plugin pasif et
await pluginManager.deactivatePlugin('payment-stripe');

// Hook'ları türüne göre al
const paymentHooks = pluginManager.getHooksByType(PluginType.PAYMENT);
```

## Mevcut Plugin'ler

### Ödeme Plugin'leri

| Plugin | Açıklama | Durum |
|--------|----------|-------|
| payment-mock | Test amaçlı | ✅ Hazır |
| payment-stripe | Stripe entegrasyonu | 🟡 İskelet |
| payment-iyzico | Iyzico entegrasyonu | 🟡 İskelet |
| payment-paytr | PayTR entegrasyonu | 🟡 İskelet |

### Koltuk Haritası Plugin'leri

| Plugin | Açıklama | Durum |
|--------|----------|-------|
| seatmap-basic | Basit kategori | ✅ Hazır |
| seatmap-venue | Mekan + oturma planı | 🟡 İskelet |

### Bildirim Plugin'leri

| Plugin | Açıklama | Durum |
|--------|----------|-------|
| email-smtp | SMTP e-posta | 🟡 İskelet |
| sms-netgsm | NetGSM SMS | 🟡 İskelet |
| sms-twilio | Twilio SMS | 🟡 İskelet |

## Yeni Plugin Entegrasyonu

1. `plugins/` dizininde yeni klasör oluşturun
2. `src/index.ts` dosyasında plugin'i tanımlayın
3. API'deki `plugin-manager.ts` dosyasına plugin'i ekleyin
4. Admin panelinden plugin'i etkinleştirin
5. Plugin ayarlarını girin

## Best Practices

- Her plugin bağımsız çalışmalı
- Hook'lar async ve error-handling içermeli
- Ayarlar `isSecret` ile işaretlenmeli
- Plugin'ler `install()` ve `uninstall()` metodları içermeli
- Console.log yerine NestJS Logger kullanılmalı
