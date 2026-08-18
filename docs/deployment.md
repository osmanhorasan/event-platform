# Deploy Rehberi

## Seçenekler

### 1. Docker Compose (Önerilen)

```bash
# Production docker-compose ile baslat
docker compose -f docker-compose.prod.yml up -d
```

### 2. Manuel Deploy

#### API

```bash
cd apps/api
pnpm install
pnpm run build
npx prisma migrate deploy
pnpm run start:prod
```

#### Client

```bash
cd apps/client
pnpm install
pnpm run build
pnpm run start
```

## Ortam Değişkenleri

Production'da `.env.prod` dosyası oluşturun:

```env
DATABASE_URL=postgresql://user:pass@host:5432/event_platform
REDIS_URL=redis://host:6379
JWT_ACCESS_SECRET=<guvenli-anahtar>
JWT_REFRESH_SECRET=<guvenli-anahtar>
APP_URL=https://event-platform.com
```

## SSL/TLS

Nginx ile SSL:

```nginx
server {
    listen 443 ssl;
    server_name event-platform.com;
    
    ssl_certificate /etc/letsencrypt/live/event-platform.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/event-platform.com/privkey.pem;
    
    # ... proxy ayarları
}
```

## CI/CD

### GitHub Actions

```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Deploy to server
        run: |
          ssh user@server "cd /app && git pull && docker compose -f docker-compose.prod.yml up -d --build"
```

## Monitoring

### Health Check

```bash
curl http://localhost:4000/api/v1/health
```

Response:
```json
{
  "status": "ok",
  "database": "connected",
  "redis": "connected",
  "service": "healthy"
}
```

### Logs

```bash
# Docker logs
docker compose logs -f api

# Nginx logs
docker compose logs -f nginx
```

## Backup

```bash
# Manuel backup
bash infra/scripts/backup.sh

# Otomatik backup (cron)
0 2 * * * /path/to/event-platform/infra/scripts/backup.sh
```

## Scaling

### Horizontal Scaling

```yaml
# docker-compose.prod.yml
services:
  api:
    deploy:
      replicas: 3
```

### Load Balancing

```nginx
upstream api_backend {
    least_conn;
    server api1:4000;
    server api2:4000;
    server api3:4000;
}
```

## Sorun Giderme

### API Yanıt Vermiyor

```bash
docker compose logs api
docker compose restart api
```

### Veritabanı Bağlantı Hatası

```bash
docker compose logs postgres
docker compose restart postgres
```

### Disk Alanı

```bash
docker system prune -a
docker volume prune
```
