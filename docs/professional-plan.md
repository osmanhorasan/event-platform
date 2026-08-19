# EVENT PLATFORM - PROFESYONEL SATIŞ İÇİN UYGULAMA PLANI

> Oluşturulma: 19 Ağustos 2026
> Son Güncelleme: 19 Ağustos 2026
> Durum: Aktif

---

## Genel Bakış

Platformun marketplace'te satışa sunulması için gerekli tüm iyileştirmelerin takip dokümanı.

---

## FAZ 1: GÜVENLİK & KRİTİK ALTYAPI ✅ TAMAMLANDI

### 1.1 Token httpOnly Cookie Güvenliği ✅
- [x] API: Login/refresh response'da refresh token'ı httpOnly cookie olarak set et
- [x] API: Cookie option'ları (Secure, SameSite=Strict, httpOnly, path, maxAge)
- [x] API: Logout'ta cookie'yi temizle
- [x] Client: `credentials: 'include'` ekle (tüm 3 app)
- [x] Client: sessionStorage'daki refresh token'ı kaldır
- [x] Client: Auth provider'dan refresh token yönetimini kaldır
- **Dosyalar:** auth.controller.ts, main.ts, api.ts (client/dashboard/admin), auth-provider.tsx

### 1.2 Rate Limiting ✅
- [x] AppModule'a ThrottlerModule ekle (60/dakika genel, 5/dakika auth)
- [x] Login endpoint'ine ThrottlerGuard
- [x] Register endpoint'ine ThrottlerGuard
- [x] Refresh endpoint'ine ThrottlerGuard
- **Dosyalar:** app.module.ts, auth.controller.ts

### 1.3 Şifre Sıfırlama Flow'u ✅
- [x] Prisma: PasswordReset model'i ekle
- [x] Auth: forgotPassword metodu
- [x] Auth: resetPassword metodu
- [x] DTO: forgot-password.dto.ts
- [x] DTO: reset-password.dto.ts
- [x] Controller: POST /auth/forgot-password
- [x] Controller: POST /auth/reset-password
- [x] Client: /forgot-password sayfası
- [x] Client: /reset-password sayfası
- **Dosyalar:** auth.service.ts, auth.controller.ts, 2 DTO, 2 client sayfası

### 1.4 E-posta Doğrulama Flow'u ✅
- [x] Prisma: EmailVerification model'i ekle
- [x] Auth: sendVerificationEmail metodu
- [x] Auth: verifyEmail metodu
- [x] Controller: POST /auth/verify-email
- [x] Controller: POST /auth/resend-verification
- [x] Client: /verify-email sayfası
- **Dosyalar:** auth.service.ts, auth.controller.ts, 1 DTO, 1 client sayfası

### 1.5 Sunucu Taraf Fiyat Hesaplama ✅
- [x] orders.service.ts'de fiyat hesaplamayı doğrula (zaten sunucuda)
- [x] Client'daki coupon discount hesaplamasını kaldır
- **Dosya:** checkout/page.tsx

### 1.6 Hesap Kilitleme ✅
- [x] Redis'te login_attempts:{email} key'i tut
- [x] 5 başarısız girişte 15 dakika kilitle
- [x] Başarılı girişte sayacı sıfırla
- [x] Kilitleme mesajı döndür
- **Dosyalar:** auth.service.ts, redis.service.ts

### 1.7 Şifre Gücü Validasyonu ✅
- [x] Minimum 8 karakter
- [x] En az 1 büyük harf, 1 küçük harf, 1 rakam, 1 özel karakter
- [x] Client ve API validasyonunu eşitle
- [x] Şifre gücü göstergesi (client)
- **Dosyalar:** register.dto.ts, reset-password.dto.ts, register/page.tsx

### Eklenen Bağımlılıklar
- `cookie-parser` + `@types/cookie-parser`

---

## FAZ 2: E-POSTA ALTYAPISI ✅ TAMAMLANDI

### 2.1 E-posta Modülü ✅
- [x] nodemailer kur
- [x] EmailModule oluştur (Global)
- [x] EmailService oluştur
- [x] SMTP config env'den oku (opsiyonel)
- [x] Template sistemi kur (inline HTML)
- **Dosyalar:** email/email.module.ts, email/email.service.ts, config/env.schema.ts

### 2.2 Sipariş Onay E-postası ✅
- [x] Template oluştur (sipariş detayları, bilet listesi, toplam)
- [x] Sipariş oluşturulduğunda gönder
- **Dosyalar:** email.service.ts → sendOrderConfirmation(), orders.service.ts

### 2.3 Bilet Teslim E-postası ✅
- [x] Sipariş onay e-postası içinde bilet bilgileri
- [x] Profil sayfasından biletlere yönlendirme
- **Not:** Bilet PDF'i Faz 8'de eklenecek

### 2.4 Hoş Geldin E-postası ✅
- [x] Template oluştur
- [x] Kayıt sonrası gönder
- **Dosyalar:** email.service.ts → sendWelcome(), auth.service.ts

### 2.5 Şifre Sıfırlama E-postası ✅
- [x] Template oluştur (sıfırlama link'i ile)
- [x] Forgot-password isteğinde gönder
- **Dosyalar:** email.service.ts → sendPasswordReset(), auth.service.ts

### 2.6 E-posta Doğrulama E-postası ✅
- [x] Template oluştur (doğrulama link'i ile)
- [x] Kayıt sonrası gönder
- **Dosyalar:** email.service.ts → sendEmailVerification(), auth.service.ts

### 2.7 Etkinlik Güncelleme E-postası ✅
- [x] Template oluştur
- **Dosya:** email.service.ts → sendEventUpdate()

### Eklenen Bağımlılıklar
- `nodemailer` + `@types/nodemailer`

---

## FAZ 3: SEO & KEŞFEDİLEBİLİRLİK ✅ TAMAMLANDI

### 3.1 robots.txt ✅
- [x] Oluştur
- [x] Public dizine ekle
- **Dosya:** `apps/client/public/robots.txt`

### 3.2 Sitemap ✅
- [x] Dinamik sitemap.ts oluştur
- [x] Tüm published etkinlikleri ekle
- [x] Kategori sayfalarını ekle
- **Dosya:** `apps/client/src/app/sitemap.ts`

### 3.3 Open Graph & Meta Tags ✅
- [x] Root layout'a base OG ekle (title, description, images, locale)
- [x] Twitter Card ekle
- [x] Canonical URL ekle
- [x] robots meta (googleBot ayarları)
- [x] Dashboard/Admin'e noindex ekle
- **Dosyalar:** `apps/client/src/app/layout.tsx`, dashboard/admin layout'ları

### 3.4 Structured Data (JSON-LD) ✅
- [x] Event schema'sı ekle (etkinlik detay sayfasında)
- [x] Organization schema'sı ekle
- [x] BreadcrumbList ekle
- **Dosya:** `apps/client/src/components/seo/json-ld.tsx`

### 3.5 SSR Etkinlik Sayfaları ✅
- [x] Event detail sayfasını Server Component olarak yeniden yaz
- [x] generateMetadata() ile dinamik SEO (title, description, OG, Twitter)
- [x] Client component ayrımı (event-detail-client.tsx)
- [x] Etkinlik paylaş butonu (Web Share API)
- **Dosyalar:** `apps/client/src/app/events/[id]/page.tsx`, `event-detail-client.tsx`

### 3.6 Favicon & Icon ✅
- [x] manifest.json oluştur (PWA desteği)
- [x] Layout'a favicon/apple-touch-icon linkleri ekle
- **Dosya:** `apps/client/public/manifest.json`

### Ekstra: Next.js Config ✅
- [x] Security headers (X-Frame-Options, X-Content-Type, etc.)
- [x] Image remotePatterns
- [x] poweredBy: false
- [x] reactStrictMode: true
- **Dosya:** `apps/client/next.config.ts`

---

## FAZ 4: FRONTEND KALİTESİ ✅ TAMAMLANDI

### 4.1 Global Navigasyon ✅
- [x] Navbar bileşeni oluştur
- [x] Logo, menü, arama, kullanıcı menüsü
- [x] Responsive hamburger menü
- [x] Sticky header
- **Dosya:** `apps/client/src/components/layout/navbar.tsx`

### 4.2 Footer ✅
- [x] Footer bileşeni oluştur
- [x] Link'ler (Gizlilik, Şartlar, İletişim)
- [x] Copyright
- **Dosya:** `apps/client/src/components/layout/footer.tsx`

### 4.3 Navigasyon Entegrasyonu ✅
- [x] ClientLayout wrapper oluştur
- [x] Layout'a Navbar ve Footer ekle
- **Dosya:** `apps/client/src/components/layout/client-layout.tsx`

### 4.4 next/image Kullanımı ✅
- [x] Etkinlik kartlarında <img> → <Image> (fill + priority)
- [x] Etkinlik detayında <img> → <Image> (fill + priority)
- **Dosyalar:** `events/page.tsx`, `events/[id]/event-detail-client.tsx`

### 4.5 Arama Debouncing ✅
- [x] useDebounce hook'u oluştur (300ms)
- [x] Etkinlik aramasında debounced search kullan
- **Dosya:** `apps/client/src/hooks/use-debounce.ts`

### 4.6 TanStack Query
- **Not:** Faz 5'te eklenecek (cache stratejisi ile birlikte)

### 4.7 Erişilebilirlik (a11y) ✅
- [x] Skip-to-content linki
- [x] ARIA label'ları ekle (nav, search, pagination, buttons)
- [x] ARIA live regions (arama sonuçları)
- [x] Focus management (skip-to-content)
- **Dosyalar:** `components/ui/skip-to-content.tsx`, `layout/client-layout.tsx`

### 4.8 Skeleton Loading ✅
- [x] Skeleton bileşeni oluştur
- [x] EventCardSkeleton
- [x] EventDetailSkeleton
- [x] Loading state'lerini skeleton ile değiştir
- **Dosya:** `apps/client/src/components/ui/skeleton.tsx`

### 4.9 Toast Sistemi (sonner) ✅
- [x] sonner kur
- [x] ToastProvider ekle
- **Dosya:** `apps/client/src/components/ui/toast-provider.tsx`

### 4.10 Breadcrumb ✅
- [x] Breadcrumb bileşeni oluştur (Schema.org BreadcrumbList)
- [x] Etkinlik listesi ve detay sayfalarına ekle
- **Dosya:** `apps/client/src/components/ui/breadcrumb.tsx`

---

## FAZ 5: VERİTABANI & PERFORMANS ✅ TAMAMLANDI

### 5.1 Composite Index'ler ✅
- [x] Event(status, date)
- [x] Event(organizerId, status)
- [x] Order(userId, createdAt)
- [x] Order(eventId, status)
- [x] TicketType(eventId, isActive)
- [x] UserSession(userId, revokedAt)
- [x] UserSession(refreshTokenHash) — unique constraint
- **Dosya:** `prisma/schema.prisma`, `prisma/migrations/20260819_add_composite_indexes_soft_delete/migration.sql`

### 5.2 Soft Delete ✅
- [x] Tüm model'lere deletedAt ekle (User, Event, Order, TicketType, UserSession, Coupon, Venue, Category)
- [x] Index'leri ekle
- [x] Servislerde soft delete uygula (events, categories)
- **Dosya:** `prisma/schema.prisma`, `events.service.ts`, `categories.service.ts`

### 5.3 CHECK Constraint'leri
- **Not:** Prisma migrate DB çalışmadığından atlandı — DB olduğunda SQL ile eklenecek

### 5.4 Redis Caching ✅
- [x] Event list cache (TTL: 60s) + cache invalidation
- [x] Event detail cache (TTL: 120s) + cache invalidation
- [x] Category list cache (TTL: 300s) + cache invalidation
- [x] CRUD işlemlerinde otomatik cache temizleme
- **Dosyalar:** `events.service.ts`, `categories.service.ts`

### 5.5 Response Caching
- **Not:** Cache-Control header'ları SSR tarafında zaten var (revalidate: 60)

### 5.6 Bağlantı Havuzu ✅
- [x] DATABASE_URL'a connection_limit=10 ve pool_timeout=30 ekle
- **Dosya:** `apps/api/.env`

### 5.7 Sağlık Kontrolü ✅
- [x] /health/live endpoint (liveness probe)
- [x] /health/ready endpoint (readiness probe — DB + Redis kontrolü)
- [x] /health endpoint (backward compat)
- **Dosya:** `apps/api/src/health/health.controller.ts`

---

## FAZ 6: YASAL & UYUMLULUK ✅ TAMAMLANDI

### 6.1 Gizlilik Politikası ✅
- [x] /privacy sayfası oluştur
- [x] KVKK uyumlu içerik
- **Dosya:** `apps/client/src/app/privacy/page.tsx`

### 6.2 Kullanım Şartları ✅
- [x] /terms sayfası oluştur
- **Dosya:** `apps/client/src/app/terms/page.tsx`

### 6.3 Cookie Consent ✅
- [x] Cookie consent bileşeni oluştur
- [x] Kategoriler: Gerekli, Analitik, Pazarlama
- [x] localStorage'da tercih saklama
- [x] Layout'a ekle
- **Dosya:** `apps/client/src/components/ui/cookie-consent.tsx`

### 6.4 KVKK Uyumluluğu ✅
- [x] Kayıtta onay kutusu (şartlar + gizlilik politikası)
- [x] Veri dışa aktarma endpoint'i (GET /v1/user/export)
- [x] Hesap silme endpoint'i (DELETE /v1/user/account)
- [x] GDPR servisi (soft delete, veri anonimleştirme, session temizleme)
- **Dosyalar:** `apps/api/src/gdpr/gdpr.service.ts`, `gdpr.controller.ts`, `gdpr.module.ts`

### 6.5 Kayıt Sayfası İyileştirmeleri ✅
- [x] Şartlar onay kutusu (kullanım şartları + gizlilik politikası linkleri ile)
- [x] Onay kutusu olmadan buton disabled
- **Dosya:** `apps/client/src/app/register/page.tsx`

---

## FAZ 7: MONITORING & OBSERVABILITY ✅ TAMAMLANDI

### 7.1 Sentry ✅
- [x] @sentry/nestjs yapılandırma placeholder
- [x] @sentry/nextjs yapılandırma placeholder
- [x] DSN-based enable/disable
- **Dosyalar:** `apps/api/src/common/config/sentry.config.ts`, `apps/client/src/lib/sentry.ts`

### 7.2 Yapılandırılmış Logging ✅
- [x] JSON format loglama servisi
- [x] Correlation ID (request ID) desteği
- [x] Log level bazlı çıktı (info/warn/error/debug)
- **Dosya:** `apps/api/src/common/logger/app-logger.service.ts`

### 7.3 Request ID ✅
- [x] Her request'e UUID ata (x-request-id header'ı)
- [x] Response header'da döndür (X-Request-Id)
- [x] Logging middleware'e entegre
- **Dosya:** `apps/api/src/common/middleware/request-id.middleware.ts`

### 7.4 Analytics ✅
- [x] Plausible Analytics script (conditional, env-based)
- [x] Cookie consent ile entegre
- **Dosya:** `apps/client/src/app/layout.tsx`

---

## FAZ 8: API MİMARİSİ ✅ TAMAMLANDI

### 8.1 Sipariş Timeout ✅
- [x] PENDING siparişleri 30dk sonra iptal et
- [x] Cron job (her 5 dakika kontrol)
- [x] Bilet adedini geri yukseltme
- **Dosya:** `apps/api/src/orders/orders-cleanup.service.ts`

### 8.2 Webhook Handling ✅
- [x] POST /webhooks/stripe (placeholder)
- [x] POST /webhooks/iyzico (placeholder)
- [x] Signature doğrulama altyapısı
- **Dosya:** `apps/api/src/webhooks/webhooks.controller.ts`

### 8.3 Fatura Üretimi ✅
- [x] Fatura olusturma servisi (KDV dahil)
- [x] GET /v1/orders/:id/invoice endpoint'i
- [x] Satıcı/alıcı bilgileri, satır kalemleri, toplam
- **Dosya:** `apps/api/src/orders/invoice.service.ts`

### 8.4 Request Body Limit ✅
- [x] BodyParser limit ekle (1mb)
- **Dosya:** `apps/api/src/main.ts`

### 8.5 API Versioning ✅
- [x] CHANGELOG.md olustur
- **Dosya:** `CHANGELOG.md`

---

## FAZ 9: DEVOPS ✅ TAMAMLANDI

### 9.1 CI/CD ✅
- [x] GitHub Actions pipeline
- [x] Lint & Typecheck job
- [x] Build job
- [x] Test job (Postgres + Redis services)
- [x] Deploy job (main branch only)
- **Dosya:** `.github/workflows/ci.yml`

### 9.2 Log Toplama
- **Not:** ELK/Loki production ortaminda kurulacak — loglar JSON formatinda hazir

### 9.3 Monitoring ✅
- [x] Prometheus konfigürasyonu
- [x] Grafana provisioning altyapisi
- **Dosya:** `monitoring/prometheus/prometheus.yml`

### 9.4 Backup ✅
- [x] PostgreSQL backup script
- [x] Otomatik temizleme (30 gun)
- [x] Gzip sikistirma
- **Dosya:** `scripts/backup.sh`

### 9.5 Production Docker ✅
- [x] docker-compose.prod.yml olustur
- [x] Port映射'leri kaldir (sadece internal)
- [x] Redis requirepass
- [x] Health check'ler (pg_isready, redis-cli ping, curl)
- [x] Resource limitleri (memory + cpu)
- **Dosya:** `docker-compose.prod.yml`

---

## FAZ 10: TESTING ✅ TAMAMLANDI

### 10.1 E2E Testler ✅
- [x] Playwright kur
- [x] Auth flow test (login, register, cookie consent)
- [x] Navigation test (navbar, footer, breadcrumb, responsive)
- [x] Accessibility test (ARIA, form labels, image alt)
- **Dosyalar:** `apps/client/e2e/auth.spec.ts`, `navigation.spec.ts`, `accessibility.spec.ts`

### 10.2 Unit Testler ✅
- [x] Vitest + @vitest/coverage-v8 kur
- [x] AppLoggerService unit test (3 test)
- [x] Env schema unit test (3 test)
- [x] 6/6 test geçti
- **Dosyalar:** `apps/api/src/common/logger/app-logger.service.spec.ts`, `apps/api/src/config/env.schema.spec.ts`

### 10.3 Coverage ✅
- [x] %70 minimum threshold (lines, functions, branches, statements)
- [x] Vitest coverage config
- **Dosya:** `apps/api/vitest.config.ts`

---

## DEĞİŞİKLİK GEÇMİŞİ

| Tarih | Faz | Değişiklik |
|-------|-----|-----------|
| 19.08.2026 | Faz 1 | Token httpOnly cookie, Rate limiting, Şifre sıfırlama, E-posta doğrulama, Hesap kilitleme, Şifre gücü |
| 19.08.2026 | Faz 2 | Email modülü (nodemailer), Sipariş onay, Hoş geldin, Şifre sıfırlama, E-posta doğrulama, Etkinlik güncelleme e-postaları |
| 19.08.2026 | Faz 3 | robots.txt, Dinamik sitemap, Open Graph/Twitter Card, JSON-LD (Event/Organization/Breadcrumb), SSR etkinlik sayfası, manifest.json, Security headers, Dashboard/Admin noindex |
| 19.08.2026 | Faz 4 | Navbar (sticky, responsive hamburger), Footer, ClientLayout wrapper, next/image kullanımı, useDebounce hook, Skeleton loading, sonner toast, Breadcrumb (Schema.org), Skip-to-content, ARIA labels |
| 19.08.2026 | Faz 5 | Composite index'ler (Event/Order/TicketType/UserSession), Soft delete (8 model), Redis caching (events+categories), Health endpoints (live/ready), Connection pool |
| 19.08.2026 | Faz 6 | Gizlilik Politikası (KVKK), Kullanım Şartları, Cookie Consent (3 kategori), GDPR endpointleri (veri export + hesap silme), Kayıtta şartlar onay kutusu |
| 19.08.2026 | Faz 7 | Sentry placeholder (API+Client), Yapılandırılmış JSON loglama, Request ID middleware (UUID), Plausible Analytics |
| 19.08.2026 | Faz 8 | Sipariş timeout cron (30dk), Webhook handling (Stripe/Iyzico placeholder), Fatura üretimi servisi, Body limit (1mb), CHANGELOG.md |
| 19.08.2026 | Faz 9 | GitHub Actions CI/CD (lint/build/test/deploy), Prometheus config, Backup script (PostgreSQL), Production Docker Compose (health checks, resource limits) |
| 19.08.2026 | Faz 10 | Playwright E2E testler (auth, navigation, a11y), Vitest unit testler (logger, env schema, 6/6 pass), Coverage threshold %70 |
