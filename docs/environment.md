# Çevresel Değişkenler

## .env Dosyası

```env
# Veritabani
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/event_platform?schema=public"

# Redis
REDIS_URL="redis://localhost:6379"

# JWT
JWT_ACCESS_SECRET="super-secret-access-key-please-change"
JWT_REFRESH_SECRET="super-secret-refresh-key-please-change"

# Uygulama
APP_URL="http://localhost:3000"
```

## Değişken Açıklamaları

### DATABASE_URL
PostgreSQL bağlantı URL'i.
```
postgresql://<kullanici>:<sifre>@<host>:<port>/<veritabani>?schema=public
```

### REDIS_URL
Redis bağlantı URL'i.
```
redis://<host>:<port>
```

### JWT_ACCESS_SECRET
Access token imzalama anahtarı. En az 10 karakter olmalı.

### JWT_REFRESH_SECRET
Refresh token imzalama anahtarı. En az 10 karakter olmalı.

### APP_URL
Uygulamanın açık URL'i (CORS için).

## Production Ortamı

Production'da bu değişkenlerin güçlü ve benzersiz değerler olmasına dikkat edin:

```bash
# Güçlü secret'lar oluştur
openssl rand -base64 32
```

## Docker Compose Ortam Değişkenleri

`docker-compose.prod.yml` dosyasında `.env` dosyasından değerler okunur:

```yaml
environment:
  DATABASE_URL: postgresql://${POSTGRES_USER}:${POSTGRES_PASSWORD}@postgres:5432/event_platform
```

## Next.js Ortam Değişkenleri

Frontend uygulamaları için `NEXT_PUBLIC_` ön ekli değişkenler:

| Değişken | Açıklama | Varsayılan |
|----------|----------|------------|
| NEXT_PUBLIC_API_URL | API URL'i | http://localhost:4000/api/v1 |
| NEXT_PUBLIC_CLIENT_URL | Client URL | http://localhost:3000 |
| NEXT_PUBLIC_DASHBOARD_URL | Dashboard URL | http://localhost:3001 |
| NEXT_PUBLIC_ADMIN_URL | Admin URL | http://localhost:3002 |
