# Database & Migration Reliability (Phase 7)

## 1. Schema & Migration Chain Verified
- Migrations directory: `apps/api/alembic/versions/`
- Verified **single linear Alembic head**: `e3f4a5b6c7d8`
  1. `9d1281023f9b` — initial database schema
  2. `a2b3c4d5e6f7` — make users email nullable
  3. `b3c4d5e6f7g8` — add evaluation history and stale recovery
  4. `69a84c00dd55` — add roadmap table
  5. `470ae65e8c8e` — add ai_tasks table
  6. `c1d2e3f4a5b6` — add provider_credentials table
  7. `d2e3f4a5b6c7` — add ai_artifacts table
  8. `e3f4a5b6c7d8` — add concurrency and idempotency constraints
- No historical migrations were rewritten.

## 2. Connection & Transaction Management
- Engine (`apps/api/app/core/database.py`):
  - `pool_pre_ping=True`
  - `echo=False` outside `development`
  - Serverless-aware pool sizing (`pool_size=5/20`, `max_overflow=5/10`, `pool_recycle=180/300`)
  - PostgreSQL `command_timeout` (default 35s) and `statement_timeout` (default 30s)
- Session (`apps/api/app/db/session.py`): rolls back on exception and closes cleanly.
- Concurrency: `AiTaskService.create_task` handles `IntegrityError` on `uq_ai_tasks_user_idempotency` with rollback + re-fetch.

## 3. Verification
- `node apps/api/run-python.js -m alembic heads` → `e3f4a5b6c7d8 (head)` (clean, no multiple heads).
- `tests/integration/test_postgres_lifecycle.py` (6 tests) passes in baseline pytest run.
- CI runs `alembic upgrade head` and `alembic check` against PostgreSQL 15.

## 4. Backup & Restore Procedure (Standard Runbook)
- Backup: `pg_dump --format=custom --no-owner --no-privileges "$DATABASE_URL" > ideagpt-$(date -u +%Y%m%dT%H%M%SZ).dump`
- Restore (staging/recovery): `pg_restore --clean --if-exists --no-owner --no-privileges -d "$TARGET_DATABASE_URL" ideagpt-*.dump && alembic current`
- **Limitation:** Live managed PostgreSQL backup/restore drill was not executed in this local workspace.
