# EVENT PLATFORM - PROJE DURUM TAKIP

> Son Guncelleme: 20 Agustos 2026 (Tam Ürün yol haritası)

---

## Genel Durum (dürüst skor)

| Bolum | Durum | Not |
|-------|-------|-----|
| Core Domain (API) | Guclu | Auth, events, orders, org/fee/payout |
| Odeme | PaymentsModule | Env fail-fast + go-live checklist |
| Gelir modeli | Var | Platform fee, plan limitleri, bakiye/payout |
| Client | Iyi | Consent, fee satırı, organizer başvuru, iade politikası |
| Dashboard | Iyi | Org profili, plan, bakiye, payout talebi |
| Admin | Iyi | Başvuru onay, plan atama, payout kuyruğu, fee raporu |
| Shared Packages | `@repo/sdk` | fetch + refresh; client `lib/sdk.ts` |
| Observability | Metrics + Sentry hook | `GET /api/v1/metrics`, Sentry DSN init |
| Infra / Prod | Staging compose | TLS notları, backup restore, SSO cookie docs |
| Testler | Kismi | Unit + CI API lint/typecheck |

---

## Tam ürün başarı kriterleri

1. Staging/prod ödeme smoke + SMTP bilet maili — doküman + env fail-fast
2. Siparişte platform fee + admin raporda toplam
3. Org plan limitleri yayın/oluşturmayı engeller
4. CONFIRMED → org bakiyesi; admin payout kapatır
5. Backup restore notu + Sentry DSN bağlanabilir
6. Seed şifreleri prod'da yok (checklist)

---

## Bilinen kalan borclar (Yıl 2+)

- White-label / custom domain / mobil app
- Otomatik Iyzico abonelik (şu an manuel plan atama)
- Plugin order lifecycle hooks

Seed kullanicilari (DEV ONLY): `admin@eventplatform.com` / `admin123` — production'da kullanmayin.
