# Pull Request Consolidation Matrix

**Date:** 2026-12-23
**Integration Branch:** `fix/ultimate-production-readiness` (branched from `fix/prod-readiness-hardening` @ `ed6a175`)
**Note:** No PRs were merged or closed on GitHub; all decisions reflect local consolidation into `fix/ultimate-production-readiness`.

| PR | Branch / Head | Title | Decision | Rationale |
|---|---|---|---|---|
| **#62** | `fix/prod-readiness-hardening` (`ed6a175e`) | Fix/prod readiness hardening | **CONSOLIDATED (Base)** | Base branch; already passed Backend & Frontend CI. Includes single Alembic head `e3f4a5b6c7d8`, Docker `GIT_SHA` metadata, structured logging, metrics. |
| **#49** | `fix/ci-migration-lockfile` (`7d93ce93`) | fix(ci): repair migration graph, lockfile, and worktree metadata | **SUPERSEDED** | Backend/Frontend CI failing on PR #49; all 3 fixes (migration collision, lockfile sync, `.freebuff` gitlink cleanup) are already cleanly implemented in this branch using the superset `concurrency_idempotency` migration. |
| **#68** | `dependabot/pip/...` (`bf57be8c`) | Bump 32 Python deps | **DEFERRED** | Introduces still-vulnerable `orjson==3.13.0` (removed here as unused) and broad untested bumps (`fastapi 0.165.2`, `openai 3.66.0`, `cryptography 51.0.1`, `passlib 1.9.6`). Current pinned stack passes `pip check` and `pip-audit` (0 vulnerabilities). |
| **#67** | `dependabot/docker/apps/api/python-3.13-slim` (`b8fbd77e`) | Bump Python 3.12 → 3.13 in `apps/api/Dockerfile` | **REJECTED / DEFERRED** | `apps/api/pyproject.toml` pins `requires-python = ">=3.12,<3.13"`, `.python-version` is `3.12`, CI is `3.12`. Adopt Python 3.13 only as a coordinated runtime upgrade across all files. |
| **#66** | `dependabot/docker/infrastructure/docker/python-3.13-slim` (`35bc300a`) | Bump Python 3.12 → 3.13 in `infrastructure/docker/Dockerfile.api` | **REJECTED / DEFERRED** | Same runtime-consistency reason as PR #67. |
| **#65** | `dependabot/github_actions/actions/setup-node-7.2.0` (`b52d49b6`) | Bump `actions/setup-node` → `7.2.0` | **CONSOLIDATED** | Verified commit SHA `8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce` applied to `ci.yml` and `e2e.yml` keeping `node-version: 22`. |
| **#57** | `dependabot/github_actions/pnpm/action-setup-6.1.1` (`926212a3`) | Bump `pnpm/action-setup` → `6.1.1` | **CONSOLIDATED** | Verified commit SHA `73e46992e05b19abd31f2f3c20e0e7370d762115` applied to `ci.yml` and `e2e.yml` keeping `version: 12.23.0`. |
| **#53** | `dependabot/github_actions/actions/setup-python-7.1.0` (`9fdec8e6`) | Bump `actions/setup-python` → `7.1.0` | **CONSOLIDATED** | Verified commit SHA `6d4fd22b20465ccc0f7354476588e8df7c9ca0e0` applied to `ci.yml` keeping `python-version: "3.12"`. |
