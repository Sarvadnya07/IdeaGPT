# Database & Recovery Drill Certification (Phase 6)

**Date:** 2026-12-23
**Database:** Isolated Docker `postgres:15-alpine` (`ideagpt-cert-pg`, `127.0.0.1:5439`) — **NOT production**

## 1. Executed Tests & Evidence

| Check | Status | Actual Output |
|---|---|---|
| Fresh migration (`alembic upgrade head`) | **PASS** | Upgraded empty PostgreSQL 15 through all 8 revisions to `e3f4a5b6c7d8` (`UPGRADE_EXIT=0`) |
| Schema drift (`alembic check`) | **PASS** | `No new upgrade operations detected.` (`CHECK_EXIT=0`) |
| Alembic current head | **PASS** | `e3f4a5b6c7d8 (head)` |
| PostgreSQL lifecycle integration tests | **PASS** | `pytest tests/integration/test_postgres_lifecycle.py -v` → **6 passed in 1.07s** |
| `pg_dump` (custom format) | **PASS** | `/tmp/ideagpt_cert.dump` (`30.8K`) created cleanly |
| `pg_restore` to isolated DB (`ideagpt_restore_test`) | **PASS** | `RESTORE_EXIT=0`, `alembic_version = e3f4a5b6c7d8`, **10 tables**, synthetic row `cert_user_a|cert_a@ideagpt.test|user|f` verified |
| Persistence across container restart | **PASS** | `docker restart ideagpt-cert-pg` → row `cert_user_a|cert_a@ideagpt.test|user|f` intact |
| Managed staging PostgreSQL backup/restore | **BLOCKED** | Requires staging managed database credentials |

## 2. Schema Observation
- Raw SQL inserts must provide `onboarding_completed` (`NOT NULL` with no DB-level default); application ORM supplies it properly.
