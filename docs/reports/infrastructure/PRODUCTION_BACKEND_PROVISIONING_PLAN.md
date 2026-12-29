# IdeaGPT — Production Backend Provisioning Plan

**Date:** 2026-12-26  
**Repository:** `Sarvadnya07/IdeaGPT`  
**Mode:** Read-only planning task. **No services created, modified, pushed, committed, or deployed.**  
**Final Status:** **`BLOCKED_BY_INFRASTRUCTURE_LIMITATIONS`** *(free-tier caps already reached on Supabase 2/2 active projects, Upstash 1/1 free database, and Render 750 pooled free instance-hours/month; Production also requires dedicated credentials and user approval).*

---

## 1. Existing Verified Architecture vs Production Requirements

| Component | Preview (Verified) | Production (Current State) | Gap |
|---|---|---|---|
| **Frontend** | `idea-gpt-web` Preview (`fix/ghcr-oci-label` @ `0c31f92`) | `idea-gpt-web.vercel.app` (`main` @ `f816a6b`) | Missing `1bca2b5`–`6588523` and `Production` `NEXT_PUBLIC_API_URL` |
| **Backend** | `ideagpt-api-preview` (`srv-dcm207o473hc73bad6j0`, Render Free Docker, Singapore, `430bb47`) | **NONE** | Dedicated `ideagpt-api-prod` required |
| **PostgreSQL** | Supabase `IdeaGPT` (`nvsxsiyowdfwuzfmmbvb`, `ap-south-1`, Free) | **NONE** | Separate Production DB required (do not share Preview DB) |
| **Redis** | Upstash `ideagpt-redis` (`immune-chicken-260918.upstash.io:6379`, TLS, Free) | **NONE** | Separate Production Redis required (do not share Preview Redis) |

**Backend runtime requirements (from `apps/api/Dockerfile` & `apps/api/requirements.txt`):**
- Python `3.12-slim`, Docker build context `apps/api`, non-root user `appuser` (UID `1001`).
- Binds `0.0.0.0:${PORT}` running `uvicorn app.main:app` with `--forwarded-allow-ips`.
- Health check path: `/health/live` (liveness) and `/health/ready` (verifies PostgreSQL `SELECT 1` + Redis ping; fails closed with HTTP `503` on SQLite in `staging`/`production`).
- Single Alembic migration head: `e3f4a5b6c7d8` (`alembic upgrade head`).
- `APP_ENV=production` **fails closed at import time** if: PostgreSQL URL is missing/SQLite, Clerk issuer/key missing, `CREDENTIAL_ENCRYPTION_KEY` missing, `CORS_ORIGINS` contains `*`, or `FORWARDED_ALLOW_IPS` is `*`.

---

## 2. Hosting Options Comparison (Official Docs)

| Factor | Render Free (`$0/mo`) | **Render Starter (`$7/mo`) — Recommended** | Fly.io / Railway (Paid) |
|---|---|---|---|
| **FastAPI + Docker** | Supported | Supported (reuses existing `apps/api/Dockerfile`) | Supported |
| **Always-on / Cold Start** | Sleeps after **15 min** idle (~1 min cold start) | **Always-on (no sleep)** | Always-on |
| **Compute** | 512 MB RAM, ~0.1 vCPU | 512 MB RAM, 0.5 vCPU | Variable usage-based |
| **Workspace Hour Pool** | **750 hrs/mo shared** across all free services (risk: `newslens-api` + `ideagpt-api-preview` + prod will exceed 750 hrs and suspend) | **Not capped by free pool** | N/A |
| **HTTPS / Custom Domain** | Managed TLS included | Managed TLS included | Managed TLS included |
| **PostgreSQL / Redis** | External (Supabase / Upstash) | External (Supabase / Upstash) | Add-ons or external |
| **Background Tasks** | In-process only (no separate worker) | In-process (add separate worker later if needed) | Separate worker option |
| **Production Suitability** | **Unsuitable** (cold starts + 750h pool exhaustion) | **Recommended minimal tier** | Good alternative |

Official docs:
- Render Pricing & Free Tier Limits: https://render.com/pricing · https://render.com/docs/free
- Supabase Pricing & Limits: https://supabase.com/pricing
- Upstash Redis Pricing & Limits: https://upstash.com/docs/redis/overall/pricing

---

## 3. Database Isolation (PostgreSQL)

- **Requirement:** Provision a **dedicated Production Supabase project** (e.g., `ideagpt-prod`, region `ap-south-1`). **Do NOT share `nvsxsiyowdfwuzfmmbvb` with Production.**
- **Free-tier constraint observed:** Your org (`Sarvadnya07's Org`) is on the Free Plan (**max 2 active projects**) and already has **2 active projects** (`smartcare-production` and `IdeaGPT`). Creating a 3rd active Free project is blocked unless you pause one or upgrade to **Supabase Pro (`$25/mo`, includes 8 GB DB, no auto-pause, daily 7-day backups, `$10` compute credit)**.
- **Schema & Migrations:** Single Alembic head `e3f4a5b6c7d8` creates all 10 tables (`users`, `projects`, `ideas`, `evaluations`, `evaluation_history`, `roadmaps`, `ai_tasks`, `ai_artifacts`, `provider_credentials`, `alembic_version`). Run `alembic upgrade head` against the **new empty Production DB only**; never copy Preview user data.
- **Connection Pooling:** Use Supabase Session Pooler (`5432`) or Transaction Pooler (`6543`, supported by `statement_cache_size=0` in `database.py` from `1bca2b5`). Always use `sslmode=require` (normalized to `ssl="require"` for `asyncpg`).

---

## 4. Redis Isolation (Upstash)

- **Requirement:** Provision a **dedicated Production Redis database** (e.g., `ideagpt-redis-prod`, `ap-south-1`, TLS enabled). **Do NOT share Preview `ideagpt-redis`**, because rate-limit counters (`slowapi`) and evaluation cache keys would collide between Preview and Production.
- **Free-tier constraint observed:** Upstash Free allows **1 database per account** (already used by `ideagpt-redis`).
- **Recommended option:** Upstash **Pay-As-You-Go** (TLS `rediss://`, `$0.20 / 100K` commands, ~$0–$2/mo at low traffic).
- **Failure behavior:** `cache_service.py` and `core/redis.py` normalize `redis://` → `rediss://` for `*.upstash.io`, use `5.0s` timeouts, and expose live Redis health via `/health/ready`.

---

## 5. Production API Contract

- Target format: `https://<verified-production-host>/api/v1` (e.g., `https://ideagpt-api-prod.onrender.com/api/v1` or `https://api.<your-domain>/api/v1`).
- Verified compatible with `apps/web/lib/api/base-url.ts` (`getApiBaseUrl()` trims trailing slashes and accepts valid `https://` non-loopback hosts in production builds).
- Verified compatible with `apps/web/next.config.mjs` (`0c31f92` extracts `new URL(apiUrl).origin` for CSP `connect-src`).
- **Do NOT set Production `NEXT_PUBLIC_API_URL` until the dedicated Production backend is live and verified.**

---

## 6. Realistic Monthly Cost Estimate (INR)

*(Approximate conversion: 1 USD ≈ ₹84–₹86; verify current billing rates at checkout.)*

| Item | Bare-Minimum Free/Dev (Not Reliable for Prod) | **Recommended Production Starter** | Notes |
|---|---|---|---|
| **Backend Hosting (Render)** | ₹0 (exhausts 750h pool & sleeps) | **~₹590–₹600/mo** (`$7` Starter) | Always-on Docker service |
| **PostgreSQL (Supabase)** | ₹0 *(blocked at 2/2 active projects)* | **~₹2,100–₹2,150/mo** (`$25` Pro) | No auto-pause + 7-day daily backups |
| **Redis (Upstash)** | ₹0 *(blocked at 1/1 free DB)* | **~₹0–₹170/mo** (`$0–$2` PAYG) | Low traffic fits near ₹0 |
| **Frontend (Vercel Hobby)** | ₹0 | **₹0** *(non-commercial)* | Pro is ~$20/mo (~₹1,700) if commercial |
| **AI Provider APIs** | ₹0 (Groq free tier / BYOK) | **₹0–₹850/mo** (usage-based) | Depends on evaluation volume |
| **Custom Domain (Optional)** | ₹0 (`*.vercel.app` / `*.onrender.com`) | **~₹80–₹100/mo** (annual amortized) | Optional |
| **Total Estimate** | *Not viable without pausing existing apps* | **~₹2,700–₹3,800/mo** | Plus optional custom domain |

---

## 7. Unresolved Decisions Requiring Owner Approval

1. **Supabase:** Upgrade to Pro (`$25/mo`) for isolated, backed-up `ideagpt-prod`, **or** pause an unused existing Free project (if keeping zero spend temporarily, accepting no backups & 7-day pause risk).
2. **Render:** Upgrade `ideagpt-api-prod` to Starter (`$7/mo`) for always-on reliability (recommended), noting Free tier pools 750 hrs/mo across all workspace services.
3. **Upstash:** Enable Pay-As-You-Go for a dedicated `ideagpt-redis-prod` database (or use a separate provider account — not recommended for ops hygiene).
4. **Clerk Production Instance:** Confirm live Clerk production keys (`pk_live_...` / `sk_live_...`) and allowed origins (`https://idea-gpt-web.vercel.app`).
5. **Duplicate `ideagpt` Vercel project:** Approve retiring/disconnecting before merging to `main`.
6. **AI Provider:** Choose Production LLM provider key (e.g., Groq, OpenAI, Gemini) and budget cap.

---

## 8. Git Preservation Confirmation

- Branch `fix/ghcr-oci-label` (`HEAD` = `6588523`), `stash@{0}`, and all working-tree changes were **completely untouched**.
- Zero services created, zero purchases, zero deployments, zero pushes or commits.
