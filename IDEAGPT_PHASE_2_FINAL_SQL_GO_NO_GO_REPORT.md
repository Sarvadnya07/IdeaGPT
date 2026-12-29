# IdeaGPT Phase 2 — Final SQL Safety Gate (GO / NO-GO Report)

**Date:** 2026-12-26  
**Project:** IdeaGPT (`nvsxsiyowdfwuzfmmbvb`, `ap-south-1`, Free Plan)  
**Scope:** Strictly read-only audit & static analysis. **Zero SQL mutations, DDL, DML, migrations, grants, revokes, or cloud changes were executed.**

---

## 1. Executive Decision

**Decision: `GO — READY FOR EXPLICIT USER APPROVAL`**

All critical syntax, PostgreSQL 17.6 authorization, `CREATEROLE` automatic membership grantor (`supabase_admin`, OID `10`), `PUBLIC CREATE` ACL check (`aclexplode`), owner-specific `SET ROLE` / `RESET ROLE`, temporary membership cleanup (`GRANTED BY postgres`), idempotency, and atomic transaction checks are **VERIFIED** against official PostgreSQL 16/17 documentation and live read-only Supabase evidence.

> **Important:** `GO` means ready for explicit user approval to execute the script — **it is NOT permission to execute.** No SQL has been executed.

---

## 2. Verified Facts (Evidence-Backed Only)

| Check | Status | Source | Exact Observed Evidence |
|---|---|---|---|
| PostgreSQL version | `VERIFIED` | Live Supabase read-only `SELECT` | `server_version = "17.6"`, `server_version_num = "170006"` (satisfies `>= 160000`) |
| `createrole_self_grant` | `VERIFIED` | Live Supabase read-only `SELECT` | `""` (empty string; PG 16+ default: `admin_option=true`, `inherit_option=false`, `set_option=false`) |
| Executing identity & DB `CREATE` | `VERIFIED` | Live Supabase read-only `SELECT` | `current_user = "postgres"`, `has_db_create = true`, `rolsuper = false`, `rolcreaterole = true`, `rolcreatedb = true`, `rolbypassrls = true` |
| Bootstrap superuser grantor | `VERIFIED` | Live Supabase read-only `SELECT` | `pg_roles WHERE oid = 10` → `rolname = "supabase_admin"`, `rolsuper = true`, `rolcreaterole = true` |
| `public` schema ACL for `PUBLIC` (`grantee = 0`) | `VERIFIED` | Live Supabase read-only `aclexplode()` | 1 row: `owner = "pg_database_owner"`, `grantee = 0`, `privilege_type = "USAGE"`, `is_grantable = false` (**no `CREATE`**) |
| Existing target roles | `VERIFIED` | Live Supabase read-only `SELECT` | `0` rows for `ideagpt_preview_role`, `ideagpt_prod_role` |
| Existing target schemas | `VERIFIED` | Live Supabase read-only `SELECT` | `0` rows for `preview`, `production` (only `public` exists) |
| Existing `public` functions & procedures | `VERIFIED` | Live Supabase read-only `SELECT` | 1 row: `rls_auto_enable()`, `owner = "postgres"`, `prokind = "f"`, `is_security_definer = true`, `proconfig = ["search_path=pg_catalog"]`, `public_can_execute = true` (event trigger; safe against `search_path` hijacking) |
| Existing `public` baseline data | `VERIFIED` | Live Supabase read-only `SELECT` | `alembic_version = "d2e3f4a5b6c7"`, `users = 2`, `projects = 2`, `ideas = 1`, `evaluations = 1` |
| Local restore-verified backup | `VERIFIED` | Local artifact (outside Git repo) | `C:\Users\ASUS\ideagpt-backups\ideagpt_public_20261226_021823.dump` (`44,869 bytes`, `10/10` tables, restored into isolated `postgres:17-alpine`) |
| `GRANT ... WITH SET TRUE, INHERIT FALSE GRANTED BY postgres` | `VERIFIED` | PostgreSQL 16/17 official docs (`sql-grant`) | Valid PG 16+ role-membership syntax; inserts separate `(roleid, postgres, postgres)` row with `set_option = true` |
| `REVOKE ... FROM postgres GRANTED BY postgres` | `VERIFIED` | PostgreSQL 16/17 official docs (`sql-revoke`) | Valid PG 16+ syntax; targets only `grantor = postgres`, leaving `grantor = 10` (`supabase_admin`) untouched |
| `CREATE SCHEMA ... AUTHORIZATION` & `ALTER DEFAULT PRIVILEGES` | `VERIFIED` | PostgreSQL 16/17 official docs | Valid when executing role holds `SET` privilege on owner role or has explicitly executed `SET ROLE <owner>` |
| Transactional DDL | `VERIFIED` | PostgreSQL 16/17 architecture | All statements (`CREATE ROLE`, `GRANT`, `CREATE SCHEMA`, `SET ROLE`, `REVOKE`, `ALTER DEFAULT PRIVILEGES`, `ALTER ROLE`, `RESET ROLE`, `DO`) are transactional inside `BEGIN; ... COMMIT;` |

---

## 3. Critical Blockers

**None.** All previously identified blockers have been resolved in the final reconstructed SQL below:

1. Invalid `has_schema_privilege('public', 'public', 'CREATE')` → replaced with `aclexplode(COALESCE(n.nspacl, acldefault('n', n.nspowner)))` checking `acl.grantee = 0 AND acl.privilege_type = 'CREATE'`.
2. Unscoped creator-membership validation → tightened to require `am.grantor = 10` (`supabase_admin`), `m.rolname = 'postgres'`, `admin_option = true`, `inherit_option = false`, `set_option = false`.
3. Ambiguous cleanup revoke → replaced with `REVOKE ... FROM postgres GRANTED BY postgres;` plus an in-transaction fail-closed post-check before `COMMIT;`.
4. Implicit schema-owner execution → replaced with explicit `SET ROLE <owner>; ... RESET ROLE;` blocks and `current_user = 'postgres'` guards.
5. Non-atomic batch → wrapped in explicit `BEGIN; ... COMMIT;`.

---

## 4. Non-Critical Improvements (Optional Refinements Only)

- **Hardcoded OID `10`:** Verified live as `supabase_admin` (`BOOTSTRAP_SUPERUSERID`, immutable for the cluster lifetime). Optionally document why `10` is used inline (already commented in SQL below).
- **Explicit `ADMIN FALSE`:** `GRANT ... WITH ADMIN FALSE, SET TRUE, INHERIT FALSE GRANTED BY postgres` is functionally identical to omitting `ADMIN FALSE` on a new row, and slightly more self-documenting.
- **Logical vs. physical isolation:** Both `preview` and `production` schemas still share the single Supabase Free `IdeaGPT` instance (`nvsxsiyowdfwuzfmmbvb`, `nano`, 500 MB DB, 60 connections, shared CPU/RAM, no automated backups). Schema + role isolation is strong logical data separation at ₹0/month, **not** physical fault/resource isolation.
- **Future follow-up:** `apps/api/app/main.py:421` (`/health/db-diagnostics`) hardcodes `'public'` and should be updated separately when convenient.

---

## 5. First-Run and Second-Run Safety

| Scenario | Status | Notes |
|---|---|---|
| First-run execution (empty target state) | `VERIFIED` (static + doc) | Pre-flight passes (`17.6`, `postgres`, `has_db_create=true`, `PUBLIC` has no `CREATE`). Roles created `NOLOGIN`/least-privilege; PG 17 creates `(roleid, postgres, 10, admin=true, inherit=false, set=false)`. Temporary `GRANTED BY postgres` enables schema creation and owner `SET ROLE`. `REVOKE ... GRANTED BY postgres` deletes temporary row. In-transaction post-check passes before `COMMIT`. |
| Second-run execution (idempotent re-run) | `VERIFIED` (static + doc) | Existing roles pass `1a–1e` (including `1c`, which matches the sole surviving `grantor = 10` creator row). Existing schemas pass owner check in Block 3. Blocks 4–8 reapply identically and clean up the temporary row again. |
| Failure mid-script | `VERIFIED` (static + doc) | Wrapped in `BEGIN; ... COMMIT;`. Any exception rolls back all roles, schemas, grants, default privileges, and `search_path` changes cleanly. |
| Live execution test in Supabase | `NOT VERIFIED` | Intentionally not executed under the read-only safety boundary. |

---

## 6. Rollback and Recovery

- **Before cutover (schemas empty, roles `NOLOGIN`):** Safe rollback is dropping the empty schemas and unused roles (`DROP SCHEMA preview; DROP SCHEMA production; DROP ROLE ideagpt_preview_role; DROP ROLE ideagpt_prod_role;`). `public` is never altered or dropped.
- **If any statement fails inside `BEGIN; ... COMMIT;`:** PostgreSQL automatically rolls back the entire transaction atomically.
- **After schemas contain data or after cutover:** Never use `DROP SCHEMA ... CASCADE` or describe reverting to `public` as zero-data-loss rollback. Use forward fixes or verified dump/reconciliation against the target schema.
- **Architecture boundary reminder:** Creating `preview` and `production` does **not** migrate the app, switch the live Preview backend, copy any `public` data into `production`, or provision Render Production (`ideagpt-api-prod`). Those remain separate future approvals.

---

## 7. Final SQL Status

- **Version reviewed:** Reconstructed Final Atomic Phase 2 SQL (Revision: `pg17.6-grantor10-atomic-v1`, incorporating all approved review corrections; supersedes earlier un-wrapped drafts in `IDEAGPT_PHASE_2_CORRECTED_SQL.md`).
- **Execution status:** **NOT EXECUTED** (awaiting explicit user approval).
- **Password & `LOGIN` status:** Excluded from this script. Passwords and `ALTER ROLE ... LOGIN` remain a separate later step via local `psql` `\password` outside SQL Editor and chat.

```sql
BEGIN;

-- 0. PRE-FLIGHT: Verify PG 16+, executing identity, DB CREATE, and PUBLIC schema ACL
DO $$
DECLARE
  me record;
  ver_num int := current_setting('server_version_num')::int;
BEGIN
  IF ver_num < 160000 THEN
    RAISE EXCEPTION 'ABORT: expected PostgreSQL 16+, got server_version_num=%', ver_num;
  END IF;

  IF current_user <> 'postgres' THEN
    RAISE EXCEPTION 'ABORT: expected current_user=postgres, got %', current_user;
  END IF;

  SELECT rolsuper, rolcreaterole, rolcanlogin
    INTO me
    FROM pg_roles
   WHERE rolname = current_user;

  IF NOT (me.rolsuper OR me.rolcreaterole) THEN
    RAISE EXCEPTION 'ABORT: executing role % lacks CREATEROLE/SUPERUSER', current_user;
  END IF;

  IF NOT has_database_privilege(current_user, current_database(), 'CREATE') THEN
    RAISE EXCEPTION 'ABORT: executing role % lacks CREATE on database %',
      current_user, current_database();
  END IF;

  IF EXISTS (
    SELECT 1
    FROM pg_namespace n
    CROSS JOIN LATERAL aclexplode(
      COALESCE(n.nspacl, acldefault('n', n.nspowner))
    ) acl
    WHERE n.nspname = 'public'
      AND acl.grantee = 0
      AND acl.privilege_type = 'CREATE'
  ) THEN
    RAISE EXCEPTION 'ABORT: PUBLIC has CREATE privilege on schema public';
  END IF;
END $$;

-- 1. Create or VALIDATE least-privilege NOLOGIN roles (NO passwords in SQL)
DO $$
DECLARE
  r record;
  role_oid oid;
  expected_sp text;
BEGIN
  FOR r IN
    SELECT * FROM (VALUES
      ('ideagpt_preview_role', 'preview'),
      ('ideagpt_prod_role',    'production')
    ) AS t(rname, schema_name)
  LOOP
    expected_sp := 'search_path=' || r.schema_name;

    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = r.rname) THEN
      EXECUTE format(
        'CREATE ROLE %I NOLOGIN NOINHERIT NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS NOREPLICATION',
        r.rname
      );
    ELSE
      SELECT oid INTO role_oid FROM pg_roles WHERE rolname = r.rname;

      IF EXISTS (
        SELECT 1 FROM pg_roles
        WHERE oid = role_oid
          AND (
            rolcanlogin OR rolinherit OR rolsuper OR rolcreatedb
            OR rolcreaterole OR rolbypassrls OR rolreplication
          )
      ) THEN
        RAISE EXCEPTION 'ABORT: existing role % has unexpected attributes (including possible LOGIN)', r.rname;
      END IF;

      IF EXISTS (SELECT 1 FROM pg_auth_members WHERE member = role_oid) THEN
        RAISE EXCEPTION 'ABORT: existing role % is unexpectedly a member of another role', r.rname;
      END IF;

      -- Only PG 16+ automatic creator row from supabase_admin (oid=10) is permitted
      IF EXISTS (
        SELECT 1
        FROM pg_auth_members am
        JOIN pg_roles m ON m.oid = am.member
        WHERE am.roleid = role_oid
          AND NOT (
            am.grantor = 10
            AND m.rolname = 'postgres'
            AND am.admin_option = true
            AND am.inherit_option = false
            AND am.set_option = false
          )
      ) THEN
        RAISE EXCEPTION 'ABORT: existing role % has unexpected role-membership grants', r.rname;
      END IF;

      IF EXISTS (
        SELECT 1
        FROM pg_db_role_setting s, unnest(s.setconfig) AS cfg
        WHERE s.setrole = role_oid
          AND NOT (s.setdatabase = 0 AND cfg = expected_sp)
      ) THEN
        RAISE EXCEPTION 'ABORT: existing role % has unexpected pg_db_role_setting entries', r.rname;
      END IF;
    END IF;

    IF has_schema_privilege(r.rname, 'public', 'CREATE') THEN
      RAISE EXCEPTION 'ABORT: role % has effective CREATE privilege on schema public', r.rname;
    END IF;
  END LOOP;
END $$;

-- 2. Verify ADMIN OPTION from oid=10 & grant temporary SET-only membership
DO $$
DECLARE
  rname text;
BEGIN
  FOREACH rname IN ARRAY ARRAY['ideagpt_preview_role', 'ideagpt_prod_role'] LOOP
    IF NOT EXISTS (
      SELECT 1
      FROM pg_auth_members am
      JOIN pg_roles target  ON target.oid  = am.roleid
      JOIN pg_roles grantee ON grantee.oid = am.member
      WHERE target.rolname  = rname
        AND grantee.rolname = current_user
        AND am.grantor      = 10
        AND am.admin_option = true
    ) THEN
      RAISE EXCEPTION 'ABORT: % lacks expected ADMIN OPTION from oid=10 on %',
        current_user, rname;
    END IF;
  END LOOP;
END $$;

GRANT ideagpt_preview_role, ideagpt_prod_role TO postgres
  WITH SET TRUE, INHERIT FALSE
  GRANTED BY postgres;

-- 3. Create or VALIDATE isolated schemas owned by their respective roles
DO $$
DECLARE
  pair record;
  existing_owner text;
BEGIN
  FOR pair IN
    SELECT * FROM (VALUES
      ('preview',    'ideagpt_preview_role'),
      ('production', 'ideagpt_prod_role')
    ) AS t(sname, owner_role)
  LOOP
    IF NOT EXISTS (SELECT 1 FROM pg_namespace WHERE nspname = pair.sname) THEN
      EXECUTE format('CREATE SCHEMA %I AUTHORIZATION %I', pair.sname, pair.owner_role);
    ELSE
      SELECT pg_get_userbyid(nspowner) INTO existing_owner
        FROM pg_namespace WHERE nspname = pair.sname;
      IF existing_owner <> pair.owner_role THEN
        RAISE EXCEPTION 'ABORT: schema % is owned by %, expected %',
          pair.sname, existing_owner, pair.owner_role;
      END IF;
    END IF;
  END LOOP;
END $$;

-- 4. Configure Preview ACLs & default privileges explicitly as owner
SET ROLE ideagpt_preview_role;

REVOKE ALL ON SCHEMA preview FROM PUBLIC, ideagpt_prod_role;
GRANT USAGE, CREATE ON SCHEMA preview TO ideagpt_preview_role;

ALTER DEFAULT PRIVILEGES IN SCHEMA preview
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO ideagpt_preview_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA preview
  GRANT USAGE, SELECT, UPDATE ON SEQUENCES TO ideagpt_preview_role;

RESET ROLE;

DO $$
BEGIN
  IF current_user <> 'postgres' THEN
    RAISE EXCEPTION 'ABORT: RESET ROLE failed after preview setup; current_user=%', current_user;
  END IF;
END $$;

-- 5. Configure Production ACLs & default privileges explicitly as owner
SET ROLE ideagpt_prod_role;

REVOKE ALL ON SCHEMA production FROM PUBLIC, ideagpt_preview_role;
GRANT USAGE, CREATE ON SCHEMA production TO ideagpt_prod_role;

ALTER DEFAULT PRIVILEGES IN SCHEMA production
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO ideagpt_prod_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA production
  GRANT USAGE, SELECT, UPDATE ON SEQUENCES TO ideagpt_prod_role;

RESET ROLE;

DO $$
BEGIN
  IF current_user <> 'postgres' THEN
    RAISE EXCEPTION 'ABORT: RESET ROLE failed after production setup; current_user=%', current_user;
  END IF;
END $$;

-- 6. Default search_path per role (reinforced by app DB_SCHEMA env var)
ALTER ROLE ideagpt_preview_role SET search_path = preview;
ALTER ROLE ideagpt_prod_role    SET search_path = production;

-- 7. Direct ACL revocations on existing `public` tables & sequences
REVOKE ALL ON ALL TABLES    IN SCHEMA public FROM ideagpt_preview_role, ideagpt_prod_role;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM ideagpt_preview_role, ideagpt_prod_role;

-- 8. Remove ONLY the temporary grant created by postgres;
--    bootstrap grant from supabase_admin (oid=10) remains untouched.
REVOKE ideagpt_preview_role, ideagpt_prod_role FROM postgres
  GRANTED BY postgres;

DO $$
DECLARE
  rname text;
BEGIN
  FOREACH rname IN ARRAY ARRAY['ideagpt_preview_role', 'ideagpt_prod_role'] LOOP
    IF EXISTS (
      SELECT 1
      FROM pg_auth_members am
      JOIN pg_roles target ON target.oid = am.roleid
      JOIN pg_roles m      ON m.oid      = am.member
      WHERE target.rolname = rname
        AND NOT (
          am.grantor        = 10
          AND m.rolname     = 'postgres'
          AND am.admin_option   = true
          AND am.inherit_option = false
          AND am.set_option     = false
        )
    ) THEN
      RAISE EXCEPTION 'ABORT: unexpected membership remained on % after cleanup', rname;
    END IF;
  END LOOP;
END $$;

COMMIT;
```

---

## 8. Post-Setup Verification (`V1–V6`, Read-Only)

| Check | Expected Outcome |
|---|---|
| `V1` — Role attributes & `search_path` | Both roles: all 7 flags (`rolcanlogin`, `rolinherit`, `rolsuper`, `rolcreatedb`, `rolcreaterole`, `rolbypassrls`, `rolreplication`) = `false`; `setconfig` = `["search_path=preview"]` and `["search_path=production"]` |
| `V2` — Schema ownership & ACLs | `preview` owned by `ideagpt_preview_role`, `production` owned by `ideagpt_prod_role`, `public` owned by `pg_database_owner` (unchanged) |
| `V3` — Cross-schema privilege matrix | Own schema: `USAGE=true, CREATE=true`; opposite schema: `USAGE=false, CREATE=false`; `public`: `USAGE=true` (Supabase `PUBLIC` default), `CREATE=false` |
| `V4a` — `public` tables/sequences (`SELECT/INSERT/UPDATE/DELETE/TRUNCATE` & `USAGE/SELECT/UPDATE`) | `0` rows |
| `V4b` — `public` functions/procedures (`owner`, `prokind`, `prosecdef`, `proconfig`, `EXECUTE`) | Only `rls_auto_enable()` (`owner=postgres`, `prokind=f`, `is_security_definer=true`, `proconfig=["search_path=pg_catalog"]`) — informational, not a failure |
| `V5` — `pg_auth_members` | Exactly 2 rows (one per role): `member=postgres`, `grantor=supabase_admin` (`oid=10`), `admin_option=true`, `inherit_option=false`, `set_option=false` |
| `V6` — `public` baseline unchanged | `alembic_version=d2e3f4a5b6c7`, `users=2`, `projects=2`, `ideas=1`, `evaluations=1` |

---

## 9. Next Action

One clear recommendation: **Approve executing the exact atomic SQL script in Section 7 above, followed immediately by read-only verification `V1–V6`, in Supabase `IdeaGPT` (`nvsxsiyowdfwuzfmmbvb`).** Password setup and `LOGIN` enablement remain a separate subsequent step requiring separate explicit approval.
