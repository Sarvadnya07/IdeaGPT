# Independent Pre-Merge Risk Review

**Date:** 2026-12-23
**Branch:** `fix/prod-readiness-hardening`
**Base HEAD:** `ed6a175edc303385835be5269ebc7b9ec3560361` (+ uncommitted changes reviewed as-is; **no commits/pushes/deploys performed**)

## Final Decision

# **APPROVED WITH DOCUMENTED NON-BLOCKING RISKS**

*(All 7 areas independently re-verified from live tool output. No Critical blockers remain in the branch diff; 3 Medium and 4 Low non-blocking risks are documented below with exact remediation steps.)*

---

## Findings by Area

### 1. PNPM / Node / Python Version Consistency — **PASS (Low risk)**
- **Severity:** Low
- **Evidence:**
  - Local `pnpm -v` → `12.23.0`
  - `package.json` `packageManager` → `pnpm@12.23.0`
  - `.github/workflows/ci.yml` → `pnpm 12.23.0`, `node-version: 22`, `python-version: "3.12"`
  - `.github/workflows/e2e.yml` → `pnpm 12.23.0`, `node-version: 22`
  - `.node-version` / `.nvmrc` → `22.23.2`; `.python-version` → `3.12`
  - `pnpm install --frozen-lockfile` → EXIT `0` (`Lockfile is up to date`)
- **Finding:** Local workstation runs Node `v26.2.0` while CI and `.node-version` specify Node `22`.
- **Recommended Correction:** Use Node 22 via nvm/fnm when reproducing CI edge cases.
- **Verification Result:** PASS (no mismatch between `packageManager`, lockfile, and CI).

### 2. Alembic Backward Compatibility — **PASS with Documented Risk (Medium)**
- **Severity:** Medium
- **Evidence:**
  - Retired `2026-09-14` migration created `uq_evaluations_one_active_per_idea` only.
  - Kept `2026-09-18` migration (`e3f4a5b6c7d8_add_concurrency_idempotency_constraints.py`) reconciles duplicates idempotently and creates `uq_evaluations_active_per_idea`, `uq_ai_tasks_user_idempotency`, `ix_evaluations_idea_id_status`, `ix_ai_tasks_user_id_created_at`.
  - `apps/api/app/models/evaluation.py:21` and `tests/test_product02_remediation.py:73,85` reference `uq_evaluations_active_per_idea` (matches kept migration).
  - Stale references to retired name `uq_evaluations_one_active_per_idea` remain in a comment (`apps/api/app/evaluation/coordinator.py:155`) and a mock error string (`apps/api/tests/test_codequality03_validation.py:205`).
- **Reproduction / Risk:** Any deployed DB that previously applied the retired `2026-09-14` file stamped at `e3f4a5b6c7d8` would have `uq_evaluations_one_active_per_idea` and **lack `uq_ai_tasks_user_idempotency`**.
- **Recommended Correction:** Before production cutover on any pre-existing DB, run `\d evaluations` and `\d ai_tasks`; do **not** blind-stamp. Clean up the two stale string/comment references in a follow-up PR.
- **Verification Result:** PASS on fresh PostgreSQL 15 (`alembic upgrade head` EXIT `0`, `alembic check` EXIT `0`, `6/6` PG lifecycle tests).

### 3. Mypy Validation — **PASS (Low risk)**
- **Severity:** Low
- **Evidence:**
  - Actual `.py` file count under `apps/api/app/` (excluding `__pycache__`): **158 files**.
  - `mypy app --no-incremental` → `Success: no issues found in 158 source files` (confirming `"0/158"` meant **0 errors across 158 files**, not 0 files checked).
  - `apps/api/mypy.ini` has `check_untyped_defs = false`, `warn_return_any = false`, `ignore_missing_imports = true`.
  - Read-only diagnostic `mypy app --check-untyped-defs` → **`Found 1 error in 1 file (checked 158 source files)`**.
- **Recommended Correction:** Fix that 1 untyped-body error and enable `check_untyped_defs = true` in a follow-up PR.
- **Verification Result:** PASS.

### 4. Git Hygiene — **Medium (Commit Hygiene Required Before Merge)**
- **Severity:** Medium
- **Evidence:**
  - `.freebuff/project-id`: still tracked in `HEAD` (`100644`), staged deletion (`D `), **still exists on disk** (`True`). Not referenced by app code.
  - `.freebuff/worktrees/ad86a8f9-b97b-4006-adb0-84c21324421e`: still tracked in `HEAD` as invalid gitlink (`mode 160000`), unstaged deletion (` D`), **absent on disk** (`False`). No `.gitmodules` exists.
  - `.vscode/{extensions,launch,settings}.json` are tracked (standard shared workspace config, Low risk).
  - Zero tracked `.env`, `.env.local`, `__pycache__`, `.pyc`, `tsbuildinfo`, `coverage/`, `.next/`, or Playwright report artifacts.
- **Recommended Correction:** Before pushing the merge commit, run `git rm --cached .freebuff/worktrees/ad86a8f9-b97b-4006-adb0-84c21324421e` so both `.freebuff` deletions are committed cleanly. Local `.freebuff/project-id` stays on disk untouched (ignored by `.gitignore`).
- **Verification Result:** Ready to commit; clean clone will be clean after merge.

### 5. CI Reproducibility — **PASS**
- **Severity:** Low
- **Evidence:** Zero `continue-on-error` or `|| true` hits anywhere in `.github/workflows/*.yml`. `mypy`, `flake8`, `eslint`, `tsc`, `vitest`, `next build`, `alembic upgrade head`, `alembic check`, `pytest`, `pip-audit`, and `pnpm audit --audit-level=high` are all enforced and blocking.
- **Verification Result:** PASS locally; remote GitHub Actions re-run pending commit/push.

### 6. Vercel Configuration & Env Vars — **Medium (Dashboard Action Required)**
- **Severity:** Medium
- **Evidence (from live `vercel api /v9/projects/*/env`, keys only):**
  - **`idea-gpt-web`** (`rootDirectory: "apps/web"`, `paused: true`): holds all **frontend** env vars (`NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `NEXT_PUBLIC_API_URL`, `CLERK_SECRET_KEY`, `NEXT_PUBLIC_CLERK_SIGN_IN_*`, `NEXT_PUBLIC_CLERK_SIGN_UP_*`). **Gap found:** `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `NEXT_PUBLIC_API_URL` are scoped to `(production)` only — **missing on `preview`**.
  - **`ideagpt`** (`rootDirectory: null`): holds **only backend** env vars (`DATABASE_URL`, `REDIS_URL`, `GROQ_API_KEY`, `CORS_ORIGINS`, etc.) and **zero `NEXT_PUBLIC_*` variables**. Confirmed redundant/misconfigured as a Next.js frontend project.
- **Recommended Correction:** Unpause `idea-gpt-web`, add `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `NEXT_PUBLIC_API_URL` for `preview`, and disconnect/retire duplicate `ideagpt`. Keep FastAPI hosting separate on a persistent container host.
- **Verification Result:** Confirmed via read-only Vercel API inspection.

### 7. Regression Review of Modified Source Files — **PASS**
- **Severity:** Low
- **Evidence:** Line-by-line review of `git diff` across `registry.py`, `auth.py`, `evaluation_routes.py`, `ai_task_service.py`, `credential_vault_service.py`:
  - No unintended functionality removal or API contract breakage.
  - `compare_evaluation_versions` and alias preserve exact route paths and query parameters (`a`, `b`); only removed unsafe `= None` default on mandatory `current_user`.
  - `verify_metrics_auth` uses constant-time `hmac.compare_digest`.
  - `credential_vault_service.py` redacts raw decryption exception text.
  - `registry.py` eliminates false cold-start availability without breaking `test_ai_runtime_truth.py`.
  - `ai_task_service.py` raises `KeyError` cleanly if task row is missing during failure handling.
- **Verification Result:** PASS (all 322 executed pytest + 52 vitest + Next.js build green).
