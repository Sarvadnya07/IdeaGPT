# IdeaGPT — Phase 2 Migration Plan (Revised, Separate From Production Deployment)

**Date:** 2026-12-26  
**Mode:** Plan only — **zero SQL, migrations, data copies, or cloud edits executed.**

---

## 1. Key Revisions

- **Unsafe generic `INSERT ... SELECT` data-copy instructions removed.** Both `preview` and `production` start **clean and empty** at Alembic head `e3f4a5b6c7d8`. Any future data copy requires a separately reviewed plan covering foreign keys, table ordering, PKs, sequence resets, and row-count reconciliation.
- **Database preparation is strictly separated from Production deployment** (no `ideagpt-api-prod` Render service exists yet; `idea-gpt-web` `Production` `NEXT_PUBLIC_API_URL` is missing).
- **`apps/api/app/main.py:421`** (hardcoded `'public'` in `/health/db-diagnostics`) remains a documented non-blocking follow-up pending separate code-change approval.

---

## 2. Part A — Database Preparation Sequence (Separate From Prod Deploy)

1. Execute fail-closed passwordless SQL from `IDEAGPT_PHASE_2_CORRECTED_SQL.md` in Supabase SQL Editor (`nvsxsiyowdfwuzfmmbvb`).
2. Set unique CSPRNG passwords and enable `LOGIN` via local `psql` `\password` (never in SQL Editor text or chat).
3. Test **real Session Pooler login** for `ideagpt_preview_role.nvsxsiyowdfwuzfmmbvb` and `ideagpt_prod_role.nvsxsiyowdfwuzfmmbvb` (`NOT VERIFIED` until executed).
4. Run `alembic upgrade head` (`e3f4a5b6c7d8`) freshly inside `preview` (`DB_SCHEMA=preview`) using `ideagpt_preview_role`.
5. Run `alembic upgrade head` (`e3f4a5b6c7d8`) freshly inside `production` (`DB_SCHEMA=production`) using `ideagpt_prod_role`.
   - Confirm `alembic_version` resides inside `preview.alembic_version` and `production.alembic_version` (NOT `public.alembic_version`).
   - Confirm pending migration `e3f4a5b6c7d8` (`CREATE INDEX CONCURRENTLY`) succeeds cleanly on fresh empty schemas.
6. Run **real separate-credential cross-schema denial tests**:
   - `ideagpt_preview_role` → `SELECT 1 FROM production.users;` → **MUST FAIL**.
   - `ideagpt_prod_role` → `SELECT 1 FROM preview.users;` → **MUST FAIL**.
   - Either role → `SELECT 1 FROM public.users;` → **MUST FAIL (`permission denied for table users`)**.

---

## 3. Part B — Separate Production Deployment Prerequisites (Requires Separate Approval)

- Provision dedicated Render service `ideagpt-api-prod` (`Free` for ₹0 with 15-min idle sleep trade-off, or `Starter $7/mo` always-on).
- Configure `APP_ENV=production`, `DB_SCHEMA=production`, Production `DATABASE_URL`, `REDIS_URL`, `CREDENTIAL_ENCRYPTION_KEY`, `CORS_ORIGINS=https://idea-gpt-web.vercel.app`, Clerk `pk_live_...` / `sk_live_...`, and LLM API key.
- Set `NEXT_PUBLIC_API_URL` (`Production` scope) on `idea-gpt-web` pointing to `https://<prod-host>/api/v1`.
- Decide on duplicate Vercel project `ideagpt`.
- Merge approved PR into `main` and execute live Production smoke test.

---

## 4. Recovery Semantics (Corrected)

- **Pre-cutover:** `public` is unchanged; reverting Preview config to `public` is safe.
- **Post-cutover (Preview):** New writes exist in `preview`; reverting to `public` hides them (**NOT** zero-data-loss).
- **Post-cutover (Production):** Once real users write to `production`, **never** revert to `public`. Use forward fixes, verified `pg_dump` restore, or an explicit reconciliation procedure.
