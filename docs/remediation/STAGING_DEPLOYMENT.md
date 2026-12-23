# Staging Deployment Verification Report (Phase 2)

**Date:** 2026-12-23
**Commit SHA:** `ed6a175edc303385835be5269ebc7b9ec3560361` (+ preserved uncommitted work)

## 1. Local Production Container Verification (**PASS**)
Built and executed `apps/api/Dockerfile` (`ideagpt-api:cert-local`, **409MB**) against isolated PostgreSQL 15-alpine (`ideagpt-cert-pg`):
- **Non-root user:** `uid=1001(appuser) gid=1001(appuser) groups=1001(appuser)`
- **`GET /health/live`:** `{"status":"live","service":"IdeaGPT API","version":"1.0.0","git_sha":"ed6a175edc303385835be5269ebc7b9ec3560361"}`
- **`GET /health/ready`:** `{"status":"ready","database":"connected"}`
- **`GET /api/v1/projects/` (no token):** HTTP `401`
- **Cleanup:** Temporary containers removed cleanly (`ideagpt-cert-api`, `ideagpt-cert-pg`).

## 2. Live Remote Staging Deployment (**BLOCKED**)
- No hosting credentials (Vercel / Railway / GHCR push) or authorization to deploy remotely were available in this session.
- **No fabricated URLs or fake deployment claims.**

## 3. Manual Staging Deployment Handoff
1. **Frontend (Vercel):**
   - Set Root Directory to `apps/web` (so `apps/web/vercel.json` is active; retire root `vercel.json` after confirming).
   - Set env vars: `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `NEXT_PUBLIC_API_URL`, `INTERNAL_API_URL`.
2. **Backend (Railway / Container Host):**
   - Build `apps/api/Dockerfile` with `--build-arg GIT_SHA=<sha>`.
   - Set env vars: `APP_ENV=production`, `DATABASE_URL`, `REDIS_URL`, `CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `CLERK_JWT_ISSUER`, `CLERK_AUTHORIZED_PARTY`, `CREDENTIAL_ENCRYPTION_KEY`, `CORS_ORIGINS`, `FORWARDED_ALLOW_IPS`, `METRICS_SCRAPE_TOKEN`, `GROQ_API_KEY`.
   - Run `alembic upgrade head` and verify `GET /health/live` & `GET /health/ready`.
