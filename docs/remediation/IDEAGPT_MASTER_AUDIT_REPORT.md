# IdeaGPT — Cloud Deployment & Live Preview Acceptance Report

**Updated:** 2026-12-24  
**Repository:** `Sarvadnya07/IdeaGPT`  
**Deployed Preview Branch:** `fix/ghcr-oci-label`  
**Deployed Commit SHA:** `430bb47979423658027dd5482f78f583b70f0b86` (`430bb47`, includes `1bca2b5`)  
**Production Branch (`main`) / Production Deployments:** **UNTOUCHED**  
**Secret Safety:** Zero secrets, passwords, tokens, API keys, or encryption keys exposed.

---

## Final Classifications

| Area | Status | Live Evidence |
|---|---|---|
| **GIT DEPLOYMENT** | **PASS** | Pushed `1bca2b5` and `430bb47` to `origin/fix/ghcr-oci-label` (`PUSH_EXIT=0`). Unrelated local edits preserved. `main` untouched. |
| **REDIS (UPSTASH)** | **PASS** | Fixed TLS normalization (`redis://` → `rediss://` for `*.upstash.io`), timeouts (`5s`), and retry in `430bb47`. Live `/health/ready` reports `"redis":"connected"`. Upstash `ideagpt-redis` usage rose `0` → `3` → **`6` commands** (`1 KB` BW; `EXISTS`, `CLIENT`, `HELLO`, `PING`). |
| **POSTGRESQL (SUPABASE)** | **PASS** | Supabase `IdeaGPT` (`nvsxsiyowdfwuzfmmbvb`, `ap-south-1`, Free) is `Healthy` with 10 tables intact. Live Render `/health/ready` reports **`"database":"connected","database_backend":"postgresql"`**. |
| **RENDER PREVIEW** | **PASS** | `ideagpt-api-preview` (`srv-dcm207o473hc73bad6j0`) is **`Live`** on `fix/ghcr-oci-label` (`430bb47`, deploy `dep-dcmi1m61egvs73ehn4kg`, `40.1s`). Preview CORS preflight returns **HTTP 200** with `Access-Control-Allow-Origin` and `Access-Control-Allow-Credentials: true`. Protected routes return **HTTP 401**. |
| **VERCEL PREVIEW** | **PARTIAL** | Preview deployed `430bb47` (`Ready` in `21s`) at `https://idea-gpt-e5e95z2ul-sarvadnya07s-projects.vercel.app/` with `NEXT_PUBLIC_API_URL=https://ideagpt-api-preview.onrender.com/api/v1` (`Preview` scope). Runtime `GET /` returns **HTTP 500** solely because `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` is missing for `Preview` (`@clerk/nextjs: Missing publishableKey`). |
| **CLERK (PREVIEW)** | **FAIL (Missing Preview key)** | Backend `CLERK_PUBLISHABLE_KEY` is configured and enforces HTTP **401**. Frontend `idea-gpt-web` has `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` on `Production` only — **missing on `Preview`**. |
| **FRONTEND API CONNECTIVITY** | **PARTIAL** | `base-url.ts` (`1bca2b5`) is deployed to Preview; zero hardcoded `localhost:8000` API fallbacks remain. Full browser API round-trip blocked until `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` is added to Preview and redeployed. |
| **AI GENERATION** | **BLOCKED** | `GROQ_API_KEY`, `OPENAI_API_KEY`, and `GEMINI_API_KEY` are not configured on Render (`DEFAULT_PROVIDER=mock`). |
| **FULL-STACK ACCEPTANCE** | **PARTIAL** | Backend stack (`Render → Supabase PostgreSQL + Upstash Redis + CORS + Auth 401`) is **100% PASS** live. Browser acceptance is blocked on **one** missing Vercel Preview env var (`NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`). |
| **PRODUCTION READINESS** | **NOT READY** | Awaiting Preview Clerk key + live browser E2E sign-in/CRUD test + LLM provider key (optional for non-AI CRUD). |

---

## 1. Live Verification Evidence (`2026-12-24`)

### Backend (`https://ideagpt-api-preview.onrender.com`, commit `430bb47`)
```json
GET /health/ready → HTTP 200
{"status":"ready","database":"connected","database_backend":"postgresql","redis":"connected"}

GET /health/live → HTTP 200
{"status":"live","service":"IdeaGPT API","version":"1.0.0","git_sha":"unknown"}

GET /api/v1/projects (unauthenticated) → HTTP 401

OPTIONS /api/v1/projects (Origin: https://idea-gpt-e5e95z2ul-sarvadnya07s-projects.vercel.app) → HTTP 200
Access-Control-Allow-Origin: https://idea-gpt-e5e95z2ul-sarvadnya07s-projects.vercel.app
Access-Control-Allow-Credentials: true
```
*(Note: `git_sha` returns `"unknown"` because `apps/api/Dockerfile` sets `ENV GIT_SHA=unknown`, which is truthy and shadows `RENDER_GIT_COMMIT` in `config.py`. Verified `430bb47` is live via new `database_backend` / `redis` response fields and Render deploy metadata.)*

### Upstash Redis (`ideagpt-redis`, `ap-south-1`, TLS)
- **Root cause fixed in `430bb47`:** `cache_service.py` used raw `os.getenv("REDIS_URL")` with `2s` timeout and no TLS scheme normalization for `*.upstash.io`, causing Upstash to immediately close plaintext connections on port `6379` (`Connection closed by server.`).
- **Live proof:** After deploying `430bb47`, `Redis cache connection failed` disappeared from Render logs, `/health/ready` reports `"redis":"connected"`, and Upstash Usage tab shows **`COMMANDS: 6`**, **`BANDWIDTH: 1 KB`** (`EXISTS`, `CLIENT`, `HELLO`, `PING`).

### Vercel Preview (`idea-gpt-web`)
- **URL:** `https://idea-gpt-e5e95z2ul-sarvadnya07s-projects.vercel.app/` (`dpl_FvSsSLsEm52gVR48SajwvspHXsTu`, `Ready` in `21s`, commit `430bb47`).
- **Runtime log error on `GET /`:**
  `Error: @clerk/nextjs: Missing publishableKey.` (`Object.throwMissingPublishableKeyError`)
- **Exact fix needed:** Add `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` (`pk_test_...`) scoped to **`Preview`** in Vercel `idea-gpt-web` → Settings → Environment Variables, then redeploy Preview.

---

## 2. Regression Test Baseline (All Passing)

- **Frontend:** `tsc --noEmit` (`0`), `eslint .` (`0`), `vitest run` (`12/12` files, `52/52` tests), `next build` (`0`, `26/26` static pages).
- **Backend:** `pip check` (`0`), `mypy` (`0`, 158 files), `flake8` critical checks (`0`), `REDIS_NORM_TESTS=PASS`, `FERNET_ROUNDTRIP=PASS key_len=44`, `alembic heads` (`e3f4a5b6c7d8`), `pytest -q` (`322 passed, 4 skipped`).

---

## 3. Single Remaining Action to Complete Full-Stack Browser Acceptance

1. In **Vercel → `idea-gpt-web` → Settings → Environment Variables**, add **`NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`** (`pk_test_...`, matching Render's `CLERK_PUBLISHABLE_KEY`) scoped to **`Preview` only**, then trigger a **Preview** redeploy (do **not** deploy Production).
2. *(Optional, for live AI generation)*: Add `GROQ_API_KEY` (and set `DEFAULT_PROVIDER=groq`) in **Render → `ideagpt-api-preview` → Environment**.
3. Once Preview redeploys, run the final browser acceptance check (homepage → Clerk sign-in → dashboard → create project → refresh → logout).
