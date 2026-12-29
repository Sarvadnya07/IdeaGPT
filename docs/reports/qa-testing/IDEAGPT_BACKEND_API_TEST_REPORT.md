# IdeaGPT — Backend & API Test Report

**Date:** 2026-12-26

- **Discovered endpoints:** `107` OpenAPI paths, `120` HTTP operations across `8` routers + ops endpoints.
- **Test suite:** `41` test files in `apps/api/tests/`.
- **Pytest result:** **`357 passed, 4 skipped in 57.80s`** (exit `0`).
- **Static typing (`mypy app`):** `Success: no issues found in 158 source files`.
- **Lint (`flake8 --select=E9,F63,F7,F82`):** `0` issues.
- **Dependency consistency (`pip check`):** `No broken requirements found.`
- **Live Production auth-boundary probes:** `/api/v1/projects/`, `/api/v1/users/me`, `/api/v1/ai/credentials`, `/api/v1/analytics`, `/api/v1/search`, `/health/db-diagnostics`, `/metrics` all returned **`HTTP 401`** unauthenticated (`105ms–454ms`).
- **Live fuzzing / negative mutation tests on Production:** `NOT APPLICABLE` (strictly forbidden against live Production).
