# pnpm Lockfile Repair Report

**Date:** 2026-12-23
**Status:** **PASS (locally fixed & verified — NOT pushed to `main`)**

## 1. Root Cause on `origin/main` (`bc98dc1`)
- `origin/main:apps/web/package.json` declared `"typescript": "^7.0.2"` without `"typescript-eslint"`, contradicting `apps/web/eslint.config.mjs` and `pnpm-lock.yaml` (`ERR_PNPM_OUTDATED_LOCKFILE`).
- `typescript-eslint@8.x` explicitly throws at runtime when used with TypeScript 7.0 (`typescript-eslint does not support TS 7.0`).

## 2. Final Reconciled Local State
- `package.json`: `"packageManager": "pnpm@12.23.0"`, `"next": "16.5.3"`.
- `apps/web/package.json`: `"typescript": "^5.9.3"`, `"typescript-eslint": "^8.70.0"` (resolved `8.77.0`), `"next": "16.5.3"`, `"eslint-config-next": "16.5.3"`, `"@next/bundle-analyzer": "16.5.3"`, `"axios": "^1.23.0"`, `"zod": "^4.6.7"`.
- `pnpm-workspace.yaml`: semver-scoped `overrides` closing all critical/high npm advisories.
- `.github/workflows/ci.yml` & `e2e.yml`: `pnpm/action-setup` pinned to `12.23.0`.

## 3. Verification
- `pnpm install --frozen-lockfile` → **EXIT `0`** (`Lockfile is up to date, resolution step is skipped`, 4.2s, pnpm v12.23.0).
- `pnpm --filter web lint` → **EXIT `0`** (0 errors, 0 warnings).
- `pnpm --filter web typecheck` → **EXIT `0`**.
- `pnpm --filter web test` → **EXIT `0`** (12 files, 52 passed).
- `pnpm --filter web build` → **EXIT `0`** (Next.js 16.5.3 Turbopack, 21/21 static pages).
- `pnpm audit --audit-level=high` → **EXIT `0`** (0 critical, 0 high, 7 moderate, 2 low).
