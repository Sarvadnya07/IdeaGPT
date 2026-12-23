# Dependency & Runtime Compatibility Matrix

**Date:** 2026-12-23
**Branch:** `fix/ultimate-production-readiness`

## 1. Runtime Alignment
| Runtime | Local | `.node-version` / `.python-version` | CI (`ci.yml` / `e2e.yml`) | Docker | Status |
|---|---|---|---|---|---|
| **Python** | `3.12.10` | `3.12` | `"3.12"` | `python:3.12-slim` | **ALIGNED** |
| **pnpm** | `12.23.0` | `packageManager: pnpm@12.23.0` | `12.23.0` | corepack | **ALIGNED** |
| **Node.js** | `v26.2.0` (workstation) | `22.23.2` | `22` | Node 22 | **CI/Config aligned** |

## 2. Python Backend Stack (`apps/api/pyproject.toml` = canonical)
Synchronized across `apps/api/requirements.txt`, `api/pyproject.toml`, and `api/requirements.txt`.
- `fastapi==0.141.1`, `starlette==1.7.0`, `uvicorn==0.54.0`
- `pydantic==2.13.5`, `pydantic-core==2.49.0`, `pydantic-settings==2.15.0`
- `SQLAlchemy==2.1.1`, `alembic==1.20.0`, `asyncpg==0.31.0`, `psycopg2-binary==2.9.13`, `aiosqlite==0.22.1`
- `redis==8.1.0`, `slowapi==0.1.10`, `limits==5.8.0`
- `openai==3.20.0`, `httpx==0.28.1`, `anyio==4.15.1`, `tenacity==9.1.4`
- `cryptography==50.0.1`, `PyJWT==2.15.1`, `passlib==1.7.4`
- **Removed:** `orjson==3.12.0` (unused; 8 known vulnerabilities; `orjson 3.13.0` also vulnerable)
- **Verification:** `pip check` → `No broken requirements found.`; `pip-audit` → `No known vulnerabilities found`.

## 3. Frontend Stack (`apps/web/package.json` + `pnpm-workspace.yaml`)
- `next@16.5.3`, `@next/bundle-analyzer@16.5.3`, `eslint-config-next@16.5.3`
- `react@19.3.0`, `react-dom@19.3.0`
- `typescript@^5.9.3`, `typescript-eslint@^8.70.0` (resolved `8.77.0`)
- `axios@^1.23.0`, `zod@^4.6.7`
- Semver-scoped `overrides` for 12 transitive packages (`brace-expansion`, `cross-spawn`, `dompurify`, `es-toolkit`, `lodash-es`, `nanoid`, `parse5`, `postcss`, `source-map-js`, `undici`, `vite`, `ws`).
- **Verification:** `pnpm install --frozen-lockfile` exit `0` (828ms); `pnpm audit --audit-level=high` exit `0` (`0 critical, 0 high`).
