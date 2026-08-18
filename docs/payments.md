# Ödeme Entegrasyonu

## Genel Bakış

Event Platform, plugin tabanlı ödeme sistemi kullanır. Her ödeme sağlayıcısı ayrı bir plugin olarak entegre edilir.

## Mevcut Ödeme Plugin'leri

### 1. Mock Payment (Test)

Test amaçlı ödeme. Gerçek ödeme yapmaz.

**Kullanım:**
```typescript
// Varsayılan olarak aktif
// Siparişler otomatik onaylanır
```

**Ayarlari:**
| Ayar | Açıklama | Varsayılan |
|------|----------|------------|
| autoConfirm | Otomatik onay | true |

### 2. Stripe

Uluslararası ödeme sistemi.

**Kurulum:**
1. Stripe hesabından API anahtarlarını alın
2. Admin panelinden `payment-stripe` plugin'ini etkinleştirin
3. Ayarları girin:

| Ayar | Açıklama |
|------|----------|
| apiKey | Stripe gizli anahtarı (sk_...) |
| publishableKey | Stripe açık anahtarı (pk_...) |
| webhookSecret | Webhook gizli anahtarı (whsec_...) |
| currency | Para birimi (TRY, USD, EUR) |

**Webhook URL:** `http://api:4000/api/v1/payments/stripe/webhook`

### 3. Iyzico

Yerli ödeme sistemi (3D Secure destekli).

**Kurulum:**
1. Iyzico hesabından API bilgilerini alın
2. Admin panelinden `payment-iyzico` plugin'ini etkinleştirin
3. Ayarları girin:

| Ayar | Açıklama |
|------|----------|
| apiKey | Iyzico API anahtarı |
| secretKey | Iyzico gizli anahtarı |
| merchantId | İşyeri numarası |
| callbackUrl | 3D Secure callback URL |

### 4. PayTR

Yerli ödeme sistemi (iframe destekli).

**Kurulum:**
1. PayTR hesabından API bilgilerini alın
2. Admin panelinden `payment-paytr` plugin'ini etkinleştirin
3. Ayarları girin:

| Ayar | Açıklama |
|------|----------|
| merchantKey | İşyeri anahtarı |
| merchantSalt | İşyeri tuzu |
| merchantId | İşyeri numarası |
| successUrl | Başarı URL |
| failUrl | Hata URL |
| callbackUrl | Callback URL |

## Ödeme Akışı

```
1. Kullanıcı bilet seçer → /checkout
2. Sipariş oluşturulur → POST /api/v1/orders
3. Plugin onOrderCreate hook'u çalışır
4. Ödeme sayfasına yönlendirme (veya iframe)
5. Kullanıcı ödemeyi tamamlar
6. Webhook/callback ile bildirim
7. Sipariş onaylanır → CONFIRMED
8. Bildirim gönderilir (SMS/e-posta)
```

## Sipariş Durumları

```
PENDING → CONFIRMED → (REFUNDED)
    ↓
CANCELLED
```

- **PENDING**: Ödeme bekleniyor
- **CONFIRMED**: Ödeme alındı, biletler aktif
- **CANCELLED**: İptal edildi, biletler iade
- **REFUNDED**: Ödeme iade edildi

## Webhook İşleme

Stripe webhook örneği:

```typescript
// POST /api/v1/payments/stripe/webhook
@app.post('payments/stripe/webhook')
async handleStripeWebhook(@Body() payload: any, @Headers('stripe-signature') signature: string) {
  const event = stripe.webhooks.constructEvent(payload, signature, webhookSecret);
  
  switch (event.type) {
    case 'payment_intent.succeeded':
      await this.ordersService.confirmPayment(event.data.object.id);
      break;
    case 'payment_intent.payment_failed':
      await this.ordersService.cancelOrder(event.data.object.metadata.orderId);
      break;
  }
}
```

## Hata Yönetimi

Ödeme hatalarında:
1. Kullanıcıya hata mesajı gösterilir
2. Sipariş durumu `CANCELLED` olarak güncellenir
3. Biletler serbest bırakılır
4. Kupon kullanımı geri alınır (varsa)
