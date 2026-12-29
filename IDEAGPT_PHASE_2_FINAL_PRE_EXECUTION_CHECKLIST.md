# IdeaGPT — Phase 2 Final Pre-Execution Checklist

**Date:** 2026-12-26  
**Git Baseline (Preserved):** `fix/ghcr-oci-label` @ `6f41e709359bca3bfb3116d9bf827adb0aadf5da`, `stash@{0}` intact.  
**SQL Ready for Manual Execution:** **YES (with the `postgres` role-membership check noted below)** — zero mutations executed.

---

## Checklist Classifications

| Item | Classification | Notes / Evidence |
|---|---|---|
| Restore-verified `pg_dump` backup of `public` | **VERIFIED** | `C:\Users\ASUS\ideagpt-backups\ideagpt_public_20261226_021823.dump` (`44,869 bytes`, `10/10` tables, row counts matched in `postgres:17-alpine`). |
| Existing `public` schemas, roles, tables, RLS, extensions | **VERIFIED** | 12 schemas, 14 roles (`postgres` has `rolsuper=false`), 10 tables (`rls_enabled=true`, `0` policies), `PUBLIC` has `USAGE` only on `public`. |
| `public.rls_auto_enable()` security check | **VERIFIED** | `RETURNS event_trigger`, `SET search_path TO 'pg_catalog'` — benign. |
| Zero hardcoded `public.` in models & Alembic migrations | **VERIFIED** | Only `main.py:421` diagnostics hardcodes `'public'` (non-blocking follow-up). |
| Local `DB_SCHEMA` & Alembic `include_name` tests | **VERIFIED** | `test_postgres_schema_isolation.py` (`13/13`), full `pytest` (`342 passed, 4 skipped`). |
| Revised fail-closed, passwordless SQL prepared | **VERIFIED** | `IDEAGPT_PHASE_2_CORRECTED_SQL.md` (no passwords in query text, validates existing role/schema attributes). |
| Supabase `postgres` temporary membership for `AUTHORIZATION` / `ALTER DEFAULT PRIVILEGES` | **NOT VERIFIED** | Must verify at execution time whether Supabase's non-superuser `postgres` needs explicit temporary `GRANT ideagpt_*_role TO postgres`. |
| Supabase Session Pooler login for custom roles (`<role>.nvsxsiyowdfwuzfmmbvb`) | **NOT VERIFIED** | Requires live login test after creating roles and setting passwords via `\password`. |
| Alembic `e3f4a5b6c7d8` (`CREATE INDEX CONCURRENTLY`) on empty `preview`/`production` schemas | **NOT VERIFIED** | Requires live run against Supabase pooler after roles exist. |
| Live separate-credential cross-schema denial test | **NOT VERIFIED** | Pending SQL execution and role passwords. |
| Executing Phase 2 SQL in Supabase `IdeaGPT` | **APPROVAL REQUIRED** | Explicit user approval required before any DB mutation. |
| Setting role passwords via `psql` `\password` | **APPROVAL REQUIRED** | User must execute locally (never paste passwords in chat). |
| Creating `ideagpt-api-prod` on Render (separate phase) | **APPROVAL REQUIRED** | Separate from DB preparation. |
| Setting `NEXT_PUBLIC_API_URL` (`Production`) on `idea-gpt-web` (separate phase) | **APPROVAL REQUIRED** | Separate from DB preparation. |
| Verifying Clerk `pk_live_...` / `sk_live_...` for Production | **NOT VERIFIED** | Required before Production launch. |
| Merging PR into `main` & Production smoke test | **BLOCKED** | Blocked until DB prep, `ideagpt-api-prod`, and Production env vars are complete. |
