# DATABASE AND REDIS RELIABILITY AUDIT — IdeaGPT

Date: 2026-12-25
Scope: backend SQLAlchemy config, Alembic state, Redis behavior, rate limiting. No destructive SQL, no migrations, and no DB writes were run.

## 1. Alembic / schema state

Command (run from `apps/api`):
`node run-python.js -m alembic heads`

Result:
```
e3f4a5b6c7d8 (head)
```

`alembic history` shows one linear chain with no branch points:
```
d2e3f4a5b6c7 -> e3f4a5b6c7d8 (head), Enforce evaluation and AI-task concurrency/idempotency invariants.
c1d2e3f4a5b6 -> d2e3f4a5b6c7, add_ai_artifacts_table
470ae65e8c8e -> c1d2e3f4a5b6, add_provider_credentials_table
69a84c00dd55 -> 470ae65e8c8e, add_ai_tasks_table
b3c4d5e6f7g8 -> 69a84c00dd55, add_roadmap_table
a2b3c4d5e6f7 -> b3c4d5e6f7g8, add evaluation history and stale recovery
9d1281023f9b -> a2b3c4d5e6f7, make users email nullable
<base> -> 9d1281023f9b, Initial database schema
```

- 8 migration files exist in `apps/api/alembic/versions/`.
- Single head, matches previously reported head `e3f4a5b6c7d8`.
- `alembic check` (schema drift against a live database) was NOT run: it needs a reachable DB and the audit allows no production migration/DDL. Live deployed schema vs head is UNVERIFIED.
- CI runs `alembic upgrade head` then `alembic check` against a CI PostgreSQL service (`.github/workflows/ci.yml`).

## 2. SQLAlchemy engine configuration (`apps/api/app/core/database.py`)

- `pool_pre_ping: True` (line 11).
- Serverless detection via `VERCEL` / `AWS_LAMBDA_FUNCTION_NAME`: pool 5 / overflow 5; dedicated: pool 20 / overflow 10 (lines 17-18, 49-50).
- `pool_recycle`: 180s serverless, 300s dedicated (line 51); `pool_timeout: 30`.
- PostgreSQL connect args: `command_timeout` and `statement_timeout` (default 30000 ms; env `DB_COMMAND_TIMEOUT_SEC` default 35).
- `?sslmode=require|verify-ca|verify-full` is translated to asyncpg `ssl="require"`.
- Supabase transaction pooler handling: `statement_cache_size = 0` for port 6543 / `pooler.supabase.com:6543` (line 41) — required for PgBouncer transaction pooling.
- Default `DATABASE_URL` is SQLite for development (`config.py:56`); production validation rejects SQLite (`config.py:191+`).
- Shutdown disposes the engine (`main.py` lifespan). Startup pre-warms the DB with a 3s timeout and recovers stale evaluations / cleans stale AI tasks on non-serverless instances.

## 3. Transaction boundaries and services (limited review)

- Backend tests (including `test_project_creation_runtime.py`, `test_auth.py`, evaluation tests) pass: 322 passed, 4 skipped.
- Auth user creation handles `IntegrityError` on concurrent first login with rollback + re-fetch (`apps/api/app/api/dependencies/auth.py`).
- Evaluation routes use `verify_idea_ownership` / user-scoped queries (e.g., `_handle_compare_evaluation_versions` in `evaluation_routes.py`).
- No exhaustive transaction-boundary review of every service was done; no claim of full coverage.

## 4. Redis behavior (`apps/api/app/core/redis.py`, `rate_limit.py`)

- `REDIS_URL` is optional (`config.py:57`).
- Lazy singleton `ConnectionPool` with `max_connections=20`, `socket_timeout=5.0`, `socket_connect_timeout=5.0`, `retry_on_timeout=True`, `health_check_interval=30` (`redis.py`).
- Upstash `redis://<host>.upstash.io` is normalized to `rediss://` TLS (`redis.py:31-34`).
- `get_async_redis()` pings the server; on any exception it logs at debug and returns `None` (bounded local fallback), so Redis outage does not crash requests (`redis.py`).
- `close_redis_pool()` disconnects on shutdown; failures are logged.
- Rate limiter (`app/core/rate_limit.py`): `storage_uri` is `normalize_redis_url(RATE_LIMIT_STORAGE_URL or REDIS_URL)` computed at import time (line 46); if unset, `storage_uri=None` → process-local in-memory storage (line 50). Enabled unless `APP_ENV == "test"` or disabled by config (line 51).
- Rate-limit key: verified `request.state.user_id` / `clerk_id`, else client IP via trusted proxy logic (`rate_limit.py` `rate_limit_key_func`).
- Readiness endpoint (`main.py`): reports Redis `unconfigured`, `connected`, or `unavailable`; DB failure gives 503.

## 5. Findings and impact

| ID | Finding | Impact | Severity | Classification |
|---|---|---|---|---|
| DB-01 | Alembic head single and consistent locally (`e3f4a5b6c7d8`); live schema drift not checked | Unknown if production schema is behind/ahead | INFO / risk | Unverified |
| DB-02 | If Redis is unset/unavailable in production, rate limiting is per-process memory only | Limits are not shared across API instances and reset on restart; cache fallback local | P2 if multi-instance | Potential risk (depends on Render topology, unverified) |
| DB-03 | Supabase PgBouncer/SSL handling present and conditional on port 6543 / host | Good for transaction pooler; misconfigured port or direct connection could need different pooling | INFO | Confirmed code behavior |
| DB-04 | No destructive operation or migration was run; local tests use test DB behavior | Production data unchanged | INFO | Audit constraint |

## 6. Conclusion

- Local migration graph is consistent: one head, chain intact.
- DB pool and Supabase pooler handling show deliberate production safeguards.
- Redis is intentionally optional and fail-open; production rate-limit consistency depends on `REDIS_URL`/`RATE_LIMIT_STORAGE_URL` being set to a shared Upstash instance, which is UNVERIFIED.
- Live schema drift and backup/recovery configuration remain unverified (Supabase access unavailable).
