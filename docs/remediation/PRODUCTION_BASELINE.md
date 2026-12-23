# Production Baseline & Architecture Analysis (Phase 0)

**Date:** 2026-12-23
**Branch:** `fix/prod-readiness-hardening`
**HEAD:** `ed6a175edc303385835be5269ebc7b9ec3560361`
**Working Tree:** Preserved uncommitted work (prior hardening + Phase 1/2 remediation & security closure).

## 1. Confirmed Target Architecture
- **Frontend:** Next.js `16.5.3` (`apps/web`) deployed to **Vercel**.
- **Backend:** FastAPI `0.141.1` (`apps/api`) deployed as a persistent Docker container (**Railway** configured in `apps/api/railway.toml`).
- **Database:** Managed **PostgreSQL 15+** (`asyncpg` driver, Alembic single head `e3f4a5b6c7d8`).
- **Cache / Rate Limiting / Future Queue:** **Redis 7+** (`REDIS_URL` optional in single-container dev; recommended in multi-replica production).
- **Auth:** **Clerk** RS256 JWT verification via `PyJWKClient` JWKS cache.
- **AI Gateway:** Multi-provider registry (`groq`, `gemini`, `openai`, `ollama`, `tavily`, `mock` isolated out of prod); Groq verified live.
- **Background Tasks:** DB-backed `AiTask` & `Evaluation` FSM executed via FastAPI `BackgroundTasks` (optional Celery shim present in `app/workers/celery_app.py`, `celery` not installed).

## 2. Duplicate Configuration Findings (Vercel)
| File | `buildCommand` | `outputDirectory` | Ignore Key | Assessment |
|---|---|---|---|---|
| `vercel.json` (root) | `pnpm --filter web build` | `.next` | `commandForIgnoringBuildStep` | **Defect:** if Root Directory is repo root, Next.js writes to `apps/web/.next` (not `.next`), and `commandForIgnoringBuildStep` is not a standard `vercel.json` key. |
| `apps/web/vercel.json` | `pnpm build` | `.next` | `ignoreCommand` | **Preferred** when Vercel Root Directory is set to `apps/web` (with monorepo `installCommand`). |

Neither file was deleted pending confirmation of the live Vercel dashboard Root Directory setting.

## 3. Revalidated Baseline Health
- **npm audit (`--audit-level=high`):** Exit `0` (0 critical, 0 high, 7 moderate, 2 low).
- **pip-audit:** Exit `0` (`No known vulnerabilities found`).
- **Frontend:** `eslint` (`0`), `tsc` (`0`), `vitest` (`52/52`), `next build` (`0`).
- **Backend:** `flake8` (`0`), `mypy` (`0/158`), `pytest` (`322 passed, 4 skipped`), Groq live E2E (`7 passed`).
