# Go-Live Checklist

## Secrets / Env

- [ ] Prod `.env` seed şifreleri içermiyor
- [ ] `JWT_*` uzun ve unique
- [ ] Postgres / Redis güçlü şifre
- [ ] Ödeme + SMTP + CORS + URL’ler (bkz. [go-live-payments.md](./go-live-payments.md))

## Infra

- [ ] `docker compose -f docker-compose.prod.yml` build/up
- [ ] Nginx domain + TLS (Cloudflare veya Let’s Encrypt)
- [ ] Günlük backup cron: `infra/scripts/backup.sh` (restore satırı dosyada)
- [ ] Bir kez restore denemesi yapılmış
- [ ] `SENTRY_DSN` / `NEXT_PUBLIC_SENTRY_DSN` API + 3 Next app
- [ ] SSO: `COOKIE_DOMAIN` (bkz. [sso-cookie-domain.md](./sso-cookie-domain.md))
- [ ] Load smoke: `infra/scripts/load-smoke.sh`

## Staging

```bash
docker compose -f docker-compose.staging.yml up -d
```

Staging env: `.env.staging` (örnek: `.env.staging.example`).

## Ürün kapıları

- [ ] Event PUBLISHED için en az 1 aktif bilet tipi
- [ ] Checkout KVKK + mesafeli satış onayı zorunlu
- [ ] İade politikası sayfası yayında (`/refund-policy`)

## Rollback

1. Önceki image tag’e dön
2. Gerekirse son `pg_dump` restore
3. Ödeme webhook’larını geçici kapat / provider dashboard’dan pause
