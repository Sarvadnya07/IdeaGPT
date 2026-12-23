# Deployment & Infrastructure Readiness (Phase 11)

## 1. Deployment Topology
- **Frontend (`apps/web`):** Vercel (`Next.js 16.5.3`).
- **Backend (`apps/api`):** Containerized FastAPI (`apps/api/Dockerfile` and `infrastructure/docker/Dockerfile.api`, both updated with `GIT_SHA` build arg, non-root `appuser`, curl healthcheck on `/health/live`, `${PORT}` binding).
- **Database:** Managed PostgreSQL 15+ (`DATABASE_URL` with `asyncpg`).
- **Cache/Broker:** Managed Redis 7+ (`REDIS_URL`).

## 2. Configuration Drift Noted
- Both root `vercel.json` and `apps/web/vercel.json` exist with slightly different build/ignore commands:
  - Root `vercel.json`: `buildCommand: "pnpm --filter web build"`, `commandForIgnoringBuildStep` via `git diff`.
  - `apps/web/vercel.json`: `buildCommand: "pnpm build"`, `ignoreCommand` via `turbo query affected`.
- **Recommendation:** Confirm the Vercel project Root Directory setting in the Vercel dashboard and retire the unused duplicate file (not deleted here without dashboard access).

## 3. Pre-Deploy Checklist (Requires Hosting Credentials)
1. Configure production env vars: `APP_ENV=production`, `DATABASE_URL`, `REDIS_URL`, `CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `CLERK_JWT_ISSUER`, `CLERK_AUTHORIZED_PARTY`, `CREDENTIAL_ENCRYPTION_KEY`, `CORS_ORIGINS`, `FORWARDED_ALLOW_IPS`, `METRICS_SCRAPE_TOKEN`, and AI provider keys.
2. Run database migrations: `alembic upgrade head`.
3. Verify `/health/live`, `/health/ready`, and authenticated `/api/v1/*` smoke tests.
4. **Honesty Note:** No live deployment to Vercel or Railway/container host was executed in this session (no hosting credentials/authorization).
