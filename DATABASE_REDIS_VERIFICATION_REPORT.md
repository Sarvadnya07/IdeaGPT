# DATABASE AND REDIS VERIFICATION REPORT — IdeaGPT

Date: 2026-12-25
No migrations, SQL writes, or cloud setting changes were executed.

## 1. Alembic state (local, re-verified)

- Command: `node run-python.js -m alembic heads` (from `apps/api`)
- Result: `e3f4a5b6c7d8 (head)` — single head, matches the previously reported head.
- History chain (from earlier check, unchanged): base → `9d1281023f9b` → `a2b3c4d5e6f7` → `b3c4d5e6f7g8` → `69a84c00dd55` → `470ae65e8c8e` → `c1d2e3f4a5b6` → `d2e3f4a5b6c7` → `e3f4a5b6c7d8`.
- No multiple heads. CI runs `alembic upgrade head` + `alembic check` against PostgreSQL in `.github/workflows/ci.yml`.
- `alembic check` / live schema drift: NOT run here (no DB access; no migrations allowed). Status: **UNVERIFIED**.

## 2. Live Preview readiness check

`GET https://ideagpt-api-preview.onrender.com/health/ready` returned 200:

```json
{"status":"ready","database":"connected","database_backend":"postgresql","redis":"connected"}
```

- Preview API is connected to PostgreSQL and Redis.
- Migration version of the live Preview database was not read.
- Supabase project identity/isolation and backups are UNVERIFIED.

## 3. SQLAlchemy / database code (current tree)

`apps/api/app/core/database.py`:
- `pool_pre_ping=True` (line 11).
- Serverless (VERCEL/AWS_LAMBDA) pool 5 + overflow 5; dedicated pool 20 + overflow 10 (lines 17-18, 49-50); `pool_recycle` 180/300 (line 51); `pool_timeout` 30.
- PostgreSQL `command_timeout` and `statement_timeout` from env (`DB_COMMAND_TIMEOUT_SEC`, default 35; `DB_STATEMENT_TIMEOUT_MS`, default 30000).
- `?sslmode=require|verify-ca|verify-full` normalized to asyncpg `ssl="require"`.
- Supabase transaction pooler: `statement_cache_size = 0` for port 6543 / `pooler.supabase.com:6543` (line 41).
- Default `DATABASE_URL` is SQLite in development (`config.py:56`); production/staging startup rejects SQLite (`validate_production_config`, `config.py:191+`; readiness also fails closed).
- Startup lifespan pre-warms DB with 3s timeout, recovers stale evaluations (300s threshold) and stale AI tasks (5 min) on non-serverless instances; disposes engine on shutdown.
- Auth user creation handles concurrent first-login `IntegrityError` with rollback/re-fetch.

Transactions/backups:
- Route/service ownership scoping is covered by the passing backend suite (322 passed, 4 skipped).
- No exhaustive transaction-boundary audit was done; no live restore test was done.
- Repo docs describe `pg_dump`/`pg_restore` drills and managed backups (`docs/OPERATIONS.md:63-66`, `docs/remediation/DATABASE.md:30-33`, `docs/remediation/DATABASE_RECOVERY_DRILL.md`), but managed Supabase backup/PITR status is **UNVERIFIED** and no automation for backups exists in the repo.

## 4. Redis code and behavior

`apps/api/app/core/redis.py`:
- `REDIS_URL` optional (`config.py:57`).
- Lazy singleton pool: `max_connections=20`, `socket_timeout=5.0`, `socket_connect_timeout=5.0`, `retry_on_timeout=True`, `health_check_interval=30`, `decode_responses=True`.
- Upstash `redis://*.upstash.io` is converted to `rediss://` (lines 31-34).
- `get_async_redis()` pings; on any failure returns `None` (bounded local state fallback). Redis outage does not crash requests.
- `close_redis_pool()` on shutdown; errors logged.
- Readiness reports Redis `connected|unavailable|unconfigured`; Preview reports `connected`.

Rate limiting (`apps/api/app/core/rate_limit.py`):
- `storage_uri = normalize_redis_url(RATE_LIMIT_STORAGE_URL or REDIS_URL)` at import time (line 46).
- If unset, `storage_uri=None` → in-process memory (line 50); disabled in tests (`APP_ENV == "test"`).
- Key: verified user id / clerk id, else trusted client IP (`rate_limit_key_func`).
- If Redis becomes unavailable after import, rate-limit storage errors depend on slowapi/limits behavior; not tested live. In-memory fallback when unconfigured is intentional but not shared across instances.

## 5. Background jobs / reliability

- `POST /api/v1/ai/tasks` (`apps/api/app/api/routes/ai/tasks.py:50-95`) schedules `AiTaskService.execute_task` via FastAPI `BackgroundTasks`.
- Startup recovers stale evaluations and cleans stale AI tasks on non-serverless instances (`main.py` lifespan).
- Celery worker files exist (`app/workers/celery_app.py`, `evaluation_worker.py`), but the active Preview task path uses in-process background tasks; Render worker configuration not inspectable.
- **ID-12 (P2 operational risk):** if a Render free instance spins down during an AI task, the background task can be interrupted; stale cleanup happens only on next startup. Live behavior not tested.
- **ID-10 (P2 operational):** cold start observed on Preview: first `/health` timed out at 25s, retry 200 at 0.66s; DB/Redis became available. First AI/API request after idle can be slow.

## 6. Gaps / unverified

| ID | Item | Status | Needs |
|---|---|---|---|
| R-13 | Preview DB schema version vs `e3f4a5b6c7d8`; pending migrations; schema drift | UNVERIFIED | Read-only `alembic current`/`check` against a non-production clone or owner confirmation |
| R-13 | Managed Supabase backup/PITR/restore | UNVERIFIED | Supabase owner check; documented drill |
| R-14 | Render env separation (Preview vs Production DB/Redis URLs), Upstash DB separation | UNVERIFIED | Render/Supabase/Upstash access |
| R-12 | Background task interruption on spin-down | POTENTIAL | Decide keep-alive/worker or accept; test |

## 7. Conclusion

Local migration graph is consistent (single head `e3f4a5b6c7d8`). Preview backend reports DB and Redis connected. No destructive or migration actions were run. Live schema drift, managed backups, environment isolation, and background-job behavior under spin-down remain unverified or at risk.
