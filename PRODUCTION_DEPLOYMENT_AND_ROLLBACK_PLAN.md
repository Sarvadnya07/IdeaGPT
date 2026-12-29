# IdeaGPT — Production Deployment and Rollback Plan

**Date:** 2026-12-26  
**Scope:** Controlled promotion of `1bca2b5` → `430bb47` → `0c31f92` → `6588523` once a dedicated Production backend exists and owner approval is granted.

---

## 1. Pre-Deployment Gates (Must All Be Green)

1. Dedicated **Production PostgreSQL** (Supabase) provisioned and empty (separate from `nvsxsiyowdfwuzfmmbvb`).
2. Dedicated **Production Redis** (Upstash TLS `rediss://`) provisioned (separate from `ideagpt-redis`).
3. **Production Clerk** application configured with `https://idea-gpt-web.vercel.app` allowed origin.
4. Unique **Production `CREDENTIAL_ENCRYPTION_KEY`** generated and stored securely (never committed or shared).
5. **Duplicate `ideagpt` Vercel project** decision finalized (pause/disconnect recommended so pushes only build `idea-gpt-web`).
6. Commit **`6588523`** pushed to `origin/fix/ghcr-oci-label` and verified on Preview first.

---

## 2. Production Backend Provisioning & Startup (Render)

1. Create new Render Web Service:
   - **Name:** `ideagpt-api-prod`
   - **Repository:** `Sarvadnya07/IdeaGPT`
   - **Branch:** `main` (after PR merge of `1bca2b5`–`6588523`)
   - **Root Directory:** `apps/api`
   - **Runtime:** `Docker` (`apps/api/Dockerfile`)
   - **Region:** `Singapore (Southeast Asia)` (closest to Supabase `ap-south-1` & Upstash `ap-south-1`)
   - **Instance Type:** `Starter` (`$7/mo`, always-on)
   - **Health Check Path:** `/health/live`
2. Configure all required variables from `PRODUCTION_ENVIRONMENT_VARIABLE_MATRIX.md` with `APP_ENV=production` and `CORS_ORIGINS=https://idea-gpt-web.vercel.app`.
3. **Build & Start commands:** Inherited from `apps/api/Dockerfile`:
   - `CMD ["sh", "-c", "exec uvicorn app.main:app --host 0.0.0.0 --port ${PORT} --forwarded-allow-ips \"${FORWARDED_ALLOW_IPS:-127.0.0.1,::1}\""]`

---

## 3. Database Migration Execution

Run strictly against the **new Production PostgreSQL** URL (never Preview):

```bash
# Confirm single migration head locally first (expected: e3f4a5b6c7d8)
cd apps/api && alembic heads

# Apply migrations to Production DB (DATABASE_URL supplied via secret shell/CI env)
alembic upgrade head

# Verify resulting revision
alembic current
```

Verify all 10 tables exist: `alembic_version`, `users`, `projects`, `ideas`, `evaluations`, `evaluation_history`, `roadmaps`, `ai_tasks`, `ai_artifacts`, `provider_credentials`.

---

## 4. Verification Checklist (Execute in Order)

1. **Liveness:** `GET https://<prod-host>/health/live` → HTTP `200` (`"status": "live"`).
2. **Readiness:** `GET https://<prod-host>/health/ready` → HTTP `200`:
   `{"status":"ready","database":"connected","database_backend":"postgresql","redis":"connected"}`.
   *(HTTP `503` or `"sqlite"` = STOP immediately.)*
3. **Auth Enforcement:** `GET https://<prod-host>/api/v1/projects/` (no token) → HTTP `401`.
4. **CORS Preflight:** `OPTIONS https://<prod-host>/api/v1/projects` with `Origin: https://idea-gpt-web.vercel.app` → HTTP `200`, `Access-Control-Allow-Origin: https://idea-gpt-web.vercel.app`, `Access-Control-Allow-Credentials: true`.
5. **Frontend Env:** On Vercel `idea-gpt-web`, set `NEXT_PUBLIC_API_URL=https://<prod-host>/api/v1` scoped to **`Production`** and verify `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` (`pk_live_...`) matches Render.
6. **Merge & Deploy:** Merge PR (`1bca2b5` → `430bb47` → `0c31f92` → `6588523`) into `main`. Confirm Vercel `idea-gpt-web` builds Production cleanly.
7. **Live Browser Smoke Test (`https://idea-gpt-web.vercel.app`):**
   - Homepage loads HTTP `200`, zero `localhost:8000` requests, zero CSP errors on API origin.
   - Sign in with authorized account → redirects to `/dashboard`.
   - Create disposable test project → confirm `POST https://<prod-host>/api/v1/projects/` returns `200`/`201`.
   - Refresh `/dashboard` → project persists; confirm row in Production Supabase.
   - Delete disposable project → confirm `DELETE` succeeds.
   - Sign out → `/dashboard` redirects to `/sign-in`.
   - Run one real AI evaluation if provider credentials are enabled.

---

## 5. Rollback Procedure

- **Frontend (Vercel):** Open `idea-gpt-web` → **Deployments** → select previous known-good `Ready` Production deployment → **Promote to Production** (instant rollback).
- **Backend (Render):** Open `ideagpt-api-prod` → **Deploys** → select previous healthy deploy → **Rollback to this deploy**.
- **Database (Supabase):** Never run destructive `alembic downgrade` automatically on live user data. On Supabase Pro, restore from daily automated backup or Point-in-Time Recovery (PITR add-on) if schema/data corruption occurs.
- **Credential Rotation Warning:** Do **not** rotate `CREDENTIAL_ENCRYPTION_KEY` without a re-encryption migration; doing so makes existing encrypted `provider_credentials` rows unreadable.

---

## 6. Monitoring & Operational Limitations

- Monitor `/health/ready` externally (must return `200` with `database_backend: "postgresql"` and `redis: "connected"`).
- Scrape `/metrics` using `METRICS_SCRAPE_TOKEN` Bearer auth.
- Note existing limitation: `apps/api/Dockerfile` sets `ENV GIT_SHA=unknown`, which shadows `RENDER_GIT_COMMIT` in `/health/live` (easy follow-up cleanup).
- Note existing limitation: No separate always-on Celery worker service is included in this baseline; long-running background tasks rely on FastAPI async/DB polling.
