# IdeaGPT — Cloud Backend Hosting & Vercel API Connectivity Report

**Date:** 2026-12-24  
**Repository:** `Sarvadnya07/IdeaGPT`  
**Backend Deployment Branch:** `main` (commit `f816a6bdc1b5f859f81511c3d74a08b761036b79`, which includes merged PR #69 `fix/ultimate-production-readiness`)  
**Local Working Branch:** `fix/ghcr-oci-label` (contains local connectivity hardening; **no commits pushed**, **no production Vercel deployment triggered**)

---

## Final Classifications

| Area | Classification | Evidence |
|---|---|---|
| **BACKEND DEPLOYMENT** | **PASS** | Render Free Docker Web Service `ideagpt-api-preview` (`srv-dcm207o473hc73bad6j0`) is **`Live`** at `https://ideagpt-api-preview.onrender.com` (first deploy `dep-dcm2088473hc73bad7j0`, 1m 13s, HTTP 200 on `/health/live`, `/health`, `/health/ready`, HTTP 401 on unauthenticated `/api/v1/projects`). |
| **POSTGRESQL** | **PARTIAL** | Existing Supabase `IdeaGPT` project (`nvsxsiyowdfwuzfmmbvb`, `ap-south-1`, Free Plan, `nano`) was resumed and is **`Healthy`** with all 10 expected tables intact (`ai_artifacts`, `ai_tasks`, `alembic_version`, `evaluation_history`, `evaluations`, `ideas`, `projects`, `provider_credentials`, `roadmaps`, `users`). **Remaining step:** user must enter `DATABASE_URL` secret into Render so `ideagpt-api-preview` switches off its default ephemeral SQLite fallback. |
| **REDIS** | **PARTIAL** | New Upstash Free Tier Redis `ideagpt-redis` (`ap-south-1`, TLS enabled, port `6379`) is **`Active`** at `immune-chicken-260918.upstash.io`. **Remaining step:** user must enter `REDIS_URL` (`rediss://...`) secret into Render. |
| **VERCEL API CONFIGURATION** | **PASS** | Added `NEXT_PUBLIC_API_URL=https://ideagpt-api-preview.onrender.com/api/v1` scoped to **`Preview` only** on `idea-gpt-web` (`Production` untouched; no production deployment triggered). |
| **FRONTEND CONNECTIVITY** | **PARTIAL** | Local fallback bug fixed (`apps/web/lib/api/base-url.ts`). Live Preview env var configured on Vercel; full end-to-end Preview browser test requires user to add Preview-scoped `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` on Vercel and trigger a Preview redeploy. |
| **AUTHENTICATION** | **PARTIAL** | Backend strictly rejects unauthenticated `/api/v1/projects` with HTTP **401**. Full Clerk sign-in test on Preview requires matching `CLERK_PUBLISHABLE_KEY` in Render and Preview-scoped `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` in Vercel. |
| **AI GENERATION** | **NOT TESTED** | `DEFAULT_PROVIDER=mock` is set until the user enters LLM provider API keys (e.g., `GROQ_API_KEY` / `OPENAI_API_KEY` / `GEMINI_API_KEY`) directly in Render. |
| **PRODUCTION READINESS** | **NOT READY** | Free-tier Preview infrastructure is live and verified; complete wiring requires the user-entered secrets listed in Section 6, followed by Preview redeploy & authenticated smoke test. |

---

## 1. Hosting Architecture (Free Tier — $0/mo)

| Layer | Provider | Project / Service Name | Identifier / Host | Region | Plan | Status |
|---|---|---|---|---|---|---|
| **Frontend** | Vercel | `idea-gpt-web` | `idea-gpt-web.vercel.app` | Global Edge | Hobby | Existing (`Preview` env updated) |
| **Backend** | Render | `ideagpt-api-preview` | `srv-dcm207o473hc73bad6j0` / `https://ideagpt-api-preview.onrender.com` | Singapore | Free (0.1 CPU, 512 MB RAM) | **`Live`** |
| **PostgreSQL** | Supabase | `IdeaGPT` | `nvsxsiyowdfwuzfmmbvb` / `aws-0-ap-south-1.pooler.supabase.com:5432` | `ap-south-1` (Mumbai) | Free (`nano` compute) | **`Healthy`** (10 tables present) |
| **Redis** | Upstash | `ideagpt-redis` | `immune-chicken-260918.upstash.io:6379` (TLS) | `ap-south-1` (Mumbai) | Free (500k cmds/mo, 10 GB BW, 250 MB) | **`Active`** |

Unrelated existing services/projects (`smartcare-production`, `smartcare-ai-backend`, `newslens-api`, `ideagpt`, `idea-gpt-api`) were **not modified or deleted**.

---

## 2. Live Backend & CORS Verification Results

Tested directly against `https://ideagpt-api-preview.onrender.com`:

| Check | Result |
|---|---|
| `GET /health/live` | **HTTP 200** `{"status":"live","service":"IdeaGPT API","version":"1.0.0","git_sha":"unknown"}` |
| `GET /health` | **HTTP 200** `{"status":"healthy","service":"IdeaGPT API"}` |
| `GET /health/ready` | **HTTP 200** `{"status":"ready","database":"connected"}` *(currently default container SQLite until `DATABASE_URL` is added in Render)* |
| `OPTIONS /api/v1/projects` (`Origin: https://idea-gpt-web.vercel.app`) | **HTTP 200** · `Access-Control-Allow-Origin: https://idea-gpt-web.vercel.app` · `Access-Control-Allow-Credentials: true` |
| `GET /api/v1/projects` (unauthenticated) | **HTTP 401** (auth enforced) |

---

## 3. Environment Variables Configured (No Secrets Exposed)

### Render (`ideagpt-api-preview`)
- `APP_ENV` = `staging`
- `CORS_ORIGINS` = `https://idea-gpt-web.vercel.app,http://localhost:3000,http://127.0.0.1:3000`
- `RATE_LIMIT_ENABLED` = `true`
- `DEFAULT_PROVIDER` = `mock`

### Vercel (`idea-gpt-web`)
| Key | Scope | Status |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `Preview` | **Added:** `https://ideagpt-api-preview.onrender.com/api/v1` |
| `NEXT_PUBLIC_API_URL` | `Production` | Existing, untouched |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | `Production` | Existing (`Preview` missing — user input needed) |
| `CLERK_SECRET_KEY` | `Production`, `Preview` | Existing, untouched |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | `Production`, `Preview` | Existing, untouched |
| `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | `Production`, `Preview` | Existing, untouched |
| `NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL` | `Production`, `Preview` | Existing, untouched |
| `NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL` | `Production`, `Preview` | Existing, untouched |

---

## 4. Local Code Changes (Unpushed — Ready for Review)

| File | Change |
|---|---|
| `apps/web/lib/api/base-url.ts` | Centralized `getApiBaseUrl()` / `isApiUrlConfigured()` / `getApiConfigErrorMessage()`. Localhost fallback allowed **only** when `NODE_ENV !== "production"`. |
| `apps/web/lib/api/client.ts` | Switched to `getApiBaseUrl()`; rejects requests with a clear error when `NEXT_PUBLIC_API_URL` is missing in deployed builds. |
| `apps/web/lib/api/index.ts` | Switched unauthenticated Axios client to `getApiBaseUrl()`. |
| `apps/web/hooks/useAITask.ts` | Switched SSE task stream fetch URL to `getApiBaseUrl()`. |
| `apps/web/lib/api/errors.ts` | Removed hardcoded `http://localhost:8000` from network error messages. |
| `apps/api/app/core/database.py` | Normalizes `?sslmode=require` → `connect_args["ssl"] = "require"` and sets `statement_cache_size = 0` for Supabase transaction pooler (port `6543`). |
| `apps/api/app/core/config.py` | Added optional `CORS_ORIGIN_REGEX` for safe Vercel Preview origin matching. |
| `apps/api/app/main.py` | Passed `allow_origin_regex` to `CORSMiddleware`. |

---

## 5. Local Quality Verification

| Check | Result |
|---|---|
| `pnpm --filter web typecheck` | **PASS** (`0` errors) |
| `pnpm --filter web lint` | **PASS** (`0` errors) |
| `pnpm --filter web test` | **PASS** (`12/12` files, `52/52` tests) |
| `pnpm --filter web build` | **PASS** (`26/26` static pages) |
| `python -m pip check` | **PASS** (`No broken requirements found.`) |
| `python -m mypy app` | **PASS** (`Success: no issues found in 158 source files`) |
| `python -m flake8 --select=E9,F63,F7,F82 app/core/database.py app/core/config.py app/main.py` | **PASS** (`0` critical issues) |
| `alembic heads` | **PASS** (single head `e3f4a5b6c7d8`) |
| `python -m pytest -q` | **PASS** (`322 passed, 4 skipped in 61.91s`) |

---

## 6. Final Secrets to Enter Directly in Dashboards (User Action Required)

Because secrets/passwords must never be printed or handled in chat, enter these directly in the provider dashboards:

1. **Render → `ideagpt-api-preview` → Environment:**
   - `DATABASE_URL`: Supabase Session Pooler URL (`postgresql+asyncpg://postgres.nvsxsiyowdfwuzfmmbvb:<YOUR_DB_PASSWORD>@aws-0-ap-south-1.pooler.supabase.com:5432/postgres?sslmode=require`)
   - `REDIS_URL`: Upstash TLS URL (`rediss://default:<YOUR_UPSTASH_PASSWORD>@immune-chicken-260918.upstash.io:6379`)
   - `CLERK_PUBLISHABLE_KEY`: Your Clerk `pk_test_...` publishable key (matching Vercel Preview)
   - `CREDENTIAL_ENCRYPTION_KEY`: Strong Fernet key for BYOK vault encryption
   - *(Optional, for live AI generation)*: `GROQ_API_KEY` / `OPENAI_API_KEY` / `GEMINI_API_KEY` + set `DEFAULT_PROVIDER` accordingly
   - *(Optional, for dynamic Preview URLs)*: add your Preview origin to `CORS_ORIGINS` (or set `CORS_ORIGIN_REGEX` after pushing the local code change)
2. **Vercel → `idea-gpt-web` → Settings → Environment Variables:**
   - Add `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` (`pk_test_...`) scoped to **`Preview` only**.
3. **Redeploy Preview:**
   - Trigger a **Preview** deployment on `idea-gpt-web` (do **not** trigger Production until Preview smoke tests pass).
   - Once Render restarts with `DATABASE_URL` connected, verify `alembic current` matches `e3f4a5b6c7d8` against Supabase.

---

## 7. Free-Tier Limitations

- **Render Free Web Service:** Spins down after inactivity (cold starts ~30–60s), 0.1 CPU, 512 MB RAM, ephemeral filesystem.
- **Supabase Free PostgreSQL:** Pauses after ~7 days of inactivity, 500 MB storage limit, `nano` compute.
- **Upstash Free Redis:** 500k commands/month, 10 GB bandwidth, 250 MB storage.
- **Background workers:** Render Free does not include a separate always-on Celery worker service; async tasks run in-process / via DB polling where configured.
