# Production Release Checklist

## Gate 1 — Security & Code Quality (Local + CI)
- [x] `pnpm audit --audit-level=high` exits `0` (**0 critical, 0 high**).
- [x] `pip-audit -r apps/api/requirements.txt --desc` exits `0` (**0 known vulnerabilities**).
- [x] `continue-on-error: true` removed from `mypy`, `pip-audit`, and `pnpm audit` in `.github/workflows/ci.yml`.
- [x] `pnpm --filter web lint` exits `0`.
- [x] `pnpm --filter web typecheck` exits `0`.
- [x] `pnpm --filter web test` exits `0` (52/52 passed).
- [x] `pnpm --filter web build` exits `0` (Next.js 16.5.3 Turbopack).
- [x] `mypy app` exits `0` (0 issues across 158 source files).
- [x] `flake8` fatal subset exits `0`.
- [x] Backend `pytest` passes (`322 passed, 4 skipped` baseline; re-run recorded in certification).
- [x] Real Groq inference verified (`GROQ_E2E=true pytest tests/test_sprint8_4_groq.py` → 7 passed).

## Gate 2 — Staging Deployment (Manual Steps — Requires Credentials & Authorization)
- [ ] **Frontend (Vercel):**
  - Confirm Vercel Root Directory (`apps/web` vs repo root) and delete the unused duplicate `vercel.json`.
  - Set `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `NEXT_PUBLIC_API_URL`, `INTERNAL_API_URL`.
- [ ] **Backend (Container Host, e.g., Railway / Fly / Render):**
  - Build from `apps/api/Dockerfile` passing `--build-arg GIT_SHA=<sha>`.
  - Set `APP_ENV=production`, `DATABASE_URL`, `REDIS_URL`, `CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `CLERK_JWT_ISSUER`, `CLERK_AUTHORIZED_PARTY`, `CREDENTIAL_ENCRYPTION_KEY`, `CORS_ORIGINS`, `FORWARDED_ALLOW_IPS`, `METRICS_SCRAPE_TOKEN`, `GROQ_API_KEY`.
  - Run `alembic upgrade head` against staging PostgreSQL.
  - Verify `GET /health/live` (200 with `git_sha`) and `GET /health/ready` (200).
- [ ] **Database & Recovery:**
  - Confirm clean migration on fresh managed PostgreSQL 15+.
  - Execute `pg_dump` → `pg_restore` drill against an isolated staging DB and verify row counts + `alembic current`.
- [ ] **Auth, Tenant Isolation & E2E (2 Real Clerk Test Accounts):**
  - Execute sign-in, session persistence, logout, expired/invalid token (401).
  - Verify User A cannot read/update/delete User B's projects, ideas, evaluations, or BYOK keys.
  - Complete browser workflow: Idea → Real Evaluation → Architecture → Roadmap → Logout → Login → Retrieve.
  - Verify zero console errors and mobile viewport rendering.
- [ ] **Operations & Alerts:**
  - Configure alerts on HTTP 5xx rate, `/health/ready` failures, AI error spikes, DB pool saturation, Redis availability.
