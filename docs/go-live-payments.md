# Go-Live: Ödeme Smoke Checklist

Staging ve production öncesi kontrol listesi.

## Ortam

- [ ] `NODE_ENV=production` (veya staging) ile API ayağa kalkıyor
- [ ] `API_PUBLIC_URL`, `CLIENT_URL`, `CORS_ORIGINS` set
- [ ] En az bir provider: Iyzico (`IYZICO_API_KEY` + `IYZICO_SECRET_KEY`) veya Stripe
- [ ] `SMTP_*` set ve `EmailService` verify geçiyor
- [ ] Stripe için `STRIPE_WEBHOOK_SECRET` + public webhook URL: `https://<api>/api/v1/payments/webhook/stripe`

## Iyzico (önerilen TR)

1. Sandbox anahtarları ile `GET /api/v1/payments/providers` → `iyzico` listelenmeli
2. Client checkout: sipariş oluştur → initiate → 3DS form
3. Success callback → order `CONFIRMED`, `sold++`, onay + bilet linki maili
4. Cancel / başarısız → order `CANCELLED`, kupon hold serbest
5. 30 dk PENDING bırak → cron iptal + (varsa) “ödeme tamamlanmadı” maili

## Stripe

1. Test mode Checkout Session → redirect
2. `checkout.session.completed` webhook imzası geçer
3. `payment_intent.payment_failed` → cancel

## Hedef smoke

- [ ] 5 başarılı ödeme
- [ ] 2 iptal / fail
- [ ] Bilet PDF linki mailden açılıyor (`/orders/:id/ticket`)

## Webhook URL örnekleri

| Provider | URL |
|----------|-----|
| Stripe | `{API_PUBLIC_URL}/api/v1/payments/webhook/stripe` |
| Iyzico callback | `{API_PUBLIC_URL}/api/v1/payments/callback/iyzico?orderId=...` |

Legacy `/api/v1/webhooks/*` kullanmayın.
