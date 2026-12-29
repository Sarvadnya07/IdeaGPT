# IdeaGPT — CI/CD & Build Quality Report

**Date:** 2026-12-26

- **Pipeline (`.github/workflows/ci.yml`):** Least-privilege `permissions: contents: read`; pinned action SHAs.
- **Jobs on PR #76 & PR #77 (`10/10 SUCCESS`):**
  1. `Backend Tests & Migration Check` (PostgreSQL 15 service, `flake8`, `mypy`, `alembic upgrade head`, `alembic check`, `pytest -v`, `pip-audit -r apps/api/requirements.txt --desc`)
  2. `Frontend Tests, Typecheck & Build` (`pnpm install --frozen-lockfile`, `lint`, `tsc --noEmit`, `vitest`, `pnpm run build`, `pnpm audit --audit-level=high`)
  3. `Build & Publish Immutable API Artifact` (Docker build + GHCR push on `main`)
  4. `CodeQL Security Scan (python)`, `CodeQL Security Scan (javascript-typescript)`, `CodeQL` aggregate
  5. `Dependency Vulnerability Review`
  6. `Vercel – idea-gpt-web` & `Vercel – ideagpt`
- **Observation:** GitHub Actions does not run on pushes to feature branches without an open PR (runs on `push` to `main`/`master` and `pull_request`). Duplicate Vercel project `ideagpt` builds every push unnecessarily.
