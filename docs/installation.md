# Kurulum Rehberi

## Ön Koşullar

- Node.js 20+
- pnpm 10+
- Docker ve Docker Compose
- Git

## Adım Adım Kurulum

### 1. Depoyu Klonlayın

```bash
git clone <repo-url>
cd event-platform
```

### 2. Bağımlılıkları Yükleyin

```bash
pnpm install
```

### 3. Çevresel Değişkenleri Ayarlayın

```bash
cp .env.example .env
```

`.env` dosyasını düzenleyin:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/event_platform?schema=public"
REDIS_URL="redis://localhost:6379"
JWT_ACCESS_SECRET="guvenli-jwt-access-key-degistirin"
JWT_REFRESH_SECRET="guvenli-jwt-refresh-key-degistirin"
APP_URL="http://localhost:3000"
```

### 4. Docker Servislerini Başlatın

```bash
docker compose up -d
```

Bu komut PostgreSQL 16 ve Redis 7'yi başlatır.

### 5. Veritabanı Migration'larını Uygulayın

```bash
cd apps/api
npx prisma migrate deploy
cd ../..
```

### 6. Veritabanını Doldurun (İsteğe Bağlı)

```bash
bash infra/scripts/seed.sh
```

Bu script:
- 3 test kullanıcısı (admin, organizatör, müşteri) oluşturur
- 6 kategori ekler
- 3 mekan ekler
- 3 örnek etkinlik + bilet tipi ekler
- 1 kupon ekler

### 7. Uygulamaları Başlatın

```bash
pnpm dev
```

## Erişim Noktaları

| Uygulama | URL |
|----------|-----|
| Client (Bilet Satış) | http://localhost:3000 |
| Dashboard (Organizatör) | http://localhost:3001 |
| Admin Paneli | http://localhost:3002 |
| API | http://localhost:4000 |
| Swagger Docs | http://localhost:4000/docs |

## Test Kullanıcıları

| Rol | E-posta | Şifre |
|-----|---------|-------|
| Admin | admin@eventplatform.com | admin123 |
| Organizatör | organizer@eventplatform.com | organizer123 |
| Müşteri | customer@eventplatform.com | customer123 |

## Sorun Giderme

### PostgreSQL Bağlantı Hatası

```bash
docker compose logs postgres
```

Port zaten kullanımdaysa:
```bash
docker compose down
docker compose up -d
```

### Prisma Migration Hatası

```bash
cd apps/api
npx prisma migrate reset
npx prisma migrate deploy
```

### Node Modules Hatası

```bash
rm -rf node_modules apps/*/node_modules packages/*/node_modules
pnpm install
```
