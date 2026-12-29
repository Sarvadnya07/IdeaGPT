# IdeaGPT — Phase 3: Preview Cutover Readiness & Audit Report

**Date:** 2026-12-26  
**Scope:** Strictly read-only audit (Phases A, B, C, and Phase E readiness report). **Zero Render, Vercel, Supabase, Upstash, or Git mutations performed.**

---

## 1. Git Baseline (Initial & Final — Unchanged)

| Item | Status | Evidence |
|---|---|---|
| Branch | `VERIFIED` | `fix/ghcr-oci-label` |
| `HEAD` | `VERIFIED` | `6f41e709359bca3bfb3116d9bf827adb0aadf5da` |
| Stash | `VERIFIED` | `stash@{0}: On fix/ghcr-oci-label: Checkpoint C recovery Phase 1 snapshot: preserve working tree before repair` |
| Local uncommitted change in scope | `FIXED LOCALLY` | `apps/api/alembic/env.py` (+3 lines: comment + `connection.commit()` after `SET search_path`) |
| Git mutations performed in Phase 3 | `VERIFIED` | `NONE` (no staging, commits, pushes, merges, or branch switches) |

---

## 2. Exact `apps/api/alembic/env.py` Diff Assessment (Phase A)

```diff
diff --git a/apps/api/alembic/env.py b/apps/api/alembic/env.py
index d1c8bfb..317f83d 100644
--- a/apps/api/alembic/env.py
+++ b/apps/api/alembic/env.py
@@ -124,6 +124,9 @@ def run_migrations_online() -> None:
         if is_postgres and target_schema:
             # Restrict search_path and alembic_version table strictly to target_schema
             connection.execute(text(f'SET search_path TO "{target_schema}"'))
+            # End SQLAlchemy 2.0's implicit autobegin transaction so Alembic owns the
+            # migration transaction (required by op.get_context().autocommit_block()).
+            connection.commit()
             configure_kwargs["version_table_schema"] = target_schema
             configure_kwargs["include_schemas"] = True
             configure_kwargs["include_name"] = build_schema_include_name(target_schema)
```

- **Why needed:** `connection.execute(text('SET search_path ...'))` triggers SQLAlchemy 2.0's implicit autobegin transaction. When `e3f4a5b6c7d8` enters `op.get_context().autocommit_block()`, Alembic checks `_in_connection_transaction()` (`True`) and asserts `self._transaction is not None` (`False` because Alembic did not start the outer transaction) → `AssertionError`.
- **Safe to retain:** **Yes (`VERIFIED`).** `SET search_path` (session-level, not `LOCAL`) persists after `connection.commit()`. Offline mode (`run_migrations_offline()`) is completely untouched.
- **Transaction safety:** Improves correctness; Alembic cleanly owns the migration transaction from start to finish and can commit/re-open around `autocommit_block()`.
- **Validation results:**
  - `python -m py_compile apps/api/alembic/env.py`: `VERIFIED` (`PY_COMPILE: OK`)
  - `python -m alembic heads` (from `apps/api`): `VERIFIED` (`e3f4a5b6c7d8 (head)`)
  - Live Phase 2 Stages B & C (`preview` & `production`): `VERIFIED` (both migrated `9d1281023f9b` → `e3f4a5b6c7d8`, 10/10 tables, 4/4 `VALID` indexes)
  - `python -m pytest tests/test_postgres_schema_isolation.py` in global Python 3.12: `NOT VERIFIED` (`ModuleNotFoundError: No module named 'aiosqlite'` in global Python environment; no packages installed/modified)

---

## 3. Preview Infrastructure Audit (Phase B)

| Item | Status | Observed Evidence |
|---|---|---|
| Render service | `VERIFIED` | `ideagpt-api-preview` (`srv-dcm207o473hc73bad6j0`), Live deploy `dep-dcnd1pc9v7es73c88u10`, branch `fix/ghcr-oci-label`, commit `6f41e709359bca3bfb3116d9bf827adb0aadf5da` |
| `/health/live` | `VERIFIED` | `HTTP 200`: `{"status":"live","service":"IdeaGPT API","version":"1.0.0","git_sha":"6f41e709359bca3bfb3116d9bf827adb0aadf5da"}` (note: cold start timed out at 25s first request, responded immediately once warm) |
| `/health/ready` | `VERIFIED` | `HTTP 200`: `{"status":"ready","database":"connected","database_backend":"postgresql","redis":"connected"}` |
| Present env var NAMES (9) | `VERIFIED` | `APP_ENV`, `CLERK_PUBLISHABLE_KEY`, `CORS_ORIGIN_REGEX`, `CORS_ORIGINS`, `CREDENTIAL_ENCRYPTION_KEY`, `DATABASE_URL`, `DEFAULT_PROVIDER`, `RATE_LIMIT_ENABLED`, `REDIS_URL` (values masked; never revealed) |
| `DB_SCHEMA` on Render Preview | **`BLOCKED` (MISSING)** | Not present in Environment Variables, Secret Files, or Linked Environment Groups. **Preview is NOT yet running against the isolated `preview` schema.** |
| Supabase `preview` schema | `VERIFIED` | Migrated to `e3f4a5b6c7d8`, `10/10` tables, `94` constraints, `43` indexes, `4/4` `VALID` concurrent indexes, `0` user/project rows |
| `ideagpt_preview_role` pooler isolation | `VERIFIED` | Tested live over TLSv1.3 Session Pooler (`aws-0-ap-south-1.pooler.supabase.com:5432`): own-schema R/W/DDL OK; `production` & `public` denied |
| Runtime `search_path` code | `VERIFIED` | `apps/api/app/core/database.py` passes `server_settings={"statement_timeout": "...", "search_path": settings.resolved_db_schema}` to `asyncpg` — zero fallback to `public` once `DB_SCHEMA=preview` is set |
| Redis namespace code | `VERIFIED` | `apps/api/app/core/redis.py` maps `APP_ENV=staging` / `preview` → `"preview"` |
| Preview role password strength | `NOT VERIFIED` / advisory | Recommend rotating `ideagpt_preview_role` and `ideagpt_prod_role` to 16+ char random passwords via local `psql \password` before placing them in Render |

---

## 4. Secret-Safe Preview Cutover Change List (Phase C — Pending Approval)

To switch `ideagpt-api-preview` cleanly onto the isolated `preview` schema:

1. *(Recommended security hardening)* Rotate `ideagpt_preview_role` password to a 16+ character random password locally via `psql \password` (never pasted in chat or SQL Editor).
2. On Render **`ideagpt-api-preview`** (`srv-dcm207o473hc73bad6j0` → Environment):
   - **Add** `DB_SCHEMA` = `preview`
   - **Update** `DATABASE_URL` = `postgresql://ideagpt_preview_role.nvsxsiyowdfwuzfmmbvb:<URL_ENCODED_PASSWORD>@aws-0-ap-south-1.pooler.supabase.com:5432/postgres?sslmode=require` *(entered directly in Render dashboard by user — never pasted in chat)*
   - **Add** `DB_POOL_SIZE` = `5` and `DB_MAX_OVERFLOW` = `5` *(prevents exceeding Supabase Free `nano`'s 60-connection ceiling when Production is later added)*
   - **Keep unchanged:** `APP_ENV=staging` (maps to Redis namespace `preview`), `REDIS_URL`, `CLERK_PUBLISHABLE_KEY`, `CREDENTIAL_ENCRYPTION_KEY`, `CORS_ORIGINS`, `CORS_ORIGIN_REGEX`, `RATE_LIMIT_ENABLED`, `DEFAULT_PROVIDER`.
3. Trigger a redeploy of `ideagpt-api-preview` and verify:
   - `/health/live` & `/health/ready` return `HTTP 200`.
   - Protected routes return `401` unauthenticated; Clerk Preview sign-in works.
   - Disposable test project created via Preview UI/API appears in **`preview.projects`** (`users=1`, `projects=1`) and **`0`** new rows appear in `public.projects` or `production.projects`, then delete only the disposable test record.

---

## 5. Production Readiness Assessment (Phase E — Report Only, No Changes)

- **Dedicated Render Production service (`ideagpt-api-prod`):** Does not exist yet (₹0 Free tier feasible alongside Preview within 750 shared free hrs/month, with cold-start sleep trade-off).
- **Database:** `production` schema and `ideagpt_prod_role` are migrated and verified at `e3f4a5b6c7d8` (`10/10` tables, `0` rows). Rotate `ideagpt_prod_role` password to 16+ chars before provisioning Render Production.
- **Recommended Render Production env vars (names only):** `APP_ENV=production` (maps to Redis namespace `production`), `DB_SCHEMA=production`, `DATABASE_URL` (`ideagpt_prod_role.nvsxsiyowdfwuzfmmbvb`), `REDIS_URL`, `CLERK_PUBLISHABLE_KEY` (`pk_live_...`), `CREDENTIAL_ENCRYPTION_KEY` (new key distinct from Preview), `CORS_ORIGINS=https://idea-gpt-web.vercel.app`, `RATE_LIMIT_ENABLED=true`, `DB_POOL_SIZE=5`, `DB_MAX_OVERFLOW=5`, `DEFAULT_PROVIDER` (or real AI provider key if approved).
- **Vercel Production:** Still missing `NEXT_PUBLIC_API_URL` (must point to the future verified `https://<ideagpt-api-prod-host>/api/v1`). Do not set until `ideagpt-api-prod` is live and verified.
- **Git / PR:** `origin/main` does not yet contain `1bca2b5`..`6f41e70` or the local `apps/api/alembic/env.py` fix.
- **Cost:** ₹0 additional infrastructure spending remains feasible on Free tiers (trade-offs: Render cold starts, Supabase `nano` 60-connection / 500 MB limits, no automated Supabase backups).

---

## 6. Exact Next Action Requiring Approval

Approve cutting over **`ideagpt-api-preview` ONLY** by:
1. Setting `DB_SCHEMA=preview`, `DB_POOL_SIZE=5`, `DB_MAX_OVERFLOW=5`, and updating `DATABASE_URL` directly in Render's dashboard (using `ideagpt_preview_role.nvsxsiyowdfwuzfmmbvb` with a strong rotated password entered by you directly into Render).
2. Redeploying `ideagpt-api-preview` and running live smoke + `preview` schema persistence verification.

*(Production, Vercel Production, `public`, and `main` remain untouched.)*
