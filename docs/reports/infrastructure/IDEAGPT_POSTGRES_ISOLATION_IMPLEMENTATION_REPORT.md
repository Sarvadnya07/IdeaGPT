# IdeaGPT — PostgreSQL Schema Isolation Implementation Report

**Date:** 2026-12-26  
**Status:** **LOCAL IMPLEMENTATION COMPLETE · CLOUD ROLES/GRANTS `NOT VERIFIED` (AWAITING APPROVAL)**  
**Cloud Safety:** No migrations were run against Supabase and no cloud permissions were modified. Zero commits, pushes, or deployments performed.

---

## 1. Local Code Changes Implemented

| File | Change |
|---|---|
| `apps/api/app/core/config.py` | Added `DB_SCHEMA: Optional[str] = None` and strictly validated property `resolved_db_schema` (`^[a-zA-Z_][a-zA-Z0-9_]{0,62}$`). Returns `None` when unset (preserves default `public` / SQLite behavior). |
| `apps/api/app/core/database.py` | Added `build_pg_server_settings(statement_timeout_ms, db_schema)` setting `server_settings["search_path"] = db_schema` **strictly** to the target schema (no fallback to `public` or another environment's schema). |
| `apps/api/alembic/env.py` | Added `build_schema_include_name(target_schema)` and updated `run_migrations_online()` to execute `SET search_path TO "<target_schema>"`, set `version_table_schema=target_schema`, `include_schemas=True`, and restrict `include_name` strictly to `target_schema`. |
| `apps/api/tests/test_postgres_schema_isolation.py` | Added **13 unit tests** covering defaults, valid identifiers, SQL-injection/invalid name rejection, strict `search_path`, and Alembic `include_name` cross-schema filtering. |

---

## 2. Exact Approval-Ready SQL for Supabase (NOT EXECUTED)

Run manually in Supabase SQL Editor (`IdeaGPT` `nvsxsiyowdfwuzfmmbvb`) **only after approval**, replacing `<STRONG_PREVIEW_PW>` and `<STRONG_PROD_PW>` with unique CSPRNG passwords:

```sql
-- 1. Create isolated schemas
CREATE SCHEMA IF NOT EXISTS preview;
CREATE SCHEMA IF NOT EXISTS production;

-- 2. Create least-privilege per-environment roles
CREATE ROLE ideagpt_preview_role LOGIN PASSWORD '<STRONG_PREVIEW_PW>' NOINHERIT;
CREATE ROLE ideagpt_prod_role    LOGIN PASSWORD '<STRONG_PROD_PW>'    NOINHERIT;

-- 3. Lock down cross-schema & public access
REVOKE ALL ON SCHEMA public     FROM PUBLIC, ideagpt_preview_role, ideagpt_prod_role;
REVOKE ALL ON SCHEMA preview    FROM PUBLIC, ideagpt_prod_role;
REVOKE ALL ON SCHEMA production FROM PUBLIC, ideagpt_preview_role;

-- 4. Grant each role access ONLY to its own schema
GRANT USAGE, CREATE ON SCHEMA preview    TO ideagpt_preview_role;
GRANT USAGE, CREATE ON SCHEMA production TO ideagpt_prod_role;

-- 5. Default privileges so future tables/sequences stay isolated
ALTER DEFAULT PRIVILEGES FOR ROLE ideagpt_preview_role IN SCHEMA preview
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO ideagpt_preview_role;
ALTER DEFAULT PRIVILEGES FOR ROLE ideagpt_prod_role IN SCHEMA production
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO ideagpt_prod_role;

-- 6. Lock each role's default search_path
ALTER ROLE ideagpt_preview_role SET search_path = preview;
ALTER ROLE ideagpt_prod_role    SET search_path = production;
```

**Required Render Env Settings (after SQL approval):**
- `ideagpt-api-preview`: `DB_SCHEMA=preview`, `DATABASE_URL` using `ideagpt_preview_role`
- `ideagpt-api-prod`: `DB_SCHEMA=production`, `DATABASE_URL` using `ideagpt_prod_role`

*(Important: Because Supabase Free has **no automated backups**, run `pg_dump` before migrating and verify cross-schema access is denied with `permission denied for schema production` from the preview role.)*

---

## 3. Verification Results

- `flake8 --select=E9,F63,F7,F82` (5 modified/new files): **`0` issues**
- `mypy app/core/config.py app/core/database.py`: **`0` issues**
- `pytest tests/test_postgres_schema_isolation.py`: **`13/13` passed**
- Full backend `pytest -q`: **`342 passed, 4 skipped in 54.72s`**
