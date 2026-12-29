# IdeaGPT — Phase 2 Execution Report (Mandatory Approval Gate)

**Date:** 2026-12-26  
**Branch / HEAD:** `fix/ghcr-oci-label` @ `6f41e709359bca3bfb3116d9bf827adb0aadf5da` (`stash@{0}` intact)  
**Database Mutations Executed:** **NONE (0)**  
**Status:** **`BLOCKED`** *(stopped safely at backup & SQL approval gate)*

---

## 1. Status Matrix

| Gate | Status | Evidence |
|---|---|---|
| Git baseline & Phase 1 commit | **CONFIRMED** | `fix/ghcr-oci-label` @ `6f41e709359bca3bfb3116d9bf827adb0aadf5da`, `stash@{0}` intact. |
| Read-only Supabase baseline | **CONFIRMED** | `alembic_version = d2e3f4a5b6c7` (1 behind local head `e3f4a5b6c7d8`); `users=2`, `projects=2`, `ideas=1`, `evaluations=1`. |
| Local isolation unit tests | **CONFIRMED** | `20 passed in 0.87s`. |
| SQL safety review (idempotent, no `PUBLIC` revoke on `public`, `SEQUENCES` grants) | **CONFIRMED** | Revised script in `IDEAGPT_PHASE_2_SQL_SAFETY_REVIEW.md`. |
| Automated `pg_dump` backup + restore test | **BLOCKED** | Docker daemon pipe (`npipe:////./pipe/dockerDesktopLinuxEngine`) unreachable; local `.env` / `apps/api/.env` do not contain a Supabase `DATABASE_URL` (`is_supabase=False`). |
| `public.rls_auto_enable()` security review | **CONFIRMED** | `RETURNS event_trigger`, `SET search_path TO 'pg_catalog'`, enables RLS on new `public` tables only. `PUBLIC` `EXECUTE` grant is benign (cannot be called directly via SQL). |
| SQL execution (`preview`/`production` schemas + roles) | **BLOCKED** | Awaiting verified backup + explicit user approval. |
| Separate-credential cross-schema denial test | **NOT VERIFIED** | Pending SQL execution & role credentials. |

---

## 2. Major Live Discoveries (Updated)

1. **`public.alembic_version` is `d2e3f4a5b6c7` (1 behind local head `e3f4a5b6c7d8`):**
   - Pending migration `e3f4a5b6c7d8_add_concurrency_idempotency_constraints.py` performs idempotent, non-destructive reconciliation (`UPDATE evaluations SET status='CANCELLED'` for older duplicate active rows; `UPDATE ai_tasks SET idempotency_key=NULL` for duplicate keys while preserving task rows) and creates **4 indexes using `CREATE INDEX CONCURRENTLY`** (`autocommit_block()` on PostgreSQL — zero `DROP`, `ALTER TABLE`, or privilege changes).
   - **Safe before schema isolation** (after backup); watch for interrupted `CONCURRENTLY` leaving an `INVALID` index.
2. **RLS & Ownership Verified on ALL 10 `public` Tables:**
   - Owner = `postgres`, **`rls_enabled = true`**, `rls_forced = false`, **`0` policies** (default-deny for `anon`/`authenticated` via PostgREST — **correcting earlier concern** about raw table grants!).
   - Dedicated `preview` / `production` schemas with separate roles still add strong environment isolation and defense-in-depth.
3. **Backup Tooling:** `winget` & `scoop` only offer full PostgreSQL server bundles (no client-only `pg_dump`/`psql`). Starting **Docker Desktop** (`postgres:16` container) is the cleanest zero-bloat way to run `pg_dump` + restore test before executing the revised SQL in `IDEAGPT_PHASE_2_SQL_SAFETY_REVIEW.md`.

---

## 3. Exact Next Steps Required to Clear Phase 2 Gate

1. **Unblock backup:** Start Docker Desktop (or install PostgreSQL client tools), run the `pg_dump` backup + `pg_restore --list` + temporary restore check from `IDEAGPT_DATABASE_BACKUP_VERIFICATION.md`.
2. **Approve & execute revised SQL:** Run the idempotent SQL in `IDEAGPT_PHASE_2_SQL_SAFETY_REVIEW.md` inside Supabase SQL Editor with your own CSPRNG passwords for `ideagpt_preview_role` and `ideagpt_prod_role`.
3. **Verify isolation:** Run real separate-credential tests confirming `ideagpt_preview_role` cannot access `production` and `ideagpt_prod_role` cannot access `preview` (and verify Supabase Session Pooler accepts `<role>.nvsxsiyowdfwuzfmmbvb`).
4. **Only after Steps 1–3:** Proceed to Phase 3 (`ideagpt-api-prod` on Render).
