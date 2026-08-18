# Event Platform

Premium etkinlik ve bilet satış platformu. Plugin-first SaaS mimarisi ile modüler ve genişletilebilir yapı.

## Teknolojiler

- **Backend**: NestJS 11 + Prisma + PostgreSQL + Redis
- **Frontend**: Next.js 15 (App Router) + React 19 + Tailwind CSS
- **Monorepo**: pnpm workspace + Turborepo
- **Plugin Sistemi**: Modüler ödeme, SMS, koltuk haritası eklentileri

## Hızlı Başlangıç

```bash
# 1. Bagimliliklari yukle
pnpm install

# 2. Docker servislerini baslat
docker compose up -d

# 3. Veritabani migration'larini uygula
cd apps/api && npx prisma migrate deploy && cd ../..

# 4. Veritabanini doldur (ornnek veriler)
bash infra/scripts/seed.sh

# 5. Tum uygulamalari baslat
pnpm dev
```

## Uygulamalar

| Uygulama | Port | Açıklama |
|----------|------|----------|
| API | 4000 | NestJS backend |
| Client | 3000 | Bilet satış frontend |
| Dashboard | 3001 | Organizatör paneli |
| Admin | 3002 | Admin paneli |
| Swagger | 4000/docs | API dokümantasyonu |

## Varsayılan Kullanıcılar

| Rol | E-posta | Şifre |
|-----|---------|-------|
| Admin | admin@eventplatform.com | admin123 |
| Organizatör | organizer@eventplatform.com | organizer123 |
| Müşteri | customer@eventplatform.com | customer123 |

## Plugin Sistemi

Her özellik plugin olarak paketlenir:

### Ödeme Pluginleri
- `payment-mock` - Test amaçlı (varsayılan)
- `payment-stripe` - Uluslararası ödeme
- `payment-iyzico` - Yerli ödeme (3D Secure)
- `payment-paytr` - Yerli ödeme (iframe)

### Koltuk Haritası Pluginleri
- `seatmap-basic` - Basit kategori bazlı
- `seatmap-venue` - Mekan + oturma planı

### Bildirim Pluginleri
- `email-smtp` - SMTP ile e-posta
- `sms-netgsm` - NetGSM SMS
- `sms-twilio` - Twilio SMS

## API Endpoint'leri

```
# Auth
POST   /api/v1/auth/register     - Kayıt
POST   /api/v1/auth/login        - Giriş
POST   /api/v1/auth/refresh      - Token yenileme
POST   /api/v1/auth/logout       - Çıkış
GET    /api/v1/auth/me           - Mevcut kullanıcı

# Events
GET    /api/v1/events            - Etkinlik listesi
GET    /api/v1/events/:id        - Etkinlik detay
POST   /api/v1/events            - Etkinlik oluşturma (organizer)
PUT    /api/v1/events/:id        - Etkinlik düzenleme
DELETE /api/v1/events/:id        - Etkinlik silme

# Orders
POST   /api/v1/orders            - Sipariş oluşturma
GET    /api/v1/orders            - Sipariş listesi
GET    /api/v1/orders/:id        - Sipariş detay

# Categories
GET    /api/v1/categories        - Kategori listesi

# Organizer
GET    /api/v1/organizer/dashboard - Dashboard
GET    /api/v1/organizer/events    - Etkinliklerim

# Admin
GET    /api/v1/admin/dashboard    - Admin dashboard
GET    /api/v1/admin/users        - Kullanıcı yönetimi
GET    /api/v1/admin/plugins      - Plugin yönetimi
```

## Proje Yapısı

```
event-platform/
├── apps/
│   ├── api/          # NestJS backend
│   ├── client/       # Bilet satış frontend
│   ├── dashboard/    # Organizatör paneli
│   └── admin/        # Admin paneli
├── packages/
│   ├── ui/           # Paylaşılan UI bileşenleri
│   ├── types/        # TypeScript type'ları
│   ├── constants/    # Sabitler
│   ├── validation/   # Zod schema'ları
│   └── utils/        # Yardımcı fonksiyonlar
├── plugins/
│   ├── _core/        # Plugin altyapısı
│   ├── payment-*     # Ödeme pluginleri
│   ├── seatmap-*     # Koltuk haritası pluginleri
│   ├── email-*       # E-posta pluginleri
│   └── sms-*         # SMS pluginleri
└── infra/
    ├── docker/       # Dockerfile'lar
    ├── nginx/        # Nginx konfigürasyonları
    └── scripts/      # Kurulum scriptleri
```

## Development

```bash
# Tum uygulamalari baslat
pnpm dev

# Sadece API
cd apps/api && pnpm run start:dev

# Sadece Client
cd apps/client && pnpm dev

# Build
pnpm build

# Lint
pnpm lint

# TypeCheck
pnpm typecheck
```

## Production

```bash
# Production docker-compose ile baslat
docker compose -f docker-compose.prod.yml up -d

# Veritabani yedegi
bash infra/scripts/backup.sh
```

## Lisans

MIT
