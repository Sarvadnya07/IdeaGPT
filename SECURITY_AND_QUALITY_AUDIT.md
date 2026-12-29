# SECURITY AND CODE QUALITY AUDIT — IdeaGPT

Date: 2026-12-25
Commands were run from the repository root unless noted. No dependency, source, or config file was changed.

## 1. Automated check results (exact)

| Check | Command | Exit | Result |
|---|---|---:|---|
| Frontend typecheck | `pnpm --filter web run typecheck` | 0 | pass |
| Frontend lint | `pnpm --filter web run lint` | 0 | pass |
| Frontend tests | `pnpm --filter web run test` | 0 | 24 test files, 189 tests passed |
| Frontend build | `pnpm --filter web run build` | 0 | Next.js 16.5.3 (Turbopack) production build; 30 routes; `Environments: .env.local` |
| Backend mypy | `node run-python.js -m mypy app` (from `apps/api`) | 0 | Success: no issues in 158 source files |
| Backend flake8 (CI gate) | `node run-python.js -m flake8 app tests --count --select=E9,F63,F7,F82 --show-source --statistics` | 0 | 0 findings |
| Backend flake8 (full style) | `node run-python.js -m flake8 app` | 1 | 961 style findings (E501 425, F401 183, E302 163, W293 71, others) |
| Backend pytest | `node run-python.js -m pytest tests -q` | 0 | 322 passed, 4 skipped |
| Alembic heads | `node run-python.js -m alembic heads` | 0 | `e3f4a5b6c7d8 (head)` — one head |
| JS dependency audit | `pnpm audit --audit-level=high` | 0 | 9 vulnerabilities: 2 low, 7 moderate; no high/critical failing the threshold |
| Python dependency audit | `node run-python.js -m pip_audit --version` | n/a | `No module named pip_audit` — not installed; not run |

Notes:
- Full flake8 is not the project's CI gate. `.flake8` and `.github/workflows/ci.yml:50` select only fatal codes `E9,F63,F7,F82`. The CI-equivalent command passes.
- Build output: `.env.local` was loaded by the local build. `NEXT_PUBLIC_API_URL` was embedded in `apps/web/.next/static/chunks/36z5du5l1tn-c.js`. This is expected Next.js behavior but is relevant to the localhost finding.
- CI triggers only on `push`/`pull_request` to `main`/`master` (`.github/workflows/ci.yml`); branch `fix/ghcr-oci-label` is not triggered by a push alone.
- `git diff --check` shows one pre-existing trailing-whitespace finding at `apps/web/app/(dashboard)/reports/page.tsx:122`.

## 2. Authentication (`apps/api/app/api/dependencies/auth.py`, `apps/api/app/core/security.py`)

- Bearer JWT extracted by `HTTPBearer(auto_error=True)`.
- `ClerkAuth.verify_token()`:
  - Production/development: rejects non-RS256 algorithms; resolves signing key via PyJWKClient cached JWKS; verifies signature, `exp`, `nbf`, `iat`; requires `iss` in production or when configured; requires `sub`; validates `azp` if `CLERK_AUTHORIZED_PARTY` is set.
  - Test mode: HS256 only when `APP_ENV == "test"` and `CLERK_JWT_TEST_SECRET` is set; production config validation rejects the test secret.
  - Missing Clerk issuer in production fails closed (500 for auth misconfiguration; startup validation raises RuntimeError).
- On first login, user is created from verified JWT claims only (`sub`; email/name from JWT payload when present, otherwise null).
- Database errors during user sync return 503, not 401.
- `verify_metrics_auth` accepts `METRICS_SCRAPE_TOKEN` (constant-time compare) or a valid Clerk token; missing credentials give 401.

## 3. Authorization and tenant isolation

- Inspected routers use `Depends(get_current_user)` on all user-data endpoints: `project_routes.py`, `user_routes.py`, `idea_routes.py`, `evaluation_routes.py`, `roadmap_routes.py`, all `ai/*` routers (`tasks.py`, `ops.py`, `labs.py`, `artifacts.py`, `strategy.py`, `execution.py`), `credential_routes.py`, `analytics_routes.py`.
- Services take `current_user.id`/`user_id`; e.g., `evaluation_service.get_evaluation(db, evaluation_id, current_user.id)`, `project_service.get_project(db, project_id, current_user.id)`.
- Smart-search LIKE input escapes `\`, `%`, `_` (`evaluation_routes.py` global_search).
- `user_routes.py` PATCH uses an explicit allowed-field set to prevent mass assignment.
- Automated auth/security tests pass as part of the 322-test suite. Live cross-tenant testing against deployed Preview/Production was NOT run.

## 4. CORS, CSRF, headers

- CORS: `allow_origins=settings.cors_origins_list`, `allow_origin_regex` optional, `allow_credentials=True`, `allow_methods=["*"]`, `allow_headers=["*"]` (`main.py`). Production validation forbids `*` in `CORS_ORIGINS`, but default is localhost-only (`config.py:128`); actual deployed value UNVERIFIED.
- API authentication uses Bearer tokens, not cookies, so classic CSRF risk is low. No cookie-based API auth was found.
- Security headers in `apps/web/next.config.mjs`: `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, HSTS, and a Content-Security-Policy with `connect-src` containing `apiOrigin` derived from `NEXT_PUBLIC_API_URL`; dev origins are added only when `NODE_ENV !== "production"`.

## 5. Input validation, SQL injection, XSS, SSRF (review depth)

- Pydantic request/response models are used; 422 validation errors return structured `invalid_params` (`app/core/exceptions.py`).
- SQL access uses SQLAlchemy ORM/select; raw SQL `text("SELECT 1")`/`SELECT version()` appears only in health/diagnostics and metrics queries with no user input interpolated.
- Not exhaustively reviewed: every React rendering path for XSS, every outbound URL path for SSRF (for example BYOK provider URLs / custom provider config), file upload/download handling, and every service transaction boundary. These are marked as review gaps, not confirmed defects.

## 6. Secret handling, logging, error responses

- Secret assessment: SAFE LOCAL SERVER-SIDE CONFIGURATION (see `SECRET_EXPOSURE_ASSESSMENT.md`). No secret value was found in tracked files or the local `.next` output.
- Error handlers return generic 500 detail; `config.get_config_status()` returns only configured/absent status.
- `/health/db-diagnostics` requires auth and sanitizes DB URLs with `hide_password=True`; `/health`, `/health/live`, `/health/ready` are public but return no credentials.
- DB diagnostics `error_details` may include exception text; this endpoint requires `verify_metrics_auth`.

## 7. Quality findings summary

- Strong passing gates: frontend typecheck/lint/tests/build, backend mypy, CI-scoped flake8, pytest.
- Non-blocking quality debt: 961 full-style flake8 findings; one trailing-whitespace diff finding in a user-modified file; JS audit shows 9 low/moderate advisories; Python dependency audit not run locally.
- Latent contract defect: SSE event names disagree (see `AI_API_CONTRACT_AUDIT.md`, ID-02).
- Potential access UX defect: `/pricing`, `/faq`, `/changelog`, `/api-docs` are not public in `apps/web/proxy.ts` (ID-03).
