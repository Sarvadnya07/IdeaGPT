# Background Jobs & Long-Running Task Reliability (Phase 8)

## 1. Current Execution Model
- Inspected `apps/api/app/workers/celery_app.py`, `apps/api/app/workers/evaluation_worker.py`, and `apps/api/app/services/ai_task_service.py`.
- `celery` is **not** installed in `requirements.txt`. `celery_app.py` gracefully falls back to a dummy shim (`CELERY_AVAILABLE = False`), and the application runs background work using FastAPI in-process background tasks backed by durable PostgreSQL/SQLite state (`AiTask` and `Evaluation` tables).

## 2. Reliability Guarantees Verified
- Explicit FSM transitions in `AiTaskService`: `QUEUED -> {RUNNING, CANCELLED, FAILED}`, `RUNNING -> {COMPLETED, FAILED, CANCELLED}`, `FAILED/CANCELLED -> {QUEUED}`, `COMPLETED -> {}`.
- Idempotency key deduplication with payload conflict detection (`409 Conflict`) and DB unique-constraint race recovery.
- Per-user daily quota and concurrency enforcement before enqueue.
- Ownership scoping on every task lookup (`AiTask.user_id == user.id`).
- Bounded retry policy via `AIRetryPolicy.execute_with_retry`.
- **Fixed in this remediation:** Added explicit `if not task: raise KeyError(...) from exc` guards in all 4 exception handlers of `AiTaskService.execute_task` so missing task rows never cause `AttributeError` / mypy errors during failure recording.

## 3. Production Scaling Guidance
- Current DB-backed in-process execution is acceptable for low-to-moderate single-container concurrency.
- For multi-replica horizontal scaling or long-running jobs exceeding container restart lifecycles, deploy a dedicated Celery/ARQ worker process backed by managed Redis (`REDIS_URL`).
