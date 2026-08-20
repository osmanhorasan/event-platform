# Event Platform SaaS - İş Planı

**Tarih:** 19 Ağustos 2026
**Versiyon:** 1.0
**Durum:** Onaylandı

---

## 1. Executive Summary

**Event Platform** — Türkiye pazarına odaklı, multi-tenant B2B2C etkinlik biletleme SaaS platformu.

| Metrik | Değer |
|--------|-------|
| **Pazar** | Türkiye etkinlik biletleme (~₺5-8M/yıl GMV potansiyeli) |
| **Model** | SaaS (abonelik + işlem komisyonu) |
| **Teknoloji** | NestJS + Next.js 15 + PostgreSQL + Redis |
| **Durum** | MVP core complete; P0 production blockers addressed 20 Aug 2026 (payments, authz, landing, deploy paths). Remaining: plugin hooks, shared SDK, real metrics |

---

## 2. Product Overview

### Core Features (Implemented)
| Modül | Açıklama |
|-------|----------|
| **Event Management** | CRUD, draft/publish, featured, kategoriler, venue, bilet tipleri |
| **Ticketing** | Çoklu bilet tipi, fiyat/kapasite, satış takibi, QR bilet |
| **Orders & Payments** | Sepet, kupon, sipariş; **PaymentsModule (Iyzico/Stripe)** resmi yol |
| **User System** | JWT auth, httpOnly cookie, hesap kilitleme, GDPR |
| **Organizer Dashboard** | Etkinlik CRUD, bilet tipi UI, satış raporları |
| **Admin Panel** | Kullanıcı/etkinlik onayı, plugin DB toggle + runtime activate |
| **Email & Notifications** | Templates, SMTP-ready |

### Technical Differentiators
- **Security-first:** httpOnly cookies, rate limiting, account lockout, argon2 hash
- **SEO-ready:** SSR event pages, JSON-LD, sitemap, OG/Twitter cards
- **Observable:** Request ID, structured JSON logs, health endpoints, Prometheus metrics
- **Compliant:** KVKK/GDPR (export, delete, consent), cookie consent (3 kategori)
- **Scalable:** Redis caching (multi-layer), composite indexes, soft delete, cron cleanup

---

## 3. Market Analysis

### TAM / SAM / SOM (Türkiye)
| Segment | Değer | Not |
|---------|-------|-----|
| **TAM** | ₺2-3B/yıl | Tüm etkinlik biletleme pazarı (Biletix, BuGece, Passo vb.) |
| **SAM** | ₺200-400M/yıl | Küçük/orta ölçek organizatörler, niche etkinlikler, yeni girişimler |
| **SOM (Yıl 1-2)** | ₺5-15M GMV | 50-100 organizatör, 200-500 etkinlik/yıl |

### Competitive Landscape
| Rakip | Güçlü Yön | Zayıf Yön | Fırsatımız |
|-------|-----------|-----------|------------|
| **Biletix/Paribu** | Marka, büyük venue'ler | Yüksek komisyon, kapalı API, yavaş onboarding | Self-serve, düşük komisyon, API-first |
| **BuGece/Eventbrite** | Uluslararası, mobil app | Türkiye'lere odaklı değil, TRY destek zayıf | Lokal odaklı, TRY/İyzico/Stripe TR |
| **Küçük çözümler** | Ucuz | Güvenlik/SEO/Compliance eksik | Enterprise-grade altyapı |

### Target Customer Profiles
1. **Micro-organizatör** (yıl 1-5 etkinlik, 50-500 bilet) → Self-serve SaaS
2. **Kurumsal/Kültür merkezi** (yıl 10-50 etkinlik) → Dashboard + raporlar
3. **Festival/Conference** (yüksek hacim) → API entegrasyonu, white-label

---

## 4. Business Model

### Revenue Streams
| Stream | Pricing | Not |
|--------|---------|-----|
| **Platform Fee** | %3-5 + ₺2-3/bilet | Bilet fiyatına eklenir (pass-through) |
| **SaaS Subscription** | ₺299-999/ay | Organizatör planlarına göre (starter/pro/enterprise) |
| **Payment Gateway** | %1-1.5 üstünde | Stripe/İyzico mark-up (opsiyonel) |
| **Add-ons** | ₺99-499/ay | White-label, custom domain, SMS, advanced analytics |

### Unit Economics (Tahmini)
| Metrik | Değer |
|--------|-------|
| **AOV** (Ortalama Sipariş) | ₺150-300 |
| **Take Rate** | %4-6 (platform + payment) |
| **Revenue/Transaction** | ₺6-18 |
| **CAC** (Pazarlama + Satış) | ₺500-1500 |
| **LTV** (12 ay retention) | ₺2000-5000 |
| **LTV/CAC** | 3-5x |

---

## 5. Technical Architecture Summary

```
┌─────────────────────────────────────────────────────────┐
│                     CLIENT APPS                          │
│  Next.js 15 (App Router)  │  Dashboard  │  Admin        │
└──────────────┬──────────────┬──────────────┬────────────┘
               │              │              │
               ▼              ▼              ▼
┌─────────────────────────────────────────────────────────┐
│                    API GATEWAY (NestJS)                  │
│  Auth │ Events │ Orders │ Tickets │ Users │ Webhooks    │
└──────────────┬──────────────────────────────────────────┘
               │
     ┌─────────┴─────────┐
     ▼                   ▼
┌─────────┐        ┌─────────┐
│PostgreSQL│        │  Redis  │
│(Primary) │        │(Cache/  │
│+Prisma  │        │ Session)│
└─────────┘        └─────────┘
```

### Key Technical Decisions
| Decision | Rationale |
|----------|-----------|
| **Monorepo (pnpm workspaces)** | Shared types, atomic commits, easy refactoring |
| **NestJS + Prisma** | Type-safe DB, modular architecture, enterprise patterns |
| **Next.js 15 App Router** | SSR/SSG hybrid, SEO-first, React 19 ready |
| **httpOnly Cookie Auth** | XSS koruması, CSRF via SameSite=Strict |
| **Redis Multi-layer** | Session store, rate limit, API cache (TTL 60-300s) |
| **Soft Delete Everywhere** | GDPR compliance, audit trail, recovery |

---

## 6. Go-to-Market Strategy

### Phase 1: Launch (Ay 1-3)
| Aksiyon | KPI |
|---------|-----|
| Beta program (10-15 organizatör) | 50+ etkinlik, 1000+ bilet |
| İyzico/Stripe TR entegrasyonu canlı | %100 ödeme başarısı |
| SEO content (blog, rehberler) | Organik trafik %20/ay artış |
| Referral programı | Organizatör başına 1 yeni kayıt |

### Phase 2: Growth (Ay 4-12)
| Kanal | Bütçe | Hedef |
|-------|-------|-------|
| **Content/SEO** | ₺15K/ay | 10K organik ziyaret/ay |
| **Partnerships** (üniversiteler, kültür merkezleri) | ₺10K/ay | 20 yeni organizatör/ay |
| **Paid Ads** (Google/Meta) | ₺30K/ay | CAC < ₺1000 |
| **Email/Outbound** | ₺5K/ay | 30 demo/ay |

### Phase 3: Scale (Yıl 2+)
- White-label / API marketplace
- Mobile app (React Native / Expo)
- Multi-currency / multi-lang
- Enterprise sales team

---

## 7. Financial Projections (3-Year)

| Yıl | Organizatör | Etkinlik/Yıl | GMV | Revenue | Team | Burn Rate |
|-----|-------------|--------------|-----|---------|------|-----------|
| **Yıl 1** | 50 | 200 | ₺5M | ₺250K | 3-4 | ₺15K/ay |
| **Yıl 2** | 200 | 800 | ₺25M | ₺1.2M | 8-10 | ₺80K/ay |
| **Yıl 3** | 500 | 2000 | ₺75M | ₺3.5M | 15-20 | ₺200K/ay |

**Assumptions:** %5 take rate, %15 aylık churn, %20 upsell, organik büyüme %15/ay.

### Funding Need
| Stage | Amount | Use of Funds |
|-------|--------|--------------|
| **Pre-seed** | $50-100K | Core team (2 dev + 1 growth), infra, legal |
| **Seed** | $300-500K | Growth team, marketing, enterprise features |
| **Series A** | $1.5-2M | Scale, new markets, mobile app |

---

## 8. Product Roadmap (Next 12 Months)

| Quarter | Priority Features |
|---------|-------------------|
| **Q1** | İyzico/Stripe TR canlı, PDF bilet/QR, organizer dashboard tamamla |
| **Q2** | Admin panel tam yetkili, advanced analytics, multi-currency |
| **Q3** | White-label, custom domain, API marketplace, webhook retry |
| **Q4** | Mobile app (PWA → native), SMS/WhatsApp entegrasyonu, AI pricing |

### Technical Debt (Parallel)
- Dashboard/Admin TS path alias fix
- Test coverage %70+ (API unit + E2E)
- Load testing (k6), chaos engineering
- Backup/restore drill, DR plan

---

## 9. Risk Analysis

| Risk | Etki | Olasılık | Mitigation |
|------|------|----------|------------|
| **Payment gateway reddi** | Yüksek | Orta | İyzico + Stripe dual, manuel onboarding fallback |
| **Büyük rakip fiyat savaşı** | Orta | Yüksek | Niche odaklı, value-add features, switching cost |
| **GDPR/KVKK cezası** | Yüksek | Düşük | Compliance built-in, legal review, DPO danışman |
| **Teknik borç / performans** | Orta | Orta | Observability, load test, %70 coverage gate |
| **Organizatör churn** | Yüksek | Orta | Onboarding wizard, success metrics, proactive support |

---

## 10. Team & Hiring Plan

| Role | Yıl 1 | Yıl 2 | Yıl 3 |
|------|-------|-------|-------|
| **Founder/CEO** | 1 | 1 | 1 |
| **CTO/Lead Dev** | 1 | 1 | 1 |
| **Backend Dev** | 1 | 2 | 4 |
| **Frontend Dev** | 1 | 2 | 3 |
| **Growth/Marketing** | 0.5 (freelance) | 1 | 3 |
| **Customer Success** | 0 | 1 | 3 |
| **DevOps/SRE** | 0 | 0.5 | 1 |
| **Sales (Enterprise)** | 0 | 0 | 2 |

---

## 11. Karar Noktaları (Açık)

1. **Pricing:** `%3-5 + ₺2/bilet` mi, yoksa flat `₺X/bilet` mi? (Rakip: Biletix ~%10, Eventbrite ~%6.5+$1)
2. **Payment:** Sadece İyzico mu, yoksa Stripe TR + İyzico dual mı? (Stripe TR henüz limited beta)
3. **White-label:** Yıl 1'de mi, Yıl 2'de mi? (Enterprise pipeline varsa erken)
4. **Funding:** Bootstrapped mı, yoksa pre-seed mi? (MRR $10K+ iken seed)
5. **Mobile:** PWA yeterli mi, native app gerekli mi? (Organizatör app vs. Müşteri app)

---

## 12. Mevcut Teknik Durum (19.08.2026)

### Tamamlanan (10/10 Faz)
| Faz | Açıklama |
|-----|----------|
| **Faz 1** | Güvenlik: httpOnly cookie, rate limit, şifre sıfırlama, e-posta doğrulama, hesap kilitleme, şifre gücü |
| **Faz 2** | E-posta: Nodemailer, 5 template (hoş geldin, sipariş onay, şifre sıfırlama, doğrulama, etkinlik güncelleme) |
| **Faz 3** | SEO: robots.txt, sitemap, OG/Twitter, JSON-LD, SSR event pages, manifest.json, security headers |
| **Faz 4** | Frontend: Navbar, Footer, next/image, useDebounce, Skeleton, sonner toast, Breadcrumb, a11y |
| **Faz 5** | DB: Composite index, soft delete (8 model), Redis cache, health endpoints, connection pool |
| **Faz 6** | Legal: Gizlilik/Şartlar sayfaları, Cookie Consent (3 kategori), GDPR endpoint (export/delete) |
| **Faz 7** | Monitoring: Request ID, JSON logs, Sentry placeholder, Plausible Analytics |
| **Faz 8** | API: Sipariş timeout cron, webhook handling, fatura servisi, body limit, CHANGELOG |
| **Faz 9** | DevOps: GitHub Actions CI/CD, Prometheus config, backup script, prod Docker Compose |
| **Faz 10** | Testing: Playwright E2E, Vitest unit (6/6 pass), coverage %70 threshold |

### Test & Kalite
- **TypeScript:** Client 0 hata ✅, API: sadece önceden var olan 2 hata
- **Unit tests:** 6/6 geçti ✅
- **Migration:** `prisma migrate deploy` başarıyla uygulandı ✅
- **Seed:** 5 etkinlik, 3 kullanıcı, bilet tipleri, kuponlar yüklendi ✅

### Eksik / Sonraki Adımlar
| Öncelik | Görev |
|--------|-------|
| **Yüksek** | İyzico/Stripe TR entegrasyonu, PDF bilet/QR kod |
| **Yüksek** | Organizatör Dashboard tam işlevsel, Admin panel |
| **Orta** | E-posta production SMTP, queue (BullMQ) |
| **Orta** | Dashboard/Admin TS path alias fix |
| **Orta** | E2E test CI entegrasyonu, coverage artır |
| **Düşük** | Sentry DSN, Plausible domain, i18n |

---

*Bu belge `docs/business-plan.md` olarak kaydedilmiştir.*