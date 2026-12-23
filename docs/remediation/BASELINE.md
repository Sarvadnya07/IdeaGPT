# IdeaGPT Forensic Baseline (Phase 0)

**Date:** 2026-12-23
**Repository:** `https://github.com/Sarvadnya07/IdeaGPT`
**Working Directory:** `c:\Users\ASUS\Desktop\01_STUDY_AND_DEVELOPMENT\STUDY\DEVELOPMENT\PROJECTS\IdeaGPT`

## 1. Git & Release State

| Field | Value |
|---|---|
| Current Branch | `fix/prod-readiness-hardening` (tracks `origin/fix/prod-readiness-hardening`) |
| HEAD SHA | `ed6a175edc303385835be5269ebc7b9ec3560361` |
| Latest Commit | `fix(ci): remove duplicate migration, fix CodeQL alerts, upgrade certifi to 2026.11.20` |
| Tags | `v1.0.0`, `freebuff-snapshot/038ee8ab-f26b-4f28-8940-1bd0f022c82a`, `freebuff-snapshot/ad86a8f9-b97b-4006-adb0-84c21324421e` |
| Open PRs | #68 (python deps), #67/#66 (python 3.13-slim), #65/#57/#53 (GH Actions), #62 (`fix/prod-readiness-hardening`), #49 (`fix/ci-migration-lockfile`) |
| Working Tree | **Dirty** — 21 modified files + 1 staged deletion (`.freebuff/project-id`) + untracked `.github/ISSUE_TEMPLATE/`, `.github/workflows/e2e.yml`, `LICENSE` |

### Preserved Uncommitted Work
Prior in-progress changes in the working tree (all preserved, none overwritten):
- `GIT_SHA` / `VERSION` build metadata in `apps/api/app/core/config.py`, `logging.py`, `metrics.py`, `main.py`, `apps/api/Dockerfile`, `infrastructure/docker/Dockerfile.api`.
- `.github/workflows/ci.yml`: added Flake8, Mypy (`continue-on-error: true`), Turborepo cache, `backend-artifact` GHCR job.
- `api/pyproject.toml` and `package.json` (`packageManager: pnpm@12.23.0`) + `pnpm-lock.yaml`.
- `infrastructure/docker/Dockerfile.api` and `infrastructure/docker/Dockerfile.web` parity updates.
- Docs updates (`CHANGELOG.md`, `CONTRIBUTING.md`, `docs/OPERATIONS.md`, `docs/SECURITY.md`).

### CI Status at Baseline
- `fix/prod-readiness-hardening` (PR #62, latest run): `ci.yml`, `codeql.yml`, `dependency-review.yml`, and Code Scanning all **succeeded**.
- `main`: latest Dependabot update runs are **failing** (dynamic Dependabot runs); last push CI on `main` (`PR #38`) **failed**.

## 2. Local Toolchain

| Tool | Version / Status |
|---|---|
| Node.js | `v26.2.0` |
| pnpm | `12.23.0` |
| Python | `3.12.10` |
| Docker | `29.8.0` |
| GitHub CLI (`gh`) | `2.101.0` |
| `.env` / `apps/web/.env.local` / `apps/api/.env` | Present locally (not read or printed) |

## 3. Baseline Verification Results

| Check | Command | Exit Code | Result |
|---|---|---|---|
| Frontend Typecheck | `pnpm --filter web typecheck` | `0` | **PASS** (0 errors) |
| Frontend Unit Tests | `pnpm --filter web test` | `0` | **PASS** (12 files, 52 passed) |
| Frontend Lint | `pnpm --filter web lint` | `1` | **FAIL** — `ERR_MODULE_NOT_FOUND: Cannot find package 'typescript-eslint'` in `apps/web/eslint.config.mjs` |
| Backend Lint (fatal) | `pnpm --filter api lint` | `0` | **PASS** (0 errors on `E9,F63,F7,F82`) |
| Backend Typecheck | `pnpm --filter api typecheck` | `1` | **FAIL** — 6 mypy errors in 2 files (`ai_task_service.py` x4, `evaluation_routes.py` x2) |
| Backend Unit Tests | `pnpm --filter api test` | `0` | **PASS** (322 passed, 4 skipped in 85.64s) |
| Alembic Heads | `node apps/api/run-python.js -m alembic heads` | `0` | **PASS** — single linear head `e3f4a5b6c7d8` |
| npm Security Audit | `pnpm audit --audit-level=high --json` | `1` | **FAIL** — **5 critical, 37 high, 36 moderate, 12 low** |
| Python Security Audit | `node apps/api/run-python.js -m pip_audit` | — | **UNAVAILABLE** — `pip_audit` not installed in `apps/api/venv` |

## 4. Confirmed Baseline Defects (Ranked)

### P0 — Critical Security & Correctness
1. **Critical npm CVEs (Runtime):** `next` is installed at `16.3.5` (root `package.json` pins `next: 16.3.4`), vulnerable to 3 critical CVEs (`>=16.0.0 <=16.4.0`, patched `>=16.4.1`) including RCE in `next/og ImageResponse`, Image Optimization SVG RCE, and `use cache` typed-array RCE, plus high-severity SSRF and Server Action DoS.
2. **High runtime npm CVEs:** `axios` (`<1.21.0`), `zod` (`<4.6.6`), `dompurify` (`<3.5.0`), `sharp` (`<0.35.5`).
3. **Implicit Optional `current_user = None` in `evaluation_routes.py` (lines 293, 312):** Both `/evaluations/{idea_id}/compare` and `/ideas/{idea_id}/evaluations/compare` declare `current_user: Annotated[User, Depends(get_current_user)] = None` (fails mypy and is a misleading/unsafe auth signature pattern).
4. **Potential `None` dereference in `ai_task_service.py` (lines 250, 258, 266, 274):** `_fail_task` expects `AiTask`, but `res.scalars().first()` can return `None`.

### P1 — Quality, CI, Architecture & Tooling
5. **Broken Frontend ESLint:** `apps/web/eslint.config.mjs` imports `typescript-eslint`, which is missing from `apps/web/package.json`. CI does not currently run `pnpm --filter web lint`.
6. **Non-blocking CI Quality & Security Gates:** `.github/workflows/ci.yml` sets `continue-on-error: true` on `mypy`, `pip-audit`, and `pnpm audit`.
7. **Python Manifest Fragmentation:** Duplicate manifests exist in `api/` (`pyproject.toml`, `requirements.txt`, `index.py`), `apps/api/` (`pyproject.toml`, `requirements.txt`, `requirements-dev.txt`), and `apps/api/requirements/` (empty `base.txt` and `prod.txt`, plus `dev.txt`). `apps/api/requirements.txt` ranges `pydantic`/`pydantic-settings` while `pyproject.toml` pins them.
8. **Duplicate Vercel Config:** Both root `vercel.json` and `apps/web/vercel.json` exist with diverging `buildCommand` and ignore commands.
9. **Critical Dev Tooling CVEs:** `vite` (`<8.1.7`), `cross-spawn` (`<7.1.1`).

## 5. Repository Architecture Map

- **Monorepo:** Turborepo + pnpm (`apps/*`, `packages/*`)
  - `apps/web` — Next.js 16, React 19, TypeScript, Tailwind CSS v4, TanStack Query, Zustand, Clerk, Zod, React Hook Form, Vitest, Playwright
  - `apps/api` — FastAPI, Pydantic v2, SQLAlchemy 2, Alembic, PostgreSQL/asyncpg (SQLite/aiosqlite dev/test), Redis, structlog, Prometheus, Celery worker modules
  - `packages/ui` — Shared UI components (`@ideagpt/ui`)
  - `packages/typescript-config` — Shared TS configs (`@ideagpt/typescript-config`)
- **Legacy/Shim Directories:**
  - `api/` — Root Vercel Python serverless shim duplicating manifests
  - `infrastructure/` — `docker/Dockerfile.api`, `docker/Dockerfile.web`, `nginx/nginx.conf`
- **Core Backend Subsystems:** `core`, `db`, `models`, `schemas`, `services`, `evaluation`, `ai/gateway`, `ai/orchestrator`, `ai/providers` (legacy, fitness-fenced), `workers`, `api/routes`.
- **Core Frontend Routes:** `/`, `/sign-in`, `/sign-up`, `/dashboard`, `/projects/new`, `/projects/[slug]/{idea,analysis,processing,history,reports,roadmap,settings}`, `/ai-analysis`, `/analytics`, `/architecture`, `/compare`, `/github-lab`, `/investor`, `/mentor`, `/pitch-deck`, `/prd-generator`, `/recruiter`, `/reports`, `/roadmap`, `/settings`, `/strategy-lab`, `/tech-stack`.
