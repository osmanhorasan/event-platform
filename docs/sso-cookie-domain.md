# SSO cookie domain

Cross-app refresh cookie sharing for `app.`, `dashboard.`, and `admin.` subdomains.

## Env

```bash
COOKIE_DOMAIN=.eventplatform.com
```

API sets `refreshToken` with `domain=COOKIE_DOMAIN`, `sameSite=lax`, `secure=true` in production.

## DNS / TLS

- `eventplatform.com` → client
- `dashboard.eventplatform.com` → dashboard
- `admin.eventplatform.com` → admin
- `api.eventplatform.com` → API

Nginx TLS: terminate at Cloudflare or Let's Encrypt certificates referenced from `infra/nginx/*.conf`.

## Notes

- Localhost: leave `COOKIE_DOMAIN` empty (host-only cookie, `sameSite=strict`).
- CORS must list all FE origins with `credentials: true`.
