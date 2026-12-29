# IdeaGPT — Phase 4 Production Cutover Audit & Readiness Report

**Date:** 2026-12-26  
**Status:** **`READ-ONLY AUDIT COMPLETE — READY FOR GATE 1 APPROVAL`**  
**Paid Infrastructure Required:** **No (₹0/month feasible on existing Free tiers)**

---

## 1. Git Baseline & `apps/api/alembic/env.py` Review (Phases A & B)

| Item | Status | Evidence |
|---|---|---|
| Current branch | `VERIFIED` | `fix/ghcr-oci-label` |
| `HEAD` / `origin/fix/ghcr-oci-label` | `VERIFIED` | `6f41e709359bca3bfb3116d9bf827adb0aadf5da` |
| `origin/main` | `VERIFIED` | `e8fe41982a6904d8bd4708e553ca71a7fc440c90` (`0` behind / `6` ahead — direct ancestor of `fix/ghcr-oci-label`) |
| `stash@{0}` | `VERIFIED` | Preserved intact (`Checkpoint C recovery Phase 1 snapshot`) |
| `apps/api/alembic/env.py` diff | `FIXED LOCALLY` | `+3` lines: `connection.commit()` after `SET search_path TO "{target_schema}"` to end SQLAlchemy 2.0 implicit autobegin so Alembic owns the transaction for `op.get_context().autocommit_block()` |
| `py_compile` & `alembic heads` | `VERIFIED` | `PY_COMPILE: OK`; `e3f4a5b6c7d8 (head)` |
| Live migration proof (`env.py` fix) | `VERIFIED` | Both `preview` and `production` migrated cleanly `9d1281023f9b` → `e3f4a5b6c7d8` in Phase 2 |
| Offline mode impact | `VERIFIED` | None (change is strictly inside `run_migrations_online()`) |
| Full pytest in global Python | `NOT VERIFIED` | Global Python 3.12 lacks `aiosqlite` (no packages modified) |

---

## 2. Production Database Readiness (Supabase `IdeaGPT` — `nvsxsiyowdfwuzfmmbvb`)

| Check | Status | Live Read-Only Evidence |
|---|---|---|
| `ideagpt_prod_role` attributes | `VERIFIED` | `rolcanlogin=true`, all 6 elevated flags (`rolinherit`, `rolsuper`, `rolcreatedb`, `rolcreaterole`, `rolbypassrls`, `rolreplication`) = `false`, `setconfig=["search_path=production"]` |
| `production` schema | `VERIFIED` | Owner: `ideagpt_prod_role`, `10/10` tables, `alembic_version = e3f4a5b6c7d8` |
| `production` concurrent indexes | `VERIFIED` | `4/4` `indisvalid = true` (`ix_ai_tasks_user_id_created_at`, `ix_evaluations_idea_id_status`, `uq_ai_tasks_user_idempotency`, `uq_evaluations_active_per_idea`) |
| `production` row counts | `VERIFIED` | `users = 0`, `projects = 0` (clean, empty) |
| `preview` row counts | `VERIFIED` | `users = 1`, active `projects = 1` (`HackTrack`) |
| `public` row counts | `VERIFIED` | `users = 2`, `projects = 2`, `alembic_version = d2e3f4a5b6c7` (untouched) |
| Total active connections | `VERIFIED` | **`16 / 60`** (`44` connections headroom) |
| Pool sizing recommendation | `VERIFIED` | `DB_POOL_SIZE=5`, `DB_MAX_OVERFLOW=5` per Render service (`10` max each = `20/60` combined) |
| `ideagpt_prod_role` password strength | `NOT VERIFIED` / advisory | Rotate to a unique 16+ char CSPRNG password via local `psql \password` at Gate 2 |

---

## 3. Render Resource & Cost Analysis

| Item | Status | Live Evidence |
|---|---|---|
| Existing services (`3/25`) | `VERIFIED` | `ideagpt-api-preview` (Free, Live, `6f41e70`), `smartcare-ai-backend` (Free), `newslens-api` (Free) |
| `ideagpt-api-prod` | `BLOCKED` (not created) | Does **not** exist yet |
| Workspace plan & card | `VERIFIED` | `Hobby` (no payment card on file), projected bill **`$0.00 USD`** |
| Free instance hours | `VERIFIED` | **`14.85 / 750 hours`** |
| Bandwidth & pipeline mins | `VERIFIED` | `6 MB / 5 GB` BW; `17 / 500` pipeline minutes |
| Cost verdict | `VERIFIED` | **₹0/month additional cost** on Render Free (trade-off: cold-start sleep on idle) |

---

## 4. Vercel & Clerk Production Assessment

| Item | Status | Live Evidence |
|---|---|---|
| Canonical project | `VERIFIED` | `idea-gpt-web` (`prj_fmUKyI5Pv2iWTPfzGBM4zznOs0Fd`) |
| Current Production deploy | `VERIFIED` | `DPipa22ZPciNdqWbQS2N7e4BUACE` (`main`, `f816a6b`, `Ready`, `https://idea-gpt-web.vercel.app/`) |
| `NEXT_PUBLIC_API_URL` (`Production`) | **`BLOCKED` (MISSING)** | Exists in **`Preview` only** — must be added in `Production` scope at Gate 4 |
| Clerk keys (`Production`) | `NOT VERIFIED` (secret type) | `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` exist in `Production and Preview` scope — confirm directly in Vercel/Clerk whether `Production` uses dedicated `pk_live_`/`sk_live_` keys (never share Preview secrets in chat) |
| Redis namespace separation | `VERIFIED` | `APP_ENV=production` → `production:*` in `apps/api/app/core/redis.py` (distinct from Preview's `preview:*`) |
| Production deploy code gap | `BLOCKED` | Current `main` deploy (`f816a6b`) predates `base-url.ts`, Upstash TLS, CSP origin fix, Redis/DB schema isolation, `GIT_SHA` fallback, and local `env.py` fix |

---

## 5. Exact Production Environment Variable Checklist (Phase C)

### Render `ideagpt-api-prod` (Docker, `apps/api`, Free tier, Singapore, Health check `/health/live`)
- `APP_ENV` = `production` *(enables `production:*` Redis namespace & fail-closed checks)*
- `DB_SCHEMA` = `production`
- `DB_POOL_SIZE` = `5`
- `DB_MAX_OVERFLOW` = `5`
- `DATABASE_URL` = `postgresql://ideagpt_prod_role.nvsxsiyowdfwuzfmmbvb:<URL_ENCODED_16+_CHAR_PWD>@aws-0-ap-south-1.pooler.supabase.com:5432/postgres?sslmode=require` *(entered directly in Render by user)*
- `REDIS_URL` = *(existing Upstash `rediss://...` TLS URL, entered directly in Render)*
- `CLERK_PUBLISHABLE_KEY` = *(Clerk Production `pk_live_...`, distinct from Preview)*
- `CREDENTIAL_ENCRYPTION_KEY` = *(fresh Fernet key distinct from Preview, entered directly in Render)*
- `CORS_ORIGINS` = `https://idea-gpt-web.vercel.app`
- `RATE_LIMIT_ENABLED` = `true`
- `DEFAULT_PROVIDER` = `mock` *(or real AI provider key if separately approved)*

### Vercel `idea-gpt-web` (`Production` scope only)
- **Add:** `NEXT_PUBLIC_API_URL` = `https://<ideagpt-api-prod-hostname>/api/v1` *(after Gate 3 verifies the live URL)*
- **Verify:** `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` (`pk_live_...`) & `CLERK_SECRET_KEY` (`sk_live_...`) scoped to Production only.

---

## 6. Execution Approval Gates

| Gate | Action | Status |
|---|---|---|
| **Gate 1** | Stage, commit, and push `apps/api/alembic/env.py` (+3 lines) on `fix/ghcr-oci-label` (and open/merge PR to `main` when ready) | **NEXT — AWAITING APPROVAL** |
| **Gate 2** | Rotate `ideagpt_prod_role` password (16+ chars via local `psql \password`) & create/configure Render `ideagpt-api-prod` (Free tier) | Pending Gate 1 |
| **Gate 3** | Deploy `ideagpt-api-prod` & verify `/health/live`, `/health/ready`, `pg_stat_activity` (`ideagpt_prod_role`), Redis `production:*`, cross-schema denial, Preview health | Pending Gate 2 |
| **Gate 4** | Set Vercel Production `NEXT_PUBLIC_API_URL` (and verify Clerk Production keys) & deploy `idea-gpt-web` Production | Pending Gate 3 |
| **Gate 5** | Run authenticated Production E2E test (1 disposable project, verify in `production.projects`, confirm absent in `preview`/`public`, delete via UI, verify soft-delete) | Pending Gate 4 |
