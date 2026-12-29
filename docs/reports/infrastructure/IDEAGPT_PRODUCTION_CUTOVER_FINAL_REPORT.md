# IdeaGPT — Production Cutover Final Report

**Date:** 2026-12-26  
**Branch / HEAD:** `fix/ghcr-oci-label` @ `6588523aebfe53eb0ac6dfb51eb4a72db6e8fb62`  
**Stash:** `stash@{0}` intact  
**Staged Files:** None  
**Budget Target:** ₹0 additional spending (Free tiers)  
**Overall Readiness:** **NOT YET PRODUCTION READY — `BLOCKED BY USER APPROVAL`**

---

## 1. Item-by-Item Status Matrix

| Item | Classification | Evidence |
|---|---|---|
| Frontend `getApiBaseUrl()` + localhost fallback removal (`1bca2b5`, `6588523`) | **COMMITTED** (`6588523` local) / **PUSHED** (`1bca2b5`, `0c31f92` on Preview) | `origin/main` (`f816a6b`) still has old hardcoded `localhost:8000` fallbacks. |
| CSP `connect-src` API origin fix (`0c31f92`) | **DEPLOYED** (Preview) / **LIVE VERIFIED** (Preview) | Preview `idea-gpt-g7xfik2og` reaches `ideagpt-api-preview.onrender.com` without CSP blocks. |
| Upstash Redis TLS normalization (`430bb47`) | **DEPLOYED** (Preview) / **LIVE VERIFIED** (Preview) | Render `/health/ready` returns `"redis":"connected"`; Upstash usage rose from `0` → `40` commands. |
| Redis `<env>:*` key isolation (4 active consumers + 7 tests) | **FIXED LOCALLY** | `apps/api/app/core/redis.py`, `rate_limit.py`, `services/cache_service.py`, `ai/gateway/evidence/cache.py`, `ai/gateway/security/admission_control.py`, `tests/test_redis_env_isolation.py`. Full `pytest`: `342 passed, 4 skipped`. |
| PostgreSQL `DB_SCHEMA` isolation + Alembic targeting (+ 13 tests) | **FIXED LOCALLY** | `apps/api/app/core/config.py`, `database.py`, `alembic/env.py`, `tests/test_postgres_schema_isolation.py`. |
| `Dockerfile` `GIT_SHA=unknown` shadowing `RENDER_GIT_COMMIT` | **FIXED LOCALLY** | `apps/api/app/core/config.py:236-243` (`GIT_SHA_FALLBACK=PASS`). |
| Frontend suite (`typecheck`, `lint`, `209/209` tests, `30/30` build) | **LIVE VERIFIED** (local build) | `WEB_TC=0`, `WEB_LINT=0`, `WEB_TEST=0`, `WEB_BUILD=0`. |
| Backend suite (`pip check`, `alembic`, `mypy`, `flake8`, `342/342` pytest) | **LIVE VERIFIED** (local suite) | `PIP_CHECK=0`, `ALEMBIC=0`, `MYPY=0` (`158` files), `FLAKE8_CRIT=0`, `PYTEST=0`. |
| Supabase `preview` / `production` schemas + restricted roles SQL | **BLOCKED BY USER APPROVAL** | Exact SQL prepared in `IDEAGPT_POSTGRES_ISOLATION_IMPLEMENTATION_REPORT.md`; **not executed**. Free Plan has **no automated backups** (run manual `pg_dump` first). |
| Scoped commit & push of 10 backend isolation files + `6588523` | **BLOCKED BY USER APPROVAL** | Zero files staged; exact commit plan in Section 2. |
| Render `ideagpt-api-prod` creation (`Free` ₹0, `main`, `APP_ENV=production`) | **BLOCKED BY USER APPROVAL** | Currently `736.17 / 750` free hrs remaining; 15-min idle sleep trade-off. |
| Vercel `idea-gpt-web` `Production` `NEXT_PUBLIC_API_URL` | **BLOCKED BY USER APPROVAL** | Still `Preview` only; must point to verified `ideagpt-api-prod` URL (`/api/v1`). |
| Clerk Production live keys (`pk_live_...` / `sk_live_...`) verification | **NOT VERIFIED** | Present on Vercel `Production` scope; live vs test key type not inspected without exposing values. |
| Duplicate Vercel project (`ideagpt`) pause/disconnect | **BLOCKED BY USER APPROVAL** | Currently builds the same pushes alongside `idea-gpt-web`. |
| End-to-end Production smoke test (`idea-gpt-web.vercel.app`) | **NOT VERIFIED** | Pending deployment of `ideagpt-api-prod`, env vars, and PR merge into `main`. |

---

## 2. Exact Scoped Commit Plan (Phase 1 — Awaiting Approval)

Stage and commit **only** these 10 files (leaving all unrelated UI/report files untouched):
```bash
git add \
  apps/api/alembic/env.py \
  apps/api/app/ai/gateway/evidence/cache.py \
  apps/api/app/ai/gateway/security/admission_control.py \
  apps/api/app/core/config.py \
  apps/api/app/core/database.py \
  apps/api/app/core/rate_limit.py \
  apps/api/app/core/redis.py \
  apps/api/app/services/cache_service.py \
  apps/api/tests/test_redis_env_isolation.py \
  apps/api/tests/test_postgres_schema_isolation.py
git commit -m "fix(isolation): add env-namespaced Redis keys, DB_SCHEMA targeting, and GIT_SHA fallback"
git push origin fix/ghcr-oci-label
```
*(Pushes both `6588523` and the new isolation commit to `origin/fix/ghcr-oci-label`.)*

---

## 3. Rollback Summary

- **Frontend (Vercel):** Promote previous `Ready` Production deployment (`f816a6b`).
- **Backend (Render):** Rollback `ideagpt-api-prod` to previous healthy deploy or delete new service.
- **Database (Supabase):** Restore from manual `pg_dump` backup taken prior to schema SQL execution; drop new roles/schemas only if empty.

---

## 4. Specific Approvals Requested to Execute Phases 2–5

Reply approving whichever items you want executed (in order):

1. **Approve Phase 1 Git push:** Commit the 10 scoped backend files above and push `fix/ghcr-oci-label` (`6588523` + isolation commit).
2. **Approve Phase 2 Supabase SQL:** Run the prepared `preview`/`production` schema + least-privilege role SQL in Supabase `IdeaGPT` (after you take a manual `pg_dump` backup) and verify cross-schema access denial.
3. **Approve Phase 3 Render `ideagpt-api-prod`:** Create Free (`₹0`) Docker service on Render (`main`, `apps/api`, `Singapore`, `APP_ENV=production`, `DB_SCHEMA=production`) — you enter the secret env values directly in Render (`DATABASE_URL`, `REDIS_URL`, `CREDENTIAL_ENCRYPTION_KEY`, `CLERK_PUBLISHABLE_KEY`, LLM key).
4. **Approve Phase 4 Vercel `Production` env + duplicate check:** Set `NEXT_PUBLIC_API_URL=https://<prod-host>/api/v1` for `Production` on `idea-gpt-web` (and confirm whether to pause duplicate `ideagpt`).
5. **Approve Phase 5 PR merge & Production smoke test:** Merge PR into `main`, verify `idea-gpt-web.vercel.app` → `ideagpt-api-prod` → `production` schema + `production:*` Redis keys end-to-end.
