# IdeaGPT — Redis Environment Isolation Report

**Date:** 2026-12-26  
**Status:** **`FIXED LOCALLY`** *(not committed/pushed yet; requires PR/deploy to take effect on Render)*

## 1. All Redis Consumers Audited (`apps/api/app/`)

| File | Previous Behavior | Status After Local Fix |
|---|---|---|
| `apps/api/app/core/redis.py` | No namespace helpers | Added `get_redis_namespace()` + `namespaced_redis_key(category, key)` mapping `staging`/`preview` → `preview`, `production`/`prod` → `production`, `test` → `test`, default/empty → `development`. |
| `apps/api/app/services/cache_service.py` | `sha256("eval:...")` with no env prefix | Prefixed with `namespaced_redis_key("cache", digest)`. TTL, serialization, and fallback preserved. |
| `apps/api/app/core/rate_limit.py` | No env prefix | Uses SlowAPI's native `Limiter(key_prefix=get_rate_limit_key_prefix())` (`<env>:ratelimit`), preserving `rate_limit_key_func()` contract (`user:{id}` / `ip:{ip}`). |
| `apps/api/app/ai/gateway/evidence/cache.py` | Raw `os.getenv("REDIS_URL")`, `1s` timeout, `rescache:{key}` | Uses `normalize_redis_url(settings.REDIS_URL)`, `5.0s` timeout, and `namespaced_redis_key("rescache", key)`. |
| `apps/api/app/ai/gateway/security/admission_control.py` | Raw `os.getenv("REDIS_URL")`, `1s` timeout, `admit:{id}` | Uses `normalize_redis_url(settings.REDIS_URL)`, `5.0s` timeout, and `namespaced_redis_key("admit", id)`. |
| `apps/api/app/workers/celery_app.py` | Raw `os.getenv("REDIS_URL")` (unused on Render Free) | Documented; no separate Celery worker exists on Render Free. |

## 2. Token Revocation / Sessions

- IdeaGPT uses stateless Clerk RS256 JWT verification via JWKS (`app/core/security.py`). **No Redis-backed session/token revocation store exists** (`NOT APPLICABLE`).

## 3. Unit Tests Added

- `apps/api/tests/test_redis_env_isolation.py` (**4/4 passed**):
  - `test_redis_namespace_mapping`
  - `test_namespaced_redis_key_format`
  - `test_preview_and_production_cache_entries_are_isolated` (verifies TTLs `3600`/`7200` and zero cross-env leakage)
  - `test_preview_and_production_rate_limit_keys_are_isolated`

## 4. Can Existing Upstash `ideagpt-redis` Safely Serve Both Environments at ₹0?

**YES** — once these local changes are deployed to both Preview (`APP_ENV=staging` → `preview:*`) and Production (`APP_ENV=production` → `production:*`). Actual usage is only `40 / 500k` commands/month (`0.008%`) and `0 B / 250 MB` storage.
