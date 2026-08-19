# Event Platform API Changelog

Tum API degisiklikleri bu dosyada belgelenmektedir.

## [1.0.0] - 2026-08-19

### Guvenlik
- Refresh token httpOnly cookie ile tasinmadi (Secure, SameSite=Strict)
- Rate limiting eklendi (60/dk global, 5/dk auth endpointleri)
- Hesap kilitleme (5 basarisiz giris → 15dk kilit)
- Sifre gucu dogrulama (buyuk/kucuk harf, rakam, ozel karakter)
- Helmet ile security headers
- Body limit eklendi (1mb)

### E-posta
- Nodemailer tabanli email modulu
- Hoş geldin e-postasi
- Siparis onay e-postasi
- Sifre sifirlama e-postasi
- E-posta dogrulama e-postasi
- Etkinlik guncelleme e-postasi

### SEO
- robots.txt
- Dinamik sitemap (Next.js App Router)
- Open Graph & Twitter Card meta taglari
- JSON-LD structured data (Event, Organization, Breadcrumb)
- SSR etkinlik sayfalari (Server Component + generateMetadata)
- Dashboard/Admin noindex

### Veritabani
- Composite index'ler (Event/Order/TicketType/UserSession)
- Soft delete (tum modeller)
- Redis caching (events: 60s, categories: 300s)
- Connection pool (limit: 10)
- Saglik kontrolu endpointleri (/health/live, /health/ready)

### GDPR/KVKK
- Gizlilik politikasi sayfasi
- Kullanim sartlari sayfasi
- Cookie consent (Gerekli/Analitik/Pazarlama)
- Veri disa aktarma endpointi (GET /v1/user/export)
- Hesap silme endpointi (DELETE /v1/user/account)

### Monitoring
- Request ID (UUID) middleware
- Yapistirilmis JSON loglama
- Sentry placeholder (API + Client)
- Plausible Analytics

### API Mimarisi
- Sipariş timeout cron job (30dk → iptal)
- Webhook handling (Stripe, Iyzico placeholder)
- Fatura uretim servisi

### Frontend
- Global navbar (sticky, responsive hamburger)
- Footer (gizlilik, sartlar, iletisim)
- Skeleton loading
- Toast sistemi (sonner)
- Breadcrumb (Schema.org)
- Skip-to-content (a11y)
- next/image kullanimi
- Arama debouncing (300ms)
