# IdeaGPT — Remaining Test Coverage Report

**Date:** 2026-12-26  
**Status:** **`PASS`** (`342 passed, 4 skipped in 54.72s`)

---

## 1. New Coverage Added

### `apps/api/tests/test_redis_env_isolation.py` (**7 tests — all passing**)
1. `test_redis_namespace_mapping` — verifies `staging`/`preview` → `preview`, `production`/`prod` → `production`, `test` → `test`, empty → `development`.
2. `test_namespaced_redis_key_format` — verifies `<env>:<category>:<key>` format.
3. `test_preview_and_production_cache_entries_are_isolated` — verifies `EvaluationCacheManager` cross-env isolation and TTL preservation (`3600` / `7200`).
4. `test_preview_and_production_rate_limit_keys_are_isolated` — verifies `rate_limit_key_func()` contract intact and distinct `preview:ratelimit` / `production:ratelimit` prefixes.
5. `test_slowapi_limiter_applies_key_prefix_to_storage` — verifies live `limiter._key_prefix == get_rate_limit_key_prefix()` and separate `Limiter(key_prefix=...)` prefixes.
6. `test_research_cache_service_env_isolation_and_ttl` — verifies `ResearchCacheService` (`evidence/cache.py`) writes distinct `preview:rescache:*` vs `production:rescache:*` keys with TTL preservation (`1200` / `2400`).
7. `test_admission_controller_env_isolation_ttl_and_delete` — verifies `AdmissionController` (`admission_control.py`) isolates `preview:admit:*` tickets, preserves TTL, and prevents Production from reconciling or deleting Preview tickets.

### `apps/api/tests/test_postgres_schema_isolation.py` (**13 tests — all passing**)
- Default `DB_SCHEMA=None` and blank string preserve backward compatibility.
- Valid identifiers (`preview`, `production`, `public`, `_env_2`) accepted and trimmed.
- Invalid/SQL-injection inputs (`preview; DROP TABLE users`, `123invalid`, `bad-name`, `public,preview`, `quote"name`, 64-char name) rejected with `ValueError`.
- `build_pg_server_settings()` sets `search_path` strictly to target schema.
- Alembic `build_schema_include_name()` accepts only target schema and rejects opposite environment and `public`.

---

## 2. Full Verification Evidence

| Check | Result |
|---|---|
| `flake8 --select=E9,F63,F7,F82` | **PASS** (`0` issues) |
| `mypy app/core/config.py app/core/database.py` | **PASS** (`0` issues) |
| New isolation suite (`test_redis_env_isolation.py` + `test_postgres_schema_isolation.py`) | **PASS** (`20 passed in 0.78s`) |
| Full backend `pytest -q` | **PASS** (`342 passed, 4 skipped in 54.72s`) |

---

## 3. Remaining Cloud-Only Checks (Cannot Run Locally)

- Live cross-role permission rejection test (`permission denied for schema production` when connected as `ideagpt_preview_role`) on Supabase — pending approval to execute the SQL in `IDEAGPT_POSTGRES_ISOLATION_IMPLEMENTATION_REPORT.md`.
- Live end-to-end SlowAPI Redis key check against Upstash once the updated branch is deployed.
