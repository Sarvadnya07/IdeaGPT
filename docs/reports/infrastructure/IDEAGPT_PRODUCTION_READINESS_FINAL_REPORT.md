# IdeaGPT — Production Readiness Final Report

**Date:** 2026-12-26  
**Budget Constraint:** ₹0 additional spending  
**Git State (Preserved Untouched):** Branch `fix/ghcr-oci-label`, `HEAD` = `6588523aebfe53eb0ac6dfb51eb4a72db6e8fb62`, `stash@{0}` intact. **Zero commits, pushes, merges, deployments, or cloud mutations performed.**

---

## 1. Status Summary

| Issue | Status | Evidence |
|---|---|---|
| **A. Production Backend** | **REQUIRES CLOUD APPROVAL** | No dedicated Production backend exists on Render. Free tier currently has `736.17 / 750` instance-hours left (can host a free `ideagpt-api-prod` with 15m sleep trade-off). |
| **B. Production `NEXT_PUBLIC_API_URL`** | **REQUIRES CLOUD APPROVAL** | Still `Preview` only on `idea-gpt-web`; `main` (`f816a6b`) still lacks `getApiBaseUrl()`. |
| **C. Redis Environment Isolation** | **FIXED LOCALLY** | Namespaced **all 4 active Redis consumers** (`cache_service.py`, `rate_limit.py` via SlowAPI `key_prefix`, `evidence/cache.py`, `admission_control.py`). Verified with **`326 passed, 4 skipped`** (`test_redis_env_isolation.py` `4/4` + `test_proxy_and_metrics.py` `17/17`). |
| **D. PostgreSQL Production Isolation** | **REQUIRES CLOUD APPROVAL** | Org is at **`2/2` active free Supabase projects**. Recommend `preview`/`production` schemas + restricted DB roles in existing `IdeaGPT` DB for ₹0 (accepting zero automated backups), or Supabase Pro (`$25/mo`) for physical isolation + daily backups. |
| **E. Duplicate Vercel Project (`ideagpt`)** | **CONFIRMED** | Builds the same pushes as `idea-gpt-web` (via root `vercel.json`). Recommend pausing/disconnecting after approval. |

---

## 2. Verified Local Test Results

- `flake8 --select=E9,F63,F7,F82` (5 modified files): **`0` issues**
- `mypy` (5 modified files): **`0` issues**
- `pytest tests/test_redis_env_isolation.py tests/test_proxy_and_metrics.py`: **`21 passed in 1.18s`**
- Full backend `pytest -q`: **`326 passed, 4 skipped in 79.03s` (`FULL_PYTEST=0`)**

---

## 3. Direct Answers to Your Six Final Questions

1. **Can we establish a Production backend using existing free infrastructure?**  
   **YES (with trade-offs):** Render Hobby has `736.17 / 750` free instance hours remaining and `3 / 25` services. A second free Docker service (`ideagpt-api-prod`) can run at ₹0, accepting 15-min idle sleep (~1 min cold start) and shared 750h pool exhaustion risk if all 3 free services stay continuously active.
2. **Can the existing Redis database safely serve Preview and Production after namespacing?**  
   **YES** — once the local fix in `redis.py`, `cache_service.py`, `rate_limit.py`, `evidence/cache.py`, and `admission_control.py` is deployed (`preview:*` vs `production:*`). Usage is `40 / 500k` cmds/mo.
3. **Can the existing Supabase project safely support Preview and Production?**  
   **With logical isolation + strict DB roles (₹0): YES, with caveats** — create separate `preview` & `production` schemas with restricted roles and explicit Alembic targets. Caveat: Free Plan has **no automated backups** and shares the 7-day auto-pause.
4. **Is any paid infrastructure genuinely necessary right now?**  
   **NO** to stand up a working isolated stack with accepted free-tier trade-offs. **YES** (`$7/mo` Render Starter + `$25/mo` Supabase Pro) if you require always-on uptime, physical DB isolation, and automated daily backups.
5. **What exact cloud changes require my approval?**
   - Commit & push local Redis namespacing + `6588523` to `fix/ghcr-oci-label`.
   - Provision `ideagpt-api-prod` on Render (`main`, `APP_ENV=production`, `apps/api/Dockerfile`).
   - Create isolated `preview`/`production` schemas + roles in Supabase (or approve Pro/pausing another project).
   - Set `NEXT_PUBLIC_API_URL` (`Production` scope) on `idea-gpt-web` once `ideagpt-api-prod` is live.
   - Verify Clerk `pk_live_...` / `sk_live_...` for Production and pause duplicate `ideagpt` Vercel project.
   - Merge PR (`1bca2b5` → `430bb47` → `0c31f92` → `6588523` + Redis isolation) into `main`.
6. **What remains before IdeaGPT can be called Production-ready?**  
   Deploying the approved commits to `main` & `ideagpt-api-prod`, configuring Production `DATABASE_URL` / `NEXT_PUBLIC_API_URL` / Clerk live keys / LLM API key, and running a live Production smoke test (sign-in → create project → evaluate → refresh → logout).
