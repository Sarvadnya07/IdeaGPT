# IdeaGPT — Phase 2 Corrected SQL (Fail-Closed, Passwordless Script — NOT EXECUTED)

**Date:** 2026-12-26  
**Prerequisite Verified:** Restore-tested backup `C:\Users\ASUS\ideagpt-backups\ideagpt_public_20261226_021823.dump` (`44,869 bytes`, `10/10` tables, row counts verified in local `postgres:17-alpine`).  
**Security Rule:** This SQL **never** contains passwords. Passwords are set afterward via client-side hidden prompt (`\password` / secure stdin).

---

## 1. Exact Fail-Closed SQL (Run in Supabase SQL Editor Only After Approval)

```sql
-- 1. Create or VALIDATE least-privilege roles (NO passwords in query text!)
DO $$
DECLARE
  r record;
BEGIN
  FOR r IN SELECT unnest(ARRAY['ideagpt_preview_role', 'ideagpt_prod_role']) AS rname LOOP
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = r.rname) THEN
      EXECUTE format(
        'CREATE ROLE %I NOLOGIN NOINHERIT NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS',
        r.rname
      );
    ELSE
      -- Fail closed if an existing role has unsafe or unexpected attributes
      IF EXISTS (
        SELECT 1 FROM pg_roles
        WHERE rolname = r.rname
          AND (rolinherit OR rolsuper OR rolcreatedb OR rolcreaterole OR rolbypassrls)
      ) THEN
        RAISE EXCEPTION 'ABORT: existing role % has unexpected privileged attributes', r.rname;
      END IF;
    END IF;
  END LOOP;
END $$;

-- 2. Note on non-superuser `postgres`:
--    On PostgreSQL 16+/Supabase, the creator of a role may need explicit membership
--    (SET/ADMIN) only temporarily to assign schema AUTHORIZATION / ALTER DEFAULT PRIVILEGES.
--    Verify membership after step 1; revoke temporary membership when setup completes if not needed.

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

-- 4. Lock down cross-schema access (preserves Supabase PUBLIC USAGE on `public`)
REVOKE ALL ON SCHEMA preview    FROM PUBLIC, ideagpt_prod_role;
REVOKE ALL ON SCHEMA production FROM PUBLIC, ideagpt_preview_role;

GRANT USAGE, CREATE ON SCHEMA preview    TO ideagpt_preview_role;
GRANT USAGE, CREATE ON SCHEMA production TO ideagpt_prod_role;

-- 5. Default privileges for future tables & sequences created by each migration role
ALTER DEFAULT PRIVILEGES FOR ROLE ideagpt_preview_role IN SCHEMA preview
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO ideagpt_preview_role;
ALTER DEFAULT PRIVILEGES FOR ROLE ideagpt_preview_role IN SCHEMA preview
  GRANT USAGE, SELECT, UPDATE ON SEQUENCES TO ideagpt_preview_role;

ALTER DEFAULT PRIVILEGES FOR ROLE ideagpt_prod_role IN SCHEMA production
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO ideagpt_prod_role;
ALTER DEFAULT PRIVILEGES FOR ROLE ideagpt_prod_role IN SCHEMA production
  GRANT USAGE, SELECT, UPDATE ON SEQUENCES TO ideagpt_prod_role;

-- 6. Default search_path per role (reinforced by app DB_SCHEMA env var)
ALTER ROLE ideagpt_preview_role SET search_path = preview;
ALTER ROLE ideagpt_prod_role    SET search_path = production;

-- 7. Explicit defense-in-depth table/sequence revoke on `public`
--    Note: `PUBLIC` retains USAGE on `public` for Supabase built-ins,
--    but `public` tables remain inaccessible (RLS enabled + 0 policies + no grants).
REVOKE ALL ON ALL TABLES    IN SCHEMA public FROM ideagpt_preview_role, ideagpt_prod_role;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM ideagpt_preview_role, ideagpt_prod_role;
```

---

## 2. Secure Credential-Setting Procedure (Outside SQL Editor & Outside Chat)

After Step 1 creates `ideagpt_preview_role` and `ideagpt_prod_role` as `NOLOGIN`, set unique CSPRNG passwords & enable `LOGIN` using `psql` client-side hidden prompt (`\password`), run over a TLS session inside your local terminal (never logged to SQL Editor history or chat):

```text
\password ideagpt_preview_role
\password ideagpt_prod_role
ALTER ROLE ideagpt_preview_role LOGIN;
ALTER ROLE ideagpt_prod_role    LOGIN;
```

**Expected Supabase Session Pooler username format (`NOT VERIFIED` until tested live):**
- `ideagpt_preview_role.nvsxsiyowdfwuzfmmbvb` on `aws-0-ap-south-1.pooler.supabase.com:5432`
- `ideagpt_prod_role.nvsxsiyowdfwuzfmmbvb` on `aws-0-ap-south-1.pooler.supabase.com:5432`

---

## 3. Effective Privilege Semantics Note

- **`PUBLIC` on `public`:** `nspacl` verified `=U/pg_database_owner` (`USAGE` only, **no** `CREATE`). Individual `REVOKE` does **not** remove `USAGE` inherited from `PUBLIC`, **so** both roles can see that schema `public` exists, **but** cannot create objects in `public` or read/write any of its 10 tables (`rls_enabled=true`, `0` policies, explicit `REVOKE ALL ON ALL TABLES/SEQUENCES`).
- **Pre-cutover rollback only:** `DROP SCHEMA IF EXISTS preview; DROP SCHEMA IF EXISTS production; DROP ROLE IF EXISTS ideagpt_preview_role; DROP ROLE IF EXISTS ideagpt_prod_role;` is safe **only while empty**. Never run `CASCADE` after data exists.
