# Backend Remediation (Phase 3)

## 1. Scope Inspected
- Entry point: `apps/api/app/main.py`
- Config & observability: `apps/api/app/core/{config,database,logging,metrics,security}.py`
- Routes: `apps/api/app/api/routes/` (including `evaluation_routes.py`, `credential_routes.py`, `ai/*`)
- Services: `apps/api/app/services/{ai_task_service,credential_vault_service}.py`
- DB session: `apps/api/app/db/session.py`

## 2. Defects Found & Fixed
1. **Mypy & Null-Safety in `apps/api/app/services/ai_task_service.py` (lines 245–282):**
   - In all 4 exception handlers (`AIUnavailableException`, `AIQuotaExceededException`, `AIException`, `Exception`), `res.scalars().first()` could return `None`, which was passed directly to `_fail_task(session, task, ...)` expecting `AiTask`.
   - **Fix:** Added explicit `if not task: raise KeyError(...) from exc` guards in all 4 handlers, matching the success-path guard at line 233.
2. **Unsafe Auth Default Parameter in `apps/api/app/api/routes/evaluation_routes.py` (lines 289–318):**
   - Both `compare_evaluation_versions` and `compare_idea_evaluation_versions_alias` declared `current_user: Annotated[User, Depends(get_current_user)] = None` (to sit after default `Query(...)` args), triggering mypy `no_implicit_optional` errors and exposing a misleading optional default on a mandatory auth dependency.
   - **Fix:** Moved `current_user: Annotated[User, Depends(get_current_user)]` before the `Query(...)` parameters and removed `= None`.
3. **Timing-Attack Vulnerability in `apps/api/app/api/dependencies/auth.py` (line 67):**
   - `verify_metrics_auth` compared `METRICS_SCRAPE_TOKEN` with `==`.
   - **Fix:** Replaced with constant-time `hmac.compare_digest(token, settings.METRICS_SCRAPE_TOKEN)`.
4. **Error-Log Hygiene in `apps/api/app/services/credential_vault_service.py` (line 156):**
   - Decryption failure logged raw `exc` string instead of exception class name.
   - **Fix:** Changed to log `type(exc).__name__`.

## 3. Existing Strengths Verified
- Request logging middleware assigns `x-request-id`, resolves client IP via trusted proxy helper, and emits structured JSON logs including `version` and `git_sha` (from preserved uncommitted changes).
- `/health/live` and `/api/health/live` separate liveness from DB/vendor readiness (`/health/ready`).
- Database engine configures `pool_pre_ping=True`, dialect-aware pooling (`pool_size`, `max_overflow`, `pool_recycle`), and PostgreSQL `statement_timeout` / `command_timeout`.
- `get_db()` rolls back on exception and closes cleanly.

## 4. Verification
- `node apps/api/run-python.js -m flake8 app tests --count --select=E9,F63,F7,F82 --show-source --statistics` → **0 errors**.
- `node apps/api/run-python.js -m mypy app` → **Success: no issues found in 158 source files** (down from 6 errors in 2 files).
- Targeted pytest (`test_ai_runtime_truth.py`, `test_evaluation_version_comparison.py`, `test_auth.py`, `test_proxy_and_metrics.py`) → **63 passed in 9.01s**.
- Baseline full pytest → **322 passed, 4 skipped in 85.64s**.
