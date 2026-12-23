# Alembic Revision Collision Repair Report

**Date:** 2026-12-23
**Status:** **PASS (already repaired on `fix/prod-readiness-hardening`, NOT yet merged to `main`)**

## 1. Collision Observed on `origin/main` (`bc98dc1`)
Two files share `revision = 'e3f4a5b6c7d8'` and `down_revision = 'd2e3f4a5b6c7'`:
1. `e3f4a5b6c7d8_add_partial_unique_index_active_evaluations.py` (2026-09-14): creates only `uq_evaluations_one_active_per_idea` and raises `RuntimeError` if duplicate active rows exist.
2. `e3f4a5b6c7d8_add_concurrency_idempotency_constraints.py` (2026-09-18): **strict superset** — idempotently reconciles pre-existing duplicate active evaluations and duplicate `idempotency_key` rows, then creates:
   - `uq_evaluations_active_per_idea` (partial unique index on `evaluations`)
   - `uq_ai_tasks_user_idempotency` (partial unique index on `ai_tasks`)
   - `ix_evaluations_idea_id_status`
   - `ix_ai_tasks_user_id_created_at`
   Uses `postgresql_concurrently=True` inside `autocommit_block()` on PostgreSQL.

## 2. Migration Graph (Before vs. After)
- **`origin/main` (broken):** `d2e3f4a5b6c7 -> { e3f4a5b6c7d8 (partial_unique), e3f4a5b6c7d8 (concurrency_idempotency) }` → **DUPLICATE REVISION COLLISION**
- **`fix/prod-readiness-hardening` (repaired):**
  `9d1281023f9b -> a2b3c4d5e6f7 -> b3c4d5e6f7g8 -> 69a84c00dd55 -> 470ae65e8c8e -> c1d2e3f4a5b6 -> d2e3f4a5b6c7 -> e3f4a5b6c7d8` → **SINGLE LINEAR HEAD**

## 3. Compatibility Note
For any database that previously applied `uq_evaluations_one_active_per_idea` from the retired 2026-09-14 file, both files share `e3f4a5b6c7d8`; verify indexes via `\d evaluations` and ensure `uq_ai_tasks_user_idempotency` exists before production cutover.

## 4. Verification (Fresh PostgreSQL 15-alpine)
- `alembic upgrade head` → **EXIT `0`**
- `alembic check` → **`No new upgrade operations detected.`** (**EXIT `0`**)
- `alembic current` → **`e3f4a5b6c7d8 (head)`**
- `alembic heads` → **`e3f4a5b6c7d8 (head)`**
- `pytest tests/integration/test_postgres_lifecycle.py -v` → **6 passed in 1.07s**
