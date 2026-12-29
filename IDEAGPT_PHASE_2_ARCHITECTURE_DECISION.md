# IdeaGPT — Phase 2 Architecture Decision (Revised)

**Date:** 2026-12-26  
**Status:** **DOCUMENTATION REVISED — AWAITING APPROVAL (ZERO MUTATIONS EXECUTED)**

---

## 1. Current Verified Ownership & Environment State

| Fact | Status | Evidence |
|---|---|---|
| Live Supabase DB (`IdeaGPT`, `nvsxsiyowdfwuzfmmbvb`) | **VERIFIED** | `public` schema has 10 tables (`users=2`, `projects=2`, `ideas=1`, `evaluations=1`, `alembic_version=d2e3f4a5b6c7`). |
| Live Preview backend (`ideagpt-api-preview`) | **VERIFIED** | Only backend currently connected (using `postgres` role on `public`). |
| Live Production backend (`ideagpt-api-prod`) | **NOT PRESENT** | No Production Render service exists yet; `idea-gpt-web` `Production` `NEXT_PUBLIC_API_URL` is missing. |
| `public` table RLS & default grants | **VERIFIED** | All 10 `public` tables have `rls_enabled=true`, `0` policies (default-deny for PostgREST `anon`/`authenticated`). |
| `PUBLIC` privilege on schema `public` | **VERIFIED** | `=U/pg_database_owner` (`USAGE` only — **no** `CREATE` for `PUBLIC`). |

---

## 2. Recommended Architecture (₹0 Constraint)

**Controlled migration into dedicated empty schemas (`preview` and `production`) inside existing `IdeaGPT` Supabase project — separated from Production backend provisioning.**

- **Start both `preview` and `production` clean and empty** at Alembic head `e3f4a5b6c7d8` (no generic `INSERT ... SELECT` copy of Preview test records!).
- Leave `public` untouched during initial preparation.
- **Database preparation is strictly separate from Production deployment** (creating `ideagpt-api-prod`, setting Render/Vercel env vars, and deploying `main` require separate approvals).

---

## 3. Corrected Rollback & Recovery Semantics

| Stage | Switching back to `public` safe? | Correct Strategy |
|---|---|---|
| **A. Pre-cutover** (before Preview switches to `preview`) | **YES** | `public` is unchanged; no new writes have occurred in `preview`. |
| **B. Post-cutover — Preview** (after writes occur in `preview`) | **NO (hides new writes)** | Use forward fixes or explicit backup restore; reverting to `public` drops visibility of any new `preview` rows. |
| **C. Post-cutover — Production** (after real users write to `production`) | **NO (application-level data loss)** | **Never** revert to `public`. Use forward fixes, verified `pg_dump` restore, or a dedicated reconciliation procedure. |
