# IdeaGPT — Database Test Report

**Date:** 2026-12-26

- **SQLAlchemy models:** `9` application tables (`ai_artifacts`, `ai_tasks`, `evaluation_history`, `evaluations`, `ideas`, `projects`, `provider_credentials`, `roadmaps`, `users`) + `alembic_version` = `10` base tables.
- **Alembic head:** `e3f4a5b6c7d8` (`8` revisions; `alembic check` passes in CI).
- **Schema isolation (`VERIFIED`):**
  - `production`: owner `ideagpt_prod_role`, `e3f4a5b6c7d8`, `10/10` tables, `94` constraints, `43` indexes, `4/4` `VALID` concurrent indexes, `users=1`, `projects_active=0`.
  - `preview`: owner `ideagpt_preview_role`, `e3f4a5b6c7d8`, `10/10` tables, `94` constraints, `43` indexes, `4/4` `VALID` concurrent indexes, `users=1`, `projects_active=1`.
  - `public`: untouched (`d2e3f4a5b6c7`, `users=2`, `projects=2`).
- **Capacity (`VERIFIED`):** `13 MB / 500 MB` DB size, `18 / 60` active connections (`DB_POOL_SIZE=5`, `DB_MAX_OVERFLOW=5` per Render service).
- **Backup (`VERIFIED` for `public`, `NOT VERIFIED` for `production`):** Restore-verified `public` dump at `C:\Users\ASUS\ideagpt-backups\ideagpt_public_20261226_021823.dump` (`44,869 bytes`). Scheduled `production` backup pending Gate C.
- **Isolated tests:** `test_postgres_schema_isolation.py` + `test_db_diagnostics_security.py` + full `pytest` (`357 passed, 4 skipped`).
