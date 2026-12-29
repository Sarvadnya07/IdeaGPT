# IdeaGPT — Production API Configuration Report

**Date:** 2026-12-26  
**Status:** **`REQUIRES CLOUD APPROVAL`**

## 1. Current State (`idea-gpt-web`, `prj_fmUKyI5Pv2iWTPfzGBM4zznOs0Fd`)

| Variable | Preview Scope | Production Scope | Finding |
|---|---|---|---|
| `NEXT_PUBLIC_API_URL` | **Present** (`https://ideagpt-api-preview.onrender.com/api/v1`) | **MISSING** | **CONFIRMED** — must NOT reuse Preview backend URL for Production |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Present | Present | **CONFIRMED** (verify live `pk_live_...` key for Production) |

## 2. Deployed SHA Gap

- **Production (`idea-gpt-web.vercel.app`):** `main` @ `f816a6b` — **still contains** pre-`1bca2b5` hardcoded `localhost:8000` fallbacks & error message (`CONFIRMED`).
- **Preview (`fix/ghcr-oci-label`):** `0c31f92` — has `base-url.ts` + CSP origin fix, missing local `6588523` (`CONFIRMED`).

## 3. Exact Proposed Production Change (Do Not Execute Until Approved)

Once `ideagpt-api-prod` exists and `/health/ready` returns HTTP `200` with `"database_backend":"postgresql"` and `"redis":"connected"`:

```text
Vercel Project: idea-gpt-web
Environment:    Production ONLY
Key:            NEXT_PUBLIC_API_URL
Value:          https://<verified-production-backend>/api/v1
```

*Requires a Production rebuild/redeploy because `NEXT_PUBLIC_*` variables are inlined at build time.*

## 4. Duplicate Vercel Project (`ideagpt`, `prj_Q5UhNNn8nswFtZINOVoqONClnOvF`)

- **CONFIRMED:** Root `vercel.json` watches `apps/web packages api` with `deploymentEnabled: true`, so pushes touching `apps/web/` trigger builds on **both** `idea-gpt-web` and `ideagpt`.
- **Safe recommendation (no changes made):** Pause or disconnect Git deployments on `ideagpt` after confirming it serves no required Production traffic.
