# ENVIRONMENT SEPARATION AUDIT — Preview vs Production

Date: 2026-12-25
Cloud dashboards were not accessible from this environment. All cloud-side entries below are marked UNVERIFIED. No cloud setting was changed.

## 1. Environment matrix

| Component | Local | Preview | Production | Verified? |
|---|---|---|---|---|
| Next.js web | `apps/web/.env.local`: `NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1`; Clerk publishable key `pk_test_...` prefix; `CLERK_SECRET_KEY` present (non-empty) | Vercel Preview — UNVERIFIED | Vercel Production — UNVERIFIED | Local: YES (file/key presence). Preview/Prod: NO |
| FastAPI API | `apps/api/.env` present; startup reads it via `pydantic-settings` (`apps/api/app/core/config.py`) | Render — reported Preview API URL `https://ideagpt-api-preview.onrender.com/api/v1` (from task brief, not found in repo) — UNVERIFIED | Render Production — UNVERIFIED | Local config file: present. Preview URL: NOT FROM REPO. Prod: NO |
| PostgreSQL | Local `.env` / `apps/api/.env` contain `DATABASE_URL` key; default config is SQLite in development | Supabase — UNVERIFIED | Supabase — UNVERIFIED | NO (live DB not inspected) |
| Redis | Local env files contain `REDIS_URL` key; code tolerates unconfigured Redis | Upstash — UNVERIFIED | Upstash — UNVERIFIED | NO |
| Clerk | Test instance (`pk_test_` prefix) | Clerk Preview instance and redirect URLs — UNVERIFIED | Clerk Production instance and redirect URLs — UNVERIFIED | NO (only local key prefix known) |
| AI providers | `apps/api/.env` has provider key names (`GROQ_API_KEY`, `OPENAI_API_KEY`, `GEMINI_API_KEY`, `ANTHROPIC_API_KEY`); values not inspected | UNVERIFIED | UNVERIFIED | Local key names only |

## 2. Frontend / Vercel configuration in the repo

- `apps/web/vercel.json`: `buildCommand: "pnpm build"`, `outputDirectory: ".next"`, `installCommand: "pnpm install --frozen-lockfile"`, `ignoreCommand` uses `turbo query affected --packages web`.
- `vercel.json` (root): `buildCommand: "pnpm --filter web build"`, `outputDirectory: "apps/web/.next"`, `ignoreCommand` uses `git diff` across `apps/web packages api`.
- Two config files with different paths/commands exist. Which one applies depends on the Vercel project root directory; this is UNVERIFIED.
- No environment variable values are stored in either Vercel config file.
- `apps/web/next.config.mjs` computes CSP `connect-src` from `NEXT_PUBLIC_API_URL` at config evaluation time and adds dev origins only when `NODE_ENV !== "production"`.
- `NEXT_PUBLIC_API_URL` is inlined at build time by Next.js (observed: local production build with `.env.local` embedded `http://localhost:8000/api/v1` in `apps/web/.next/static/chunks/36z5du5l1tn-c.js`). In Vercel, the Production/Preview value must be set per scope before the build.

## 3. Reported localhost symptom — environment interpretation

- `apps/web/.env.local` has `NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1` (ignored; never tracked). This explains local production builds and local development using localhost.
- Vercel builds come from the Git repository. Because `.env.local` is ignored and untracked, it is not in the Git deployment context and cannot enter a Vercel build artifact by itself.
- A deployed browser receiving `Cannot connect to API server at http://localhost:8000...` means the bundle used for that deployment contained a localhost API base URL. The most likely causes are: (a) the Vercel Production/Preview `NEXT_PUBLIC_API_URL` variable is set to the localhost value, or (b) the observed build was a local production build using `.env.local`, or (c) the deployment artifact was built outside Vercel with `.env.local` present. Vercel environment values are not accessible here, so the actual source is UNVERIFIED.
- The code does not reject a configured localhost URL in a production build: `getApiBaseUrl()` returns any configured value (`apps/web/lib/api/base-url.ts:16-20`) regardless of `NODE_ENV`.

## 4. Backend / Render configuration

- Backend started with `node run-python.js -m pytest tests -q` and mypy only; no live Render access.
- Health endpoints in code: `/health`, `/health/live`, `/health/ready`, `/api/health*` (`apps/api/app/main.py`). `/health/ready` checks DB and Redis status and fails closed if `APP_ENV` is `production`/`staging` with SQLite.
- Startup `validate_production_config()` (`apps/api/app/core/config.py:191`) in `production`/`staging` requires: valid `APP_ENV`, Clerk issuer (publishable key or explicit issuer), no `CLERK_JWT_TEST_SECRET`, no `*` in `CORS_ORIGINS`, non-SQLite DB, `CREDENTIAL_ENCRYPTION_KEY`, and `FORWARDED_ALLOW_IPS` not `*`.
- `CORS_ORIGINS` default is localhost-only (`config.py:128`). Production must set frontend origins; that cloud value is UNVERIFIED. CORS does not enforce non-localhost values in `validate_production_config`.
- `apps/api/Dockerfile` uses `uvicorn app.main:app` with `FORWARDED_ALLOW_IPS` default `127.0.0.1,::1`; start command/worker settings on Render are UNVERIFIED.
- Background tasks: `POST /ai/tasks` schedules in-process `BackgroundTasks` (`apps/api/app/api/routes/ai/tasks.py:50-95`). Background worker files exist (`app/workers/celery_app.py`, `evaluation_worker.py`); Render worker service configuration is UNVERIFIED.

## 5. Database and Redis separation (code evidence)

- Supabase transaction pooler handling: `apps/api/app/core/database.py:41` disables prepared-statement cache for port 6543 / `pooler.supabase.com:6543`.
- SSL normalization from `?sslmode=` to asyncpg `ssl="require"` (`database.py`, around lines 29-44).
- `REDIS_URL` optional (`config.py:57`); Upstash `redis://` URLs are normalized to `rediss://` (`app/core/redis.py:31-34`); connection failures return `None` (memory fallback).
- Rate limiting storage uses `RATE_LIMIT_STORAGE_URL or REDIS_URL`, else in-process memory (`app/core/rate_limit.py:46-51`).
- Local, Preview, and Production use of shared vs separate Supabase projects and Upstash databases is UNVERIFIED. No shared-resource conclusion can be made from the repo alone.

## 6. Clerk configuration (code evidence)

- Local publishable key has `pk_test_` prefix.
- Frontend middleware in `apps/web/proxy.ts` calls `clerkMiddleware` and `auth.protect()` for all non-public routes in production.
- Backend `CLERK_PUBLISHABLE_KEY` derives the issuer/JWKS URL; `CLERK_JWT_ISSUER`, `CLERK_AUTHORIZED_PARTY`, `CLERK_JWT_TEST_SECRET` are optional config (`apps/api/app/core/config.py`). Test mode is gated by `APP_ENV == "test"`.
- Production Clerk instance, allowed redirect URLs, callback URLs, webhooks, and whether Preview/Production share one Clerk instance are UNVERIFIED.

## 7. Explicit separation risks / blockers

1. **Production/Preview cloud env unverified** — cannot confirm `NEXT_PUBLIC_API_URL`, `CORS_ORIGINS`, `DATABASE_URL`, `REDIS_URL`, Clerk environment, or provider keys.
2. **Localhost URL can be embedded with no code guard** if the value is set to localhost in a production build.
3. **CORS default is localhost**; missing production `CORS_ORIGINS` produces browser CORS failures.
4. **Two Vercel config files** with different commands/paths; project root setting unverified.
5. **Shared-resource risk** between Preview and Production (DB/Redis/Clerk) cannot be ruled out without cloud access.
6. `.env.example` templates intentionally show localhost API URL and placeholder keys; they must not be copied as production values.

No cloud settings were changed.
