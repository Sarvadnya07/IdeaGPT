# Test & Verification Results (Phase 14)

**Date:** 2026-12-23
**Branch:** `fix/prod-readiness-hardening` (base HEAD `ed6a175edc303385835be5269ebc7b9ec3560361` + preserved uncommitted changes + remediation changes)

## Verification Matrix

| Category | Command | Exit | Result |
|---|---|---:|---|
| Frontend ESLint | `pnpm --filter web lint` | `0` | **PASS** (0 errors, 0 warnings) |
| Frontend Typecheck | `pnpm --filter web typecheck` (`tsc --noEmit`) | `0` | **PASS** (0 errors) |
| Frontend Unit Tests | `pnpm --filter web test` (`vitest run`) | `0` | **PASS** — 12 files, **52 passed** (5.73s) |
| Frontend Prod Build | `pnpm --filter web build` (`next build` 16.5.3 Turbopack) | `0` | **PASS** — 21/21 static pages, all 30 routes compiled |
| Backend Lint (fatal) | `node apps/api/run-python.js -m flake8 app tests --count --select=E9,F63,F7,F82 --show-source --statistics` | `0` | **PASS** (0 errors) |
| Backend Typecheck | `node apps/api/run-python.js -m mypy app` | `0` | **PASS** — **0 errors across 158 source files** (down from 6 errors) |
| Backend Full Pytest | `node apps/api/run-python.js -m pytest tests -q` | `0` | **PASS** — **322 passed, 4 skipped** (65.33s) |
| Alembic Migration Head | `node apps/api/run-python.js -m alembic heads` | `0` | **PASS** — single linear head `e3f4a5b6c7d8` |
| npm Security Audit | `pnpm audit --audit-level=high --json` | `1` | **IMPROVED** — 2 critical (dev-only: `vite`, `cross-spawn`), 27 high, 24 moderate, 11 low (down from 5 critical, 37 high, 36 moderate, 12 low) |
| Python Security Audit | `node apps/api/run-python.js -m pip_audit` | — | **BLOCKED (local)** — `pip_audit` not installed in local `apps/api/venv` (runs in CI) |
| Playwright E2E (live) | `pnpm test:e2e` | — | **BLOCKED (local)** — requires live Clerk staging credentials and running backend |
| Live Deployment Smoke | — | — | **BLOCKED (local)** — no hosting credentials or deployment authorization |
| Live DB Backup/Restore | — | — | **BLOCKED (local)** — requires staging managed PostgreSQL |

## Summary Counts (Executed Suites)
- **Total executed assertions/tests:** 378 (326 backend collected + 52 frontend)
- **Passed:** 374 (322 backend + 52 frontend)
- **Failed:** 0
- **Skipped:** 4 (backend live-provider tests requiring external API keys)
- **Blocked (environment/credentials):** `pip-audit` (local venv), Playwright live E2E, live deployment smoke test, managed DB backup/restore drill
