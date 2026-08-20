# Monitoring (placeholder)

`prometheus.yml` currently scrapes the API **health** endpoint. That is not Prometheus metrics exposition.

To make this real later:
1. Expose `GET /api/v1/metrics` (Prometheus text format) from the API
2. Point `metrics_path` to `/api/v1/metrics`
3. Add redis_exporter / postgres_exporter sidecars instead of scraping DB ports directly

Until then, treat this folder as scaffolding only.
