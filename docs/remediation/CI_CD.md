# CI/CD Pipeline Hardening (Phase 10)

## 1. Workflows Verified
- `.github/workflows/ci.yml` — Backend lint/typecheck/alembic/pytest/audit, Frontend lint/typecheck/vitest/build/audit, Immutable GHCR Docker artifact build/publish.
- `.github/workflows/codeql.yml` — CodeQL (`security-extended,security-and-quality`) for JS/TS and Python.
- `.github/workflows/dependency-review.yml` — Fails PRs on new `high`+ advisories.
- `.github/workflows/e2e.yml` — Nightly / manual Playwright browser E2E suite (untracked file preserved).

## 2. Fixes Applied
1. **Synced pnpm version across workflows:** Updated `pnpm/action-setup` from `11.1.1` → `12.23.0` in both `ci.yml` and `e2e.yml` to match root `package.json` `packageManager`.
2. **Made Backend Mypy a Blocking Gate:** Removed `continue-on-error: true` from the `Backend Typecheck (Mypy)` step in `ci.yml` after fixing all 6 errors (`Success: no issues found in 158 source files`).
3. **Added Frontend ESLint Gate:** Added `Frontend Lint` (`pnpm --filter web lint`) step to `frontend-test-and-build` in `ci.yml` after restoring `typescript-eslint` + TS 5.9.3 compatibility.

## 3. Action Pinning & Least Privilege
- All third-party actions in `ci.yml`, `codeql.yml`, `dependency-review.yml`, and `e2e.yml` are pinned to commit SHAs.
- Top-level `permissions: contents: read`; only `backend-artifact` escalates `packages: write` and `codeql.yml` escalates `security-events: write`.

## 4. Remaining Gaps (P1)
- `pip-audit` and `pnpm audit --audit-level=high` still use `continue-on-error: true` in `ci.yml` pending triage of remaining transitive advisories (2 critical dev-only in npm: `vite`, `cross-spawn`).
- `e2e.yml` uses placeholder Clerk keys when repository secrets/vars are unset; live authenticated E2E requires staging secrets.
