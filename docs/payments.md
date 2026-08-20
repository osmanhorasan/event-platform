# Ödeme Entegrasyonu

## Genel Bakış

**Resmi ödeme yolu:** NestJS `PaymentsModule` (`apps/api/src/payments/`) — Iyzico ve Stripe.

Plugin klasöründeki `payment-*` paketleri keşfedilebilir stub'lardır; sipariş lifecycle'ına bağlı değildir.
Canlı ödeme için env anahtarlarını ayarlayıp client checkout üzerinden `POST /api/v1/payments/initiate` kullanın.

## Akış

1. Client `POST /orders` ile PENDING sipariş oluşturur (stok soft-hold).
2. Client `POST /payments/initiate` ile provider seçer (`iyzico` | `stripe`).
3. Başarılı ödeme → `OrdersService.confirmPayment` → `sold++` + onay e-postası.
4. Başarısız / timeout (30 dk cron) → `cancelPayment` / cleanup → kupon hold serbest.

## Ortam değişkenleri

| Değişken | Açıklama |
|----------|---------|
| `IYZICO_API_KEY` / `IYZICO_SECRET_KEY` | Iyzico (opsiyonel) |
| `IYZICO_BASE_URL` | Varsayılan sandbox |
| `STRIPE_SECRET_KEY` / `STRIPE_WEBHOOK_SECRET` | Stripe (opsiyonel) |
| `API_PUBLIC_URL` | Callback URL tabanı (örn. `http://localhost:4000`) |
| `CLIENT_URL` | Success/cancel redirect (örn. `http://localhost:3000`) |

## Endpoint'ler

| Method | Path | Not |
|--------|------|-----|
| GET | `/api/v1/payments/providers` | Yapılandırılmış provider listesi |
| POST | `/api/v1/payments/initiate` | JWT; `orderId`, `provider`, `buyer` |
| GET | `/api/v1/payments/callback/iyzico` | Iyzico 3DS dönüşü |
| POST | `/api/v1/payments/webhook/stripe` | Raw body + imza doğrulama |
| POST | `/api/v1/payments/refund` | ADMIN only |

Legacy stub: `POST /api/v1/webhooks/stripe|iyzico` → 308 yönlendirme mesajı.

## Buyer alanları

`identityNumber`, `address`, `city` zorunlu (Iyzico gereksinimleri). Hardcoded TC kullanılmaz.

## Plugin stub'ları

`plugins/payment-*` admin panelinde DB kayıt durumu olarak görünebilir; gerçek tahsilat PaymentsModule üzerinden yapılır.
