# IdeaGPT — Localhost Fix Pre-Deployment Gate

**Date:** 2026-12-26  
**Mode:** Strictly read-only investigation. **No push, commit, merge, rebase, deploy, or cloud setting modification occurred.**  
**Final Recommendation:** **`BLOCKED_BY_PRODUCTION_BACKEND`**

*(Secondary blockers also verified: `NEXT_PUBLIC_API_URL` is missing from `idea-gpt-web` `Production` scope, and duplicate Vercel project `ideagpt` builds the same pushes alongside `idea-gpt-web`.)*

---

## 1. Actual Production Deployment SHA (`idea-gpt-web`)

- **Production Domain:** `https://idea-gpt-web.vercel.app/`
- **Deployment URL:** `https://idea-gpt-nwr3x61yq-sarvadnya07s-projects.vercel.app/`
- **Branch:** `main`
- **Commit SHA:** **`f816a6bdc1b5f859f81511c3d74a08b761036b79`** (`f816a6b` — `Merge pull request #73 from Sarvadnya07/fix/ghcr-oci-label`)
- **Status:** `Ready` (`51s`, `Dec 24, 2026, 6:46:14 PM GMT+5:30`)
- **Contains localhost fix (`getApiBaseUrl()`):** **NO** — still contains the pre-`1bca2b5` hardcoded `"http://localhost:8000/api/v1"` fallbacks and `"Cannot connect to API server at http://localhost:8000. Please ensure the backend is running."` error message.

---

## 2. Actual Preview Deployment SHA (`idea-gpt-web`)

- **Preview URL:** `https://idea-gpt-g7xfik2og-sarvadnya07s-projects.vercel.app/`
- **Branch:** `fix/ghcr-oci-label`
- **Commit SHA:** **`0c31f926171126124913701a5692d30afb2136e0`** (`0c31f92` — `fix(csp): use API origin instead of /api/v1 path in connect-src`)
- **Status:** `Ready` (`18s`, `Dec 24, 2026, 7:24:47 PM GMT+5:30`)
- **Contains `1bca2b5` + `430bb47` + `0c31f92`:** **YES**
- **Contains local commit `6588523`:** **NO** (`6588523` is local-only, ahead 1 of `origin/fix/ghcr-oci-label`).

---

## 3. Exact Commits Required to Release the Fix

All four commits form a clean linear chain on `fix/ghcr-oci-label`, all verified ancestors of local `HEAD` (`6588523`):

1. **`1bca2b5`** — `fix(cloud): remove localhost API fallback, add Supabase asyncpg SSL & fail-closed readiness`  
   *(8 files: `apps/web/lib/api/{base-url,client,errors,index}.ts`, `apps/web/hooks/useAITask.ts`, `apps/api/app/core/{config,database}.py`, `apps/api/app/main.py`)*
2. **`430bb47`** — `fix(redis): normalize Upstash TLS URLs, raise timeouts, and read RENDER_GIT_COMMIT`  
   *(4 files: `apps/api/app/core/{config,rate_limit,redis}.py`, `apps/api/app/services/cache_service.py`)*
3. **`0c31f92`** — `fix(csp): use API origin instead of /api/v1 path in connect-src`  
   *(1 file: `apps/web/next.config.mjs`)*
4. **`6588523`** *(local-only, not yet pushed)* — `fix(web): reject invalid production API base URLs`  
   *(2 files: `apps/web/lib/api/base-url.ts`, `apps/web/tests/api-base-url.test.ts`)*

*(Note: `69907e5` is already an ancestor on `origin/main` via PR #73 `f816a6b`.)*

---

## 4. Verified Production Backend Status

**BLOCKER — No dedicated Production backend exists for IdeaGPT.**

Render workspace (`Sarvadnya's workspace`, 3 total services):
- **`ideagpt-api-preview`** (`srv-dcm207o473hc73bad6j0`) — Docker Free, Singapore, branch **`fix/ghcr-oci-label`** @ **`430bb47`**, `Live`, `https://ideagpt-api-preview.onrender.com` *(Preview backend — must NOT be used as Production)*.
- `smartcare-ai-backend` — unrelated repo (`Sarvadnya07/smartcare-production`).
- `newslens-api` — unrelated repo (`Sarvadnya07/NewsLens`).

---

## 5. Production API Environment Variable Status (`idea-gpt-web`)

| Key | Scopes | Status |
|---|---|---|
| **`NEXT_PUBLIC_API_URL`** | **`Preview` only** | **MISSING for `Production`** |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | `Production and Preview` | Configured |
| `CLERK_SECRET_KEY` | `Production and Preview` | Configured |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | `Production and Preview` | Configured |
| `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | `Production and Preview` | Configured |
| `NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL` | `Production and Preview` | Configured |
| `NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL` | `Production and Preview` | Configured |

No shared environment variables are linked. No secret values were viewed or exposed.

---

## 6. Duplicate Vercel Deployment Risk (`ideagpt`)

**CONFIRMED — Pushes touching `apps/web` trigger builds on BOTH `idea-gpt-web` AND `ideagpt`.**

- **`ideagpt`** (`https://ideagpt.vercel.app/`): linked to `Sarvadnya07/IdeaGPT`, `productionBranch: main`, Root Directory empty (`./`).
- Root `vercel.json` overrides `Ignored Build Step` with:
  ```sh
  if [ -z "$VERCEL_GIT_PREVIOUS_SHA" ] || ! git cat-file -e "$VERCEL_GIT_PREVIOUS_SHA^{commit}" 2>/dev/null; then exit 1; else git diff --quiet "$VERCEL_GIT_PREVIOUS_SHA" HEAD -- apps/web packages api; fi
  ```
  with `"deploymentEnabled": true`.
- Verified live: `ideagpt` already built **both** `main` (`f816a6b`, `Ready`) and `fix/ghcr-oci-label` (`0c31f92`, `Ready`) alongside `idea-gpt-web`.

---

## 7. Safest Deployment Procedure

1. **Provision a dedicated Production backend** (separate from `ideagpt-api-preview`), with Production PostgreSQL, Redis, Clerk live/production keys, `CREDENTIAL_ENCRYPTION_KEY`, and `CORS_ORIGINS=https://idea-gpt-web.vercel.app`.
2. **Set `NEXT_PUBLIC_API_URL`** on `idea-gpt-web` scoped to **`Production`** pointing to the verified Production HTTPS backend URL (ending in `/api/v1`).
3. **Decide on duplicate `ideagpt` project** (pause/disconnect or disable Git deployments) before merging to `main` so redundant builds do not run.
4. **Push `6588523` to `origin/fix/ghcr-oci-label`** first and confirm Preview (`idea-gpt-web` + `ideagpt-api-preview`) stays green.
5. **Merge via PR** (`1bca2b5` → `430bb47` → `0c31f92` → `6588523`) into `main`, then verify `idea-gpt-web.vercel.app` hits the Production HTTPS API with zero `localhost:8000` calls.

---

## 8. Exact Actions Requiring Your Approval

1. **Approve provisioning** a dedicated Production backend (do **not** reuse `ideagpt-api-preview`).
2. **Provide/enter `NEXT_PUBLIC_API_URL`** for `idea-gpt-web` **`Production`** scope directly in Vercel once the Production backend URL exists.
3. **Approve pushing `6588523`** to `origin/fix/ghcr-oci-label` (for Preview verification first).
4. **Approve retiring/disconnecting** the duplicate `ideagpt` Vercel project (or confirm you want both deploying).
5. **Approve PR merge** into `main` only after steps 1–4 are complete.

---

## Git Preservation Confirmation

- Branch `fix/ghcr-oci-label` (`HEAD` = `6588523`), `stash@{0}`, and all working-tree edits/untracked files were **completely untouched**.
- Zero pushes, commits, merges, rebases, deployments, or cloud changes occurred.
