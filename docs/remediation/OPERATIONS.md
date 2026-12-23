# Observability & Operations (Phase 12)

## 1. Verified Controls
- Structured JSON request logging (`apps/api/app/core/logging.py`) with `x-request-id`, trusted client IP resolution, latency (`process_time_ms`), `version`, and `git_sha` (preserved uncommitted changes).
- Separate health endpoints (`apps/api/app/main.py`):
  - Liveness: `/health/live` and `/api/health/live` (returns `status`, `service`, `version`, `git_sha`; no DB/vendor dependency).
  - Readiness: `/health/ready` and `/api/health/ready`.
  - DB diagnostics: protected by `verify_metrics_auth` (now using constant-time `hmac.compare_digest` for `METRICS_SCRAPE_TOKEN`).
- Prometheus metrics (`apps/api/app/core/metrics.py`): includes `ideagpt_ai_tasks` and `ideagpt_build_info` (`version`, `git_sha`, `app_env`).

## 2. Recommended Alerts (External Monitoring Setup)
- Elevated HTTP 5xx error rate (>1% over 5m).
- `/health/ready` failure >2 consecutive checks.
- AI provider failure / quota exhaustion spikes.
- PostgreSQL pool exhaustion or query timeouts (`statement_timeout` 30s).
- Redis unavailability affecting rate limiting.
