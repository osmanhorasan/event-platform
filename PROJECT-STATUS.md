# EVENT PLATFORM - PROJE DURUM TAKIP

> Son Guncelleme: 20 Agustos 2026

---

## Genel Durum (dürüst skor)

| Bolum | Durum | Not |
|-------|-------|-----|
| Core Domain (API) | Guclu | Auth, events, orders, organizer/admin |
| Odeme | PaymentsModule | Iyzico/Stripe first-party; plugin stub'lar bagli degil |
| Client | Iyi | Public landing + gercek checkout initiate |
| Dashboard | Orta-iyi | Ticket CRUD, settings, order detail eklendi |
| Admin | Orta | CRUD + raporlar; plugin toggle runtime + DB |
| Shared Packages | Kismi | `@repo/ui` kullaniliyor; types/constants rename edildi, SDK stub |
| Plugin Runtime | Kismi | Discovery genisletildi; siparis hook'lari yok |
| Infra / Prod | Duzenlendi | Dockerfile path, nginx, gitignore, pnpm 10 |
| Testler | Kismi | Unit suite + e2e register assertion guncellendi |

---

## 20 Agustos 2026 — Plan uygulamasi (ozet)

- [x] PENDING soft-hold; `sold++` ve onay maili CONFIRMED'da
- [x] Client checkout → PaymentsModule; Iyzico verify; Stripe raw body
- [x] Public landing; RolesGuard delikleri; global throttle
- [x] Prod compose + nginx + .gitignore + CI pnpm 10
- [x] Dashboard ticket CRUD / settings / order detail / PDF API URL / refresh
- [x] Kupon indirim, Image relative, admin crash/nav, e2e
- [x] `@repo/types` rename; payments docs; PROJECT-STATUS guncellemesi

---

## Bilinen kalan borclar

- Plugin hook'larinin order lifecycle'a baglanmasi (bilinçli olarak donduruldu)
- Shared `@repo/sdk` / ortak SSO
- Gercek Prometheus metrics endpoint
- Seed sifreleri yalnizca gelistirme ortami icin

Seed kullanicilari (DEV ONLY): `admin@eventplatform.com` / `admin123` — production'da kullanmayin.
