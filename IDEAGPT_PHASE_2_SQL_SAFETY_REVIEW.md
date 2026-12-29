# IdeaGPT — Phase 2 SQL Safety Review (Supabase PostgreSQL Isolation)

**Date:** 2026-12-26  
**Project:** Supabase `IdeaGPT` (`nvsxsiyowdfwuzfmmbvb`, `ap-south-1`, Free Plan)  
**Mode:** Strictly read-only review. **Zero SQL mutations executed. Waiting for explicit user approval.**

---

## 1. Live Baseline Verified (Read-Only `SELECT` Queries)

- **Existing Schemas (12):** `auth`, `extensions`, `graphql`, `graphql_public`, `information_schema`, `pg_catalog`, `pg_toast`, `pgbouncer`, `public`, `realtime`, `storage`, `vault`.  
  *(Neither `preview` nor `production` exists yet.)*
- **Existing Roles (14, excluding `pg_%`):** `anon`, `authenticated`, `authenticator`, `dashboard_user`, `postgres` (`rolsuper=false`), `service_role`, `supabase_admin` (`rolsuper=true`), `supabase_auth_admin`, `supabase_etl_admin`, `supabase_privileged_role`, `supabase_read_only_user`, `supabase_realtime_admin`, `supabase_replication_admin`, `supabase_storage_admin`.  
  *(Neither `ideagpt_preview_role` nor `ideagpt_prod_role` exists yet.)*
- **Existing `public` Tables (10):** `ai_artifacts`, `ai_tasks`, `alembic_version`, `evaluation_history`, `evaluations`, `ideas`, `projects`, `provider_credentials`, `roadmaps`, `users`.  
  *(Existing Preview data in `public` is NOT dropped, altered, or moved by this SQL.)*
- **Installed Extensions (5):** `pg_stat_statements` (`1.11`), `pgcrypto` (`1.3`), `plpgsql` (`1.0`), `supabase_vault` (`0.3.1`), `uuid-ossp` (`1.1`).

---

## 2. Three Critical Safety Corrections vs Earlier Draft

| Issue in Earlier Draft | Risk | Correction in Revised SQL Below |
|---|---|---|
| `REVOKE ALL ON SCHEMA public FROM PUBLIC` | Could break Supabase built-in roles (`anon`, `authenticated`, `service_role`) or extensions | **Removed `FROM PUBLIC`** — revokes `public` only from `ideagpt_preview_role` and `ideagpt_prod_role`. |
| Bare `CREATE ROLE ...` | Fails on retry (`ERROR: role already exists`) — **not idempotent** | Wrapped in `DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_roles ...) THEN CREATE ROLE ...; END IF; END $$;`. |
| Missing `SEQUENCES` default privileges | Future `SERIAL`/`IDENTITY` inserts can fail with permission denied | Added `ALTER DEFAULT PRIVILEGES ... GRANT USAGE, SELECT, UPDATE ON SEQUENCES`. |

---

## 3. Revised, Idempotent, Safe SQL (NOT EXECUTED — For Approval)

Replace `<STRONG_PREVIEW_PW>` and `<STRONG_PROD_PW>` with unique CSPRNG passwords inside Supabase SQL Editor (never paste them into chat):

```sql
-- 1. Create isolated schemas (idempotent; does not touch `public` tables)
CREATE SCHEMA IF NOT EXISTS preview;
CREATE SCHEMA IF NOT EXISTS production;

-- 2. Create least-privilege per-environment roles (idempotent; no superuser/createdb/createrole)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'ideagpt_preview_role') THEN
    CREATE ROLE ideagpt_preview_role LOGIN PASSWORD '<STRONG_PREVIEW_PW>' NOINHERIT;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'ideagpt_prod_role') THEN
    CREATE ROLE ideagpt_prod_role LOGIN PASSWORD '<STRONG_PROD_PW>' NOINHERIT;
  END IF;
END $$;

-- 3. Remove cross-schema access (does NOT touch Supabase's built-in PUBLIC grant on `public`)
REVOKE ALL ON SCHEMA public     FROM ideagpt_preview_role, ideagpt_prod_role;
REVOKE ALL ON SCHEMA preview    FROM PUBLIC, ideagpt_prod_role;
REVOKE ALL ON SCHEMA production FROM PUBLIC, ideagpt_preview_role;

-- 4. Grant each role access ONLY to its own schema
GRANT USAGE, CREATE ON SCHEMA preview    TO ideagpt_preview_role;
GRANT USAGE, CREATE ON SCHEMA production TO ideagpt_prod_role;

-- 5. Default privileges for future tables and sequences in each role's own schema
ALTER DEFAULT PRIVILEGES FOR ROLE ideagpt_preview_role IN SCHEMA preview
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO ideagpt_preview_role;
ALTER DEFAULT PRIVILEGES FOR ROLE ideagpt_preview_role IN SCHEMA preview
  GRANT USAGE, SELECT, UPDATE ON SEQUENCES TO ideagpt_preview_role;

ALTER DEFAULT PRIVILEGES FOR ROLE ideagpt_prod_role IN SCHEMA production
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO ideagpt_prod_role;
ALTER DEFAULT PRIVILEGES FOR ROLE ideagpt_prod_role IN SCHEMA production
  GRANT USAGE, SELECT, UPDATE ON SEQUENCES TO ideagpt_prod_role;

-- 6. Lock default search_path per role (reinforced by app DB_SCHEMA setting)
ALTER ROLE ideagpt_preview_role SET search_path = preview;
ALTER ROLE ideagpt_prod_role    SET search_path = production;
```

**Statement-by-statement impact:**
- **Steps 1 (`CREATE SCHEMA IF NOT EXISTS`):** Creates two empty schemas (`preview`, `production`). Zero impact on existing `public` tables/data/extensions.
- **Step 2 (`CREATE ROLE`):** Creates two non-superuser login roles (`NOINHERIT`). No existing roles altered.
- **Step 3 (`REVOKE`):** Prevents either new role from accessing the other's schema or `public`. Does **not** remove `PUBLIC` from `public`, keeping Supabase Auth/Storage/Extensions intact.
- **Step 4–5 (`GRANT` / `ALTER DEFAULT PRIVILEGES`):** Lets each role create and CRUD only its own tables/sequences.
- **Step 6 (`ALTER ROLE ... SET search_path`):** Locks each role's default schema.
- **Note on Supabase `postgres` (`rolsuper=false`) & Pooler:** Verify after execution that the Supabase Session Pooler (`aws-0-ap-south-1.pooler.supabase.com:5432`) accepts `ideagpt_preview_role.nvsxsiyowdfwuzfmmbvb` and `ideagpt_prod_role.nvsxsiyowdfwuzfmmbvb`.

---

## 4. Manual Backup Procedure (Supabase Free Plan Has NO Automated Backups)

1. Run locally (supplying your Supabase `postgres` connection URL via env var, never in chat):
   ```bash
   pg_dump "$SUPABASE_DB_URL" --schema=public --format=custom --file=ideagpt_public_backup_$(date +%Y%m%d).dump
   ```
2. Validate the backup archive is readable and contains all 10 tables:
   ```bash
   pg_restore --list ideagpt_public_backup_*.dump | grep "TABLE public"
   ```
   *(Expect 10 entries: `ai_artifacts`, `ai_tasks`, `alembic_version`, `evaluation_history`, `evaluations`, `ideas`, `projects`, `provider_credentials`, `roadmaps`, `users`.)*

---

## 5. Cross-Schema Denial Verification Tests (Run After Approval)

```sql
-- Run as ideagpt_preview_role (EXPECT: permission denied for schema production)
SELECT * FROM production.users LIMIT 1;

-- Run as ideagpt_prod_role (EXPECT: permission denied for schema preview)
SELECT * FROM preview.users LIMIT 1;

-- Run as either new role (EXPECT: permission denied for schema public, or table inaccessible)
SELECT * FROM public.users LIMIT 1;
```

*(Note: Remember PostgreSQL grants `USAGE` on `public` via `PUBLIC` by default in Supabase; if `SELECT * FROM public.users` still resolves the schema name, verify table-level `SELECT` is denied: `ERROR: permission denied for table users`!)*

---

## 6. Rollback SQL (Only If Empty / Needed)

```sql
DROP SCHEMA IF EXISTS preview;
DROP SCHEMA IF EXISTS production;
DROP ROLE IF EXISTS ideagpt_preview_role;
DROP ROLE IF EXISTS ideagpt_prod_role;
```
*(Do **not** add `CASCADE` after data is populated without a verified backup.)*

---

## 7. Supabase Free Plan Limitations

- **Zero automated backups** (manual `pg_dump` is mandatory before migrations).
- **7-day inactivity pause** affects both `preview` and `production` simultaneously (same project).
- **Shared `60`-connection limit & `nano` compute** across both schemas.
- **500 MB storage cap** shared (`25.79 MB` currently used).

---

## 8. Approval Required

Please confirm:
1. You have taken and validated a manual `pg_dump` backup of `public`.
2. You approve running the revised idempotent SQL in Section 3 (or running it yourself in Supabase SQL Editor with your chosen passwords so passwords never enter chat).
