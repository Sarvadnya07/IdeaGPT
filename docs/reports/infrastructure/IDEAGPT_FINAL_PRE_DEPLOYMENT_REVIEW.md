# IdeaGPT — Final Pre-Deployment Review

**Date:** 2026-12-26  
**Mode:** Strictly read-only review. **Zero code changes, commits, pushes, provisioning, or cloud edits.**  
**Git Baseline:** Branch `fix/ghcr-oci-label`, `HEAD` = `6588523aebfe53eb0ac6dfb51eb4a72db6e8fb62`, `stash@{0}` intact.

---

## 1. Redis Implementation Audit (`git diff` Verified)

- **All 4 active Redis consumers modified cleanly (zero overlap with unrelated files):**
  1. `apps/api/app/core/redis.py`: adds `get_redis_namespace()` (`preview`, `production`, `test`, `development`) and `namespaced_redis_key(category, key)`.
  2. `apps/api/app/services/cache_service.py`: prefixes deterministic SHA-256 digest with `namespaced_redis_key("cache", digest)`. Serialization & TTL (`ex=expire_seconds`) unchanged.
  3. `apps/api/app/core/rate_limit.py`: passes `key_prefix=get_rate_limit_key_prefix()` (`<env>:ratelimit`) to SlowAPI's native `Limiter(...)`, preserving `rate_limit_key_func()` contract (`user:{id}` / `ip:{ip}`).
  4. `apps/api/app/ai/gateway/evidence/cache.py`: uses `normalize_redis_url(settings.REDIS_URL)`, `5.0s` timeouts, and `namespaced_redis_key("rescache", key)` for both `get` and `set`.
  5. `apps/api/app/ai/gateway/security/admission_control.py`: uses `normalize_redis_url(settings.REDIS_URL)`, `5.0s` timeouts, and `namespaced_redis_key("admit", ticket_id)` for `set`, `get`, and `delete`.
- **Uncovered consumer:** `apps/api/app/workers/celery_app.py` still uses raw `os.getenv("REDIS_URL")` (unused on Render Free; no worker dyno).
- **Test coverage gap (honest disclosure):** `apps/api/tests/test_redis_env_isolation.py` proves isolation for `EvaluationCacheManager` and `get_rate_limit_key_prefix()`, **but lacks dedicated unit tests for `ResearchCacheService`, `AdmissionController`, and a live Redis SlowAPI `key_prefix` round-trip**.
- **Token revocation / sessions:** Stateless Clerk RS256 JWT via JWKS; no Redis session/revocation store exists (`NOT APPLICABLE`).

---

## 2. PostgreSQL Schema & Role Security Audit

- **`apps/api/app/core/database.py` & `apps/api/alembic/env.py`:** Currently target default `public` schema without explicit `search_path`, `version_table_schema`, or separate Preview/Production PostgreSQL roles.
- **Role / Grant / Default-Privilege Isolation:** **`NOT VERIFIED`** (not yet created or tested in Supabase `IdeaGPT` `nvsxsiyowdfwuzfmmbvb`).
- **Migration safety:** `apps/api/Dockerfile:42` does **not** auto-run `alembic upgrade head` on boot (`CONFIRMED`).

---

## 3. Render Free-Tier Feasibility

- **Last verified snapshot (`2026-12-26T01:23+05:30`):** `13.83 / 750` free instance hours used (`736.17` remaining), `3 / 25` services, `5 MB / 5 GB` bandwidth (`ideagpt-api-preview`, `smartcare-ai-backend`, `newslens-api`).
- **Feasibility:** Both `ideagpt-api-preview` and `ideagpt-api-prod` **can** run at ₹0 *if* idle services sleep (15-min timeout, ~1-min cold start) so combined active runtime stays under `750 hrs/mo`. If all free services stay continuously active, the shared pool is exhausted mid-month.

---

## 4. Git Preservation & Change Inventory

- **Branch / HEAD:** `fix/ghcr-oci-label` / `6588523aebfe53eb0ac6dfb51eb4a72db6e8fb62`
- **Stash:** `stash@{0}` intact (`Checkpoint C recovery Phase 1 snapshot`).
- **Exact modified API files (5):** `apps/api/app/core/redis.py`, `apps/api/app/core/rate_limit.py`, `apps/api/app/services/cache_service.py`, `apps/api/app/ai/gateway/evidence/cache.py`, `apps/api/app/ai/gateway/security/admission_control.py`.
- **Untracked Redis test:** `apps/api/tests/test_redis_env_isolation.py` (`True`).
- **Zero overlap with unrelated frontend/UI edits; zero files overwritten.**

---

## 5. Final Test Evidence

- `flake8 --select=E9,F63,F7,F82` (5 modified files): **`0` issues** (`CONFIRMED`)
- `mypy` (5 modified files): **`0` issues** (`CONFIRMED`)
- `pytest tests/test_redis_env_isolation.py tests/test_proxy_and_metrics.py`: **`21 passed in 1.18s`** (`CONFIRMED`)
- Full backend `pytest -q`: **`326 passed, 4 skipped in 79.03s`** (`0` failures, `CONFIRMED`)

---

## 6. Final Decision — Six Direct Answers

1. **Is Redis safe to share after the local implementation?**  
   **`PARTIALLY CONFIRMED`** — All 4 active Redis consumers now namespace keys (`preview:*` / `production:*`), and `EvaluationCacheManager` + `get_rate_limit_key_prefix()` are unit-tested (`326 passed`). Before declaring 100% confirmed, deploy it and add quick tests for `ResearchCacheService`, `AdmissionController`, and SlowAPI's live `key_prefix` behavior.
2. **Is PostgreSQL safe to share using the proposed schemas and roles?**  
   **`NOT VERIFIED`** — `database.py` and `alembic/env.py` do not yet enforce schema-specific `search_path` / `version_table_schema`, and separate restricted Supabase roles have not been created or verified.
3. **Can Render Free support both environments within the current allocation?**  
   **`PARTIALLY CONFIRMED`** — Current usage (`13.83 / 750` hrs) leaves ample headroom *with* 15-min idle sleep (~1 min cold start), but continuous 24/7 operation across 3 free services would exceed 750 hrs/mo.
4. **Can IdeaGPT achieve Production operation at ₹0 additional infrastructure cost?**  
   **`PARTIALLY CONFIRMED`** — Yes for low-traffic Production *if* you accept Render cold starts, no Supabase automated backups, and 7-day DB auto-pause risk — and **only after** implementing/verifying PostgreSQL schema+role isolation.
5. **Which exact changes remain before deployment?**
   - Commit & push `6588523` + the 5 Redis isolation files + test file to `fix/ghcr-oci-label`.
   - Implement & verify schema/role isolation in Supabase (or provision dedicated Prod DB).
   - Provision `ideagpt-api-prod` on Render (`main`, `APP_ENV=production`).
   - Set `NEXT_PUBLIC_API_URL` (`Production` scope) on `idea-gpt-web` and verify Clerk `pk_live_...` / `sk_live_...` keys.
   - Pause/disconnect duplicate `ideagpt` Vercel project (if approved) and merge PR to `main`.
6. **Are there any blockers that require paid services?**  
   **`CONFIRMED` (for zero-compromise guarantees only):** Physical DB isolation (3rd Supabase project) and automated daily backups require Supabase Pro (`$25/mo`), and always-on uptime without 15-min sleep requires Render Starter (`$7/mo`).
