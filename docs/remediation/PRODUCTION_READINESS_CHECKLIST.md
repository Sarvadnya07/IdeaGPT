# Production Readiness Checklist (Final Consolidated)

## Local Code, Security & Integration Gates (Verified on `fix/ultimate-production-readiness`)
- [x] Integration branch created preserving all prior work (`fix/ultimate-production-readiness`)
- [x] All 8 open PRs audited & consolidated (`#62` base, `#65/#57/#53` SHAs applied, `#49` superseded, `#66/#67/#68` deferred safely)
- [x] Invalid `.freebuff/worktrees/...` gitlink removed from git index (local `.freebuff/project-id` preserved on disk)
- [x] Stale `uq_evaluations_one_active_per_idea` references updated to canonical `uq_evaluations_active_per_idea`
- [x] `mypy.ini` upgraded to `check_untyped_defs = true` and `cache_service.py:45` fixed → **0 errors across 158 source files**
- [x] `pip check` → `No broken requirements found.`
- [x] `pip-audit -r apps/api/requirements.txt --desc` → `No known vulnerabilities found`
- [x] `pnpm install --frozen-lockfile` → EXIT `0`
- [x] `pnpm audit --audit-level=high` → EXIT `0` (`0 critical, 0 high`)
- [x] `flake8` fatal subset → `0`
- [x] Frontend `eslint`, `tsc`, `vitest` (52/52), `next build` (16.5.3) → EXIT `0`
- [x] Backend `pytest` (322 passed, 4 skipped) → EXIT `0`
- [x] Real Groq API E2E (`test_sprint8_4_groq.py`) → **7 passed**
- [x] Fresh PostgreSQL 15: `alembic upgrade head`, `alembic check`, `alembic heads`, `6/6` lifecycle tests, `pg_dump` → `pg_restore`, container restart persistence → **PASS**
- [x] API Docker image (`ideagpt-api:cert-local`, 409MB, non-root `appuser`, `/health/live`, `/health/ready`, `401` reject) → **PASS**
- [x] CI gates blocking (zero `continue-on-error` / `|| true` in `.github/workflows/*.yml`)

## Remaining External / Manual Gates (Before `PRODUCTION READY`)
- [ ] Push `fix/ultimate-production-readiness`, open/update PR, verify green remote GitHub Actions, merge to `main`.
- [ ] Vercel dashboard: **unpause `idea-gpt-web`**, add `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` & `NEXT_PUBLIC_API_URL` for `preview`, and retire/disconnect duplicate `ideagpt` (then delete root `vercel.json`).
- [ ] Deploy `apps/api` Docker image to persistent container host (e.g., Railway) with managed PostgreSQL 15+ and Redis 7+.
- [ ] Before running migrations on any pre-existing production DB, inspect `\d evaluations` and `\d ai_tasks` to verify `uq_ai_tasks_user_idempotency` exists (if the retired `2026-09-14` migration was ever applied).
- [ ] Run unmocked [staging-real-acceptance.spec.ts](file:///c:/Users/ASUS/Desktop/01_STUDY_AND_DEVELOPMENT/STUDY/DEVELOPMENT/PROJECTS/IdeaGPT/apps/web/e2e/staging-real-acceptance.spec.ts) with real Clerk test accounts and verify two-account tenant isolation in browser.
- [ ] Run managed cloud PostgreSQL backup/restore drill.
