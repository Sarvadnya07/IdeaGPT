# IdeaGPT — QA Phase 0: Baseline Report

**Date:** 2026-12-26  
**Repository:** `Sarvadnya07/IdeaGPT` (`C:/Users/ASUS/Desktop/01_STUDY_AND_DEVELOPMENT/STUDY/DEVELOPMENT/PROJECTS/IdeaGPT`)

## Git Baseline
- **Branch:** `fix/ghcr-oci-label`
- **Local `HEAD`:** `7c1c18841d064ebac648e035f3a366398f986468`
- **Remote `origin/main` (deployed):** `b27a68d5c9d4b7988e2872d90150103e1cb011af` (contains PR #76 & PR #77)
- **Stash:** `stash@{0}: On fix/ghcr-oci-label: Checkpoint C recovery Phase 1 snapshot: preserve working tree before repair`
- **Working Tree:** `75` modified tracked files, `0` staged, `144` untracked files (all preserved untouched)

## Architecture & Toolchain
- **Frontend:** Next.js `16.5.3` (Turbopack, App Router), React, TypeScript, Tailwind, Vitest `5.0.1` (`37` `page.tsx` routes)
- **Backend:** FastAPI, SQLAlchemy `2.1.1` async (`asyncpg` / `aiosqlite`), Alembic `1.20.0` (`head: e3f4a5b6c7d8`), SlowAPI, Structlog (`158` `.py` files, `107` OpenAPI paths, `120` HTTP operations)
- **Data / Infra:** Supabase PostgreSQL (`production`, `preview`, `public`), Upstash Redis (`production:*`, `preview:*`), Clerk auth, Vercel + Render Free tiers (`$0.00/mo`)
- **Versions:** Node `v26.2.0`, pnpm `12.23.0`, Python `3.12.10`

## Baseline Test & Static Health
| Check | Status | Actual Result |
|---|---|---|
| Backend `pytest` | `VERIFIED` | `357 passed, 4 skipped in 57.80s` (`41` test files) |
| Backend `mypy app` | `VERIFIED` | `Success: no issues found in 158 source files` |
| Backend `flake8` (critical) | `VERIFIED` | `0` issues |
| Backend `pip check` | `VERIFIED` | `No broken requirements found.` |
| Backend `alembic heads` | `VERIFIED` | `e3f4a5b6c7d8 (head)` |
| Frontend `tsc --noEmit` | `VERIFIED` | Exit `0` |
| Frontend `eslint .` | `VERIFIED` | Exit `0` |
| Frontend `vitest run` | `VERIFIED` | `25/25` files, `209/209` tests passed (`26.15s`) |
| Frontend `next build` | `VERIFIED` | Exit `0` (`30/30` static pages, compiled `6.4s`) |
| `TODO`/`FIXME`/`HACK`/`XXX` count | `VERIFIED` | `0` matches across `apps/api/app` and `apps/web/{app,components,lib,hooks}` |
