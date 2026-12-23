# Architecture & Dependency Reconciliation (Phase 1)

## 1. Monorepo Layout
- Tooling: Turborepo (`turbo ^2.0.0`) + pnpm (`12.23.0`).
- Workspaces (`pnpm-workspace.yaml`): `apps/*`, `packages/*`.
  - `apps/web` — Next.js 16.5.3, React 19.3, TypeScript, Tailwind CSS v4.
  - `apps/api` — FastAPI 0.141.1, SQLAlchemy 2.1.1, Alembic 1.20.0, Pydantic 2.13.5.
  - `packages/ui` — `@ideagpt/ui` shared component library.
  - `packages/typescript-config` — `@ideagpt/typescript-config` base/nextjs tsconfigs.
- Root shim: `api/` duplicates `pyproject.toml`, `requirements.txt`, `.python-version`, `index.py` for legacy Vercel Python serverless contexts.

## 2. Changes Applied
1. **Synchronized Next.js & Frontend Security Upgrades:**
   - Root `package.json`: `next` bumped `16.3.4` → `16.5.3`.
   - `apps/web/package.json`:
     - `next`: `^16.3.5` → `16.5.3` (fixes 3 critical RCE CVEs + 2 high CVEs).
     - `@next/bundle-analyzer`: `^16.3.5` → `16.5.3`.
     - `eslint-config-next`: `^16.3.5` → `16.5.3`.
     - `axios`: `^1.20.0` → `^1.23.0` (fixes high prototype-pollution CVE).
     - `zod`: `^4.6.5` → `^4.6.7` (fixes high memory-exhaustion CVE).
     - Added direct devDependency `typescript-eslint: ^8.70.0` (resolved `8.77.0`) required by `apps/web/eslint.config.mjs`.
     - Aligned `typescript` to `^5.9.3` (from `^7.0.2`) to match `@ideagpt/ui` (`^5.7.0`) and restore `typescript-eslint` compatibility (which rejects TS 7.0 at runtime).
2. **Python Dependency Reconciliation:**
   - Designated `apps/api/pyproject.toml` as the canonical dependency manifest.
   - Aligned `apps/api/requirements.txt` and `api/requirements.txt` to pin `pydantic==2.13.5` and `pydantic-settings==2.15.0` matching `pyproject.toml`.
   - Note: `apps/api/requirements/{base,prod}.txt` remain empty legacy files; cleanup deferred to avoid breaking external build scripts without verification.
3. **CI Toolchain Sync:**
   - Aligned `pnpm/action-setup` version from `11.1.1` → `12.23.0` in `.github/workflows/ci.yml` and `.github/workflows/e2e.yml` to match root `package.json` `packageManager`.

## 3. Verification
- `pnpm install` completed with synchronized `pnpm-lock.yaml`.
- `pnpm audit --audit-level=high` reduced from **5 critical / 37 high** to **2 critical (dev-only: `vite`, `cross-spawn`) / 27 high**.
- Verified zero runtime Next.js critical CVEs remain.
