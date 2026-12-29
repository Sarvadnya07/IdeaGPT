# IdeaGPT — Database Isolation Test Report

**Date:** 2026-12-26  
**Overall Status:** **`PARTIALLY CONFIRMED`** (unit tests pass; live credential-based cross-schema denial is **`BLOCKED`** pending backup & SQL approval)

---

## 1. Local Automated Isolation Tests (`CONFIRMED`)

Command:
```bash
cd apps/api && .\venv\Scripts\python.exe -m pytest tests/test_postgres_schema_isolation.py tests/test_redis_env_isolation.py -q
```
Result: **`20 passed in 0.87s` (`ISO_TESTS=0`)**
- `test_postgres_schema_isolation.py` (`13/13` passed): `DB_SCHEMA` default `None`, valid identifiers, SQL-injection rejection, strict `search_path`, Alembic `include_name` isolation.
- `test_redis_env_isolation.py` (`7/7` passed): `EvaluationCacheManager`, SlowAPI `Limiter(key_prefix=...)`, `ResearchCacheService`, `AdmissionController`.

---

## 2. Live Supabase Privilege Audit (`CONFIRMED` — Read-Only)

1. **Schema ACLs (`pg_namespace.nspacl`):**
   - `public`: `{pg_database_owner=UC/pg_database_owner,=U/pg_database_owner,postgres=U/pg_database_owner,anon=U/pg_database_owner,authenticated=U/pg_database_owner,service_role=U/pg_database_owner}`
   - `extensions`, `auth`, `storage`: standard Supabase ACLs.
2. **`SECURITY DEFINER` Functions in `public`:**
   - `public.rls_auto_enable()` (`prosecdef = true`, standard Supabase helper).
3. **`public` Table Ownership, RLS & Privileges (ALL 10 Tables Verified):**
   - **Owner:** `postgres` on all 10 tables.
   - **RLS Enabled:** **`true`** on all 10 tables (`rls_forced: false`), with **`0` RLS policies** → **default-deny for `anon`/`authenticated`** via PostgREST despite default table-level grants (`DELETE,INSERT,REFERENCES,SELECT,TRIGGER,TRUNCATE,UPDATE`).
   - **`PUBLIC` table grants:** `0` rows (none).
   - **`public.rls_auto_enable()`** (`SECURITY DEFINER`, `RETURNS event_trigger`, `SET search_path TO 'pg_catalog'`):
     - **Body inspected via `pg_get_functiondef` (`CONFIRMED`):** Automatically runs `ALTER TABLE IF EXISTS %s ENABLE ROW LEVEL SECURITY` on `CREATE TABLE` / `CREATE TABLE AS` / `SELECT INTO` in `public` only.
     - **Security assessment of `PUBLIC` `EXECUTE` grant:** **LOW / BENIGN (`CONFIRMED`).** PostgreSQL forbids calling `event_trigger` functions directly via `SELECT`, and `search_path` is safely pinned to `'pg_catalog'`. It does not fire for `preview`/`production` schemas (which are not exposed via PostgREST anyway).
   - **Note:** Putting IdeaGPT tables in dedicated `preview` and `production` schemas (outside `public`) with separate least-privilege roles adds defense-in-depth on top of RLS.

---

## 3. Live Cross-Schema Denial Tests (`NOT VERIFIED` / `BLOCKED`)

Real separate-credential tests (`ideagpt_preview_role` → `production.users` and `ideagpt_prod_role` → `preview.users`) cannot be run yet because:
1. Automated `pg_dump` backup is **`BLOCKED`** (no `pg_dump`/running Docker daemon).
2. Phase 2 SQL has **not** been approved or executed.
3. No live credentials exist yet for `ideagpt_preview_role` or `ideagpt_prod_role`.
