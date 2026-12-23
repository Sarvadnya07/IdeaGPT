# Background Job Reliability Report (Phase 7)

**Date:** 2026-12-23

## 1. Actual Execution Architecture
- **Active mechanism:** DB-backed `AiTask` & `Evaluation` state machines executed via FastAPI in-process `BackgroundTasks`.
- **Optional Celery shim:** `apps/api/app/workers/celery_app.py` sets `CELERY_AVAILABLE = False` because `celery` is not installed in `requirements.txt`.

## 2. Verified Guarantees
- **PASS:** Explicit FSM transitions (`QUEUED -> RUNNING -> COMPLETED/FAILED/CANCELLED`, retry from `FAILED/CANCELLED`).
- **PASS:** Idempotency key deduplication with `409 Conflict` on payload mismatch and `IntegrityError` rollback + re-fetch for concurrent inserts (`uq_ai_tasks_user_idempotency`).
- **PASS:** User ownership scoping on every task lookup (`AiTask.user_id == user.id`) and cross-tenant link rejection (`assert_tenant_links`).
- **PASS:** Missing-row null-safety guards in all 4 exception handlers of `AiTaskService.execute_task`.

## 3. Known Architectural Limitation
- Because execution runs in-process inside the FastAPI worker, an **in-flight** AI task interrupted by an API process restart will remain `RUNNING` until stale-task recovery transitions it to `FAILED`/retryable.
- **Minimal safe upgrade trigger:** When deploying >1 API replica or observing >10 concurrent long-running evaluations, install `celery` + run a dedicated worker container pointing at managed `REDIS_URL`.
