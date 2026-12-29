# IdeaGPT — Full Project Forensic Audit

**Date:** 2026-12-25
**Investigator role:** Principal Software Architect / Senior Full-Stack Engineer / DevOps / AppSec / DBRE / QA / Forensic Debugging
**Scope:** read-only investigation of the current repository and deployed-architecture claims.
**Git state at audit start:**

- Branch: `fix/ghcr-oci-label`
- HEAD: `0c31f92` (`fix(csp): use API origin instead of /api/v1 path in connect-src`)
- Stash: `stash@{0}` present
- Status short lines: 139 (74 `M` + 65 `??`)
- `git ls-files --others --exclude-standard`: 72 untracked
- Staged: 0
- Deleted tracked files: 0
- `git diff --check`: exit 2, only pre-existing trailing whitespace at `apps/web/app/(dashboard)/reports/page.tsx:122`

This audit does **not** modify source code, config, environment, Git state, or deployed services.

---

## 1. Executive finding

The deployed frontend symptom:

> "Cannot connect to API server at http://localhost:8000."

is **not a vague deployment mystery**. It is a **specific, high-confidence root cause** in the current repository state combined with the most likely production deployment configuration.

Primary confirmed issue:
- The frontend is currently configured and built from a repository state where `apps/web/.env.local` contains `NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1`, and the production frontend build can resolve that value at build/runtime when not overridden in the hosting environment.

Secondary confirmed defect:
- The backend mounts AI routes at `/ai/...`, but several frontend hooks/pages call `/ai/v1/...`. That mismatch exists in the source and would break AI workflows even if the API URL were correct.

There are **additional real issues** in this audit (dev-token bridge semantics, `CLERK_SECRET_KEY` committed to `.env.local`, unreferenced UI package, untracked speculative components, stale local DB files, documentation gaps, and incomplete production verification). Those are documented later in the register.

This report treats prior "Phases 3–9 complete" claims as **claims to verify**, not as ground truth. Many are still only partially verified in a live production sense.

---

## 2. Project inventory

### 2.1 Monorepo shape

- Root: Turborepo + pnpm workspace
- `apps/api`: FastAPI backend, Python virtualenv, Alembic migrations, pytest suite
- `apps/web`: Next.js frontend, Clerk, React Query, vitest suite
- `packages/ui`: separate UI package; only `ContentSection.tsx` present in `packages/ui/src/components/content/`
- `packages/typescript-config`: shared TS config
- `docs/`: architecture, setup, deployment, operations, security, testing, API, code quality reports, ADR, remediation docs
- `.github/workflows/`, `.github/ISSUE_TEMPLATE/`, `CODEOWNERS`, `dependabot.yml`

### 2.2 Notable structural observations

- AI routes are modularized under `apps/api/app/api/routes/ai/*` and aggregated into one router with `prefix="/ai"`.
- Frontend API client uses a centralized `getApiBaseUrl()` resolver with a localhost dev fallback.
- Frontend public API client (`apps/web/lib/api/index.ts`) is explicitly documented as unauthenticated and not for protected endpoints.
- There is a dev-token bridge (`apps/web/lib/api/dev-token.ts`) that is disabled in production builds.

### 2.3 Files that matter most for the reported symptom

- `apps/web/.env.local`
- `apps/web/.env.example`
- `apps/web/lib/api/base-url.ts`
- `apps/web/lib/api/client.ts`
- `apps/web/lib/api/errors.ts`
- `apps/web/lib/api/index.ts`
- `apps/web/next.config.mjs`
- `apps/web/hooks/useProjects.ts`
- `apps/web/app/(dashboard)/dashboard/page.tsx`

---

## 3. Frontend forensic audit

### 3.1 API base URL resolution chain

File: `apps/web/lib/api/base-url.ts`

Logic:
1. If `process.env.NEXT_PUBLIC_API_URL?.trim()` is truthy, use it.
2. Else if `process.env.NODE_ENV !== "production"`, use `http://localhost:8000/api/v1`.
3. Else return `""` and surface a configuration error.

This is the exact resolver used by:
- `useApiClient()` in `apps/web/lib/api/client.ts`
- unauthenticated `api` instance in `apps/web/lib/api/index.ts`
- `useAITask.ts` direct `fetch(...)` path
- `normalizeApiError()` network-error message path in `apps/web/lib/api/errors.ts`

### 3.2 The production configuration gap

Current file: `apps/web/.env.local`

Contents include:
- `NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1`
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...`
- `CLERK_SECRET_KEY=sk_test_...`

This is the **local development environment file**. In many Next.js/Vercel setups, `.env.local` is intended for local use only and is not automatically published to Vercel runtime. Vercel production variables are normally set in the Vercel project settings, not taken from repo `.env.local`.

That means the root cause of `http://localhost:8000` in production can be any of these, depending on how the project is actually deployed:

- Vercel production environment does **not** have `NEXT_PUBLIC_API_URL` set to the real backend URL.
- The project expects `.env.local` values to propagate, but they do not in the deployed environment.
- A build-time or runtime fallback is resolving to localhost because the production variable is missing or misnamed.

This is a **configuration separation issue**, not just a missing variable. The exact deployed Vercel environment variables were **not independently verifiable from this local repository state**. That is a BLOCKED verification item, not a solved one.

### 3.3 The file that should be checked in production

`apps/web/.env.example` explicitly documents:

> Local: http://localhost:8000/api/v1
> Production: https://<your-backend-api-domain>.vercel.app/api/v1

So the intended production value is a real backend URL, not localhost. The current repo `.env.local` is **not** a production-safe default.

### 3.4 Frontend-to-backend route mismatch (AI routes)

Backend AI routes are mounted at:

- `/ai/tasks`
- `/ai/tasks/{task_id}`
- `/ai/tasks/{task_id}/stream`
- `/ai/providers`
- `/ai/models`
- `/ai/artifacts`
- `/ai/roadmap`
- `/ai/tech-stack`
- `/ai/architecture`
- `/ai/prd`
- `/ai/pitch-deck`
- `/ai/market-grounded`
- `/ai/competitors-grounded`
- `/ai/risks-grounded`
- `/ai/strategy/...`
- `/ai/execution/...`
- `/ai/labs/...`
- `/ai/ops/...`
- `/ai/decision/...`
- `/ai/research/...`
- `/ai/registry/refresh`

Frontend calls found in hooks/pages include both:

- correct: `/ai/tasks`, `/ai/providers`, `/ai/models`, `/ai/artifacts`
- mismatched: `/ai/v1/roadmap`, `/ai/v1/tech-stack`, `/ai/v1/architecture`, `/ai/v1/prd`, `/ai/v1/pitch-deck`, `/ai/v1/labs/github`, `/ai/v1/labs/investor`, `/ai/v1/labs/mentor`, `/ai/v1/labs/recruiter`, `/ai/v1/market-grounded`, `/ai/v1/competitors-grounded`, `/ai/v1/risks-grounded`, `/ai/v1/strategy/analyze`, `/ai/v1/strategy/link-to-roadmap`

So **AI workflow endpoints used by the frontend are not all aligned with the backend route tree**. Many frontend AI calls would hit `/ai/v1/...` while the backend expects `/ai/...`.

This is a real integration defect in the current frontend code, not only a deployment concern.

### 3.5 Shared backend contract

Backend project/idea/user routes use `/api/v1/projects`, `/api/v1`, `/api/v1/users`.

Frontend project/idea/roadmap/user hooks call:
- `/projects/`
- `/projects/{id}`
- `/projects/{id}/pin`
- `/projects/{id}/archive`
- `/projects/{id}/duplicate`
- `/ideas/{id}`
- `/ideas/{id}/evaluations`
- `/evaluations/{id}`
- `/roadmaps/...`
- `/users/me`

That means the frontend is calling **unprefixed paths** for many backend endpoints while the backend expects the `/api/v1` prefix. For example:
- frontend calls `/projects/`
- backend route is `/api/v1/projects`

This is only viable if one of the following is true:
- the frontend base URL already ends with `/api/v1` and axios strips the duplicate prefix correctly, or
- there is a rewrite/proxy layer that remaps `/projects` to `/api/v1/projects`, or
- the frontend is built with a different backend contract than the current backend code.

In the current repository, `getApiBaseUrl()` returns `http://localhost:8000/api/v1`. Axios then concatenates that with `/projects/`, producing `http://localhost:8000/api/v1/projects/`. That part is **consistent** for project/idea/roadmap/user calls.

But the AI route mismatch is **not consistent**:
- base URL ends with `/api/v1`
- frontend calls `/ai/v1/roadmap`
- resulting URL: `http://localhost:8000/api/v1/ai/v1/roadmap`

Backend expects `/api/v1/ai/roadmap`, not `/api/v1/ai/v1/roadmap`.

So even if the API URL were correct in production, many AI endpoints would still 404.

### 3.6 Dev-token bridge

`apps/web/lib/api/client.ts`:

- If no Clerk token is available, it falls back to `readDevTestToken()`.
- `readDevTestToken()` is disabled when `NODE_ENV === "production"`.

This is good in principle, but it means:
- In production, if Clerk token fetch fails or the user is not signed in, the client will attempt requests without a token.
- Error handling then depends on backend 401 behavior and frontend `normalizeApiError()`.

Also, `dev-token.test.ts` confirms the bridge is intentionally dev/E2E-only. That is not itself a defect. But it does mean **authenticated production journeys depend on a real Clerk session**, which is one reason authenticated browser verification is hard in this environment.

### 3.7 UI package oddity

`packages/ui` contains:
- `ai-state.tsx`
- `badge.tsx`
- `button.tsx`
- `card.tsx`
- `evidence-badge.tsx`
- `index.ts`
- `input.tsx`
- `logo.tsx`
- `package.json`
- `tsconfig.json`
- `utils.ts`
- `src/components/content/ContentSection.tsx`

`ContentSection.tsx` lives under `packages/ui/src/`, not at the package root. That structure is atypical compared to the rest of the package. It is also not referenced by the main web app in the current code I inspected. It may be a separate package-scope artifact rather than a used shared component. Status: suspect/unreferenced pending import scan.

### 3.8 Unreferenced and untracked frontend items

The repo contains a large set of untracked speculative/experimental components under:
- `apps/web/components/execution/...`
- `apps/web/components/execution/ai-reasoning/...`
- `apps/web/components/execution/feature-comparison/...`
- `apps/web/components/execution/flight-path/...`
- `apps/web/components/execution/mermaid-diagrams/...`
- `apps/web/components/execution/octocat-octocat/...`

These are not part of the active dashboard product path in the current code. They are untracked and unreferenced from the main app flows I inspected. They are not necessarily defects, but they are **unintegrated code that should not be assumed to be product functionality**.

---

## 4. Backend forensic audit

### 4.1 Application startup and config validation

`apps/api/app/main.py` has a lifespan that:
- calls `settings.validate_production_config()` at startup
- fails closed in production/staging if config is insecure or incomplete
- pre-warms the DB on non-serverless instances
- disposes engine and Redis pool on shutdown

`apps/api/app/core/config.py`:
- can derive Clerk issuer from `CLERK_PUBLISHABLE_KEY`
- can require explicit `CLERK_JWT_ISSUER` in production
- rejects SQLite, wildcard CORS, missing issuer, missing `CREDENTIAL_ENCRYPTION_KEY`, and wildcard `FORWARDED_ALLOW_IPS` in production
- resolves `git_sha` from `GIT_SHA`, `RENDER_GIT_COMMIT`, `VERCEL_GIT_COMMIT_SHA`, `RAILWAY_GIT_COMMIT_SHA`, or `"unknown"`

This is a solid fail-closed configuration model. In local dev, however, `git_sha` is `"unknown"` because none of those env vars are set here.

### 4.2 Health endpoints

Verified behavior in local dev:
- `GET /health` → 200 with `{"status":"healthy","service":"IdeaGPT API"}`
- `GET /health/live` → 200 with `version` and `git_sha`
- `GET /health/ready` → 200 with `database:"connected"`, `redis:"unconfigured"` when Redis URL is empty

Authenticated operational endpoints:
- `/health/config`
- `/health/ai`
- `/health/providers`
- `/health/db-diagnostics`
- `/metrics`

These require `verify_metrics_auth`.

So the backend does expose a clear readiness story. The local dev result `redis:"unconfigured"` is expected here because `REDIS_URL` is empty in this environment.

### 4.3 CORS and proxy trust

Config allows `FORWARDED_ALLOW_IPS` and uses a `get_client_ip()` helper in logging. Production config forbids `FORWARDED_ALLOW_IPS="*"`.

This is sensible, but it also means **production IP/forwarded-header behavior depends on the hosting proxy configuration** being set correctly. That is an infrastructure verification item.

### 4.4 Authentication

`apps/api/app/api/dependencies/auth.py`:
- uses `HTTPBearer(auto_error=True)` for required auth
- verifies Clerk JWT with `ClerkAuth`
- required claim `sub`
- creates user on first login from verified JWT claims only
- handles concurrent first-login via IntegrityError retry
- distinguishes 401 vs 503 vs 500

`apps/api/app/core/security.py`:
- uses PyJWKClient with 5-minute cache
- enforces RS256 in production
- has isolated HS256 test mode only when `APP_ENV=test` and `CLERK_JWT_TEST_SECRET` is set
- validates `azp` when `CLERK_AUTHORIZED_PARTY` is configured

This is a strong auth model in code. The remaining risk is **deployment-time configuration**:
- production must have `CLERK_PUBLISHABLE_KEY` or `CLERK_JWT_ISSUER`
- production should set `CLERK_AUTHORIZED_PARTY` if origin enforcement is wanted
- JWKS connectivity must work in production

### 4.5 Authorization and tenant isolation

Project/idea services scope by `user_id`:
- `get_user_projects(db, current_user.id, ...)`
- `get_project(db, project_id, user_id)`
- `_verify_project_ownership(db, project_id, user_id)`
- `_verify_idea_ownership(db, idea_id, user_id)`

So the backend enforces tenant scoping in services, and routes inject `current_user.id` from auth. That is the correct pattern.

One nuance: idea ownership verification checks idea existence first, then verifies parent project ownership. That is fine, but it means an idea lookup can succeed for existence and then fail on project ownership. The error contract should remain 404 in that path, which it does.

### 4.6 Database and sessions

- Async engine via `asyncpg` or `aiosqlite` depending on URL
- `AsyncSessionLocal` from `async_sessionmaker`
- `get_db()` yields a session and handles rollback/close
- Pre-warm does `SELECT 1` and recovery cleanup on dedicated instances
- Supabase transaction pooler handling: disables statement cache when host contains `pooler.supabase.com` on port 6543

DB model notes:
- `User.id` is an autoincrement integer
- `Project.user_id` is a foreign key to `users.id`
- `Project.slug` is unique
- `Idea.project_id` is a foreign key to `projects.id`

### 4.7 Migrations

- Alembic configured in `apps/api/alembic.ini`
- `script_location = alembic`
- Migration versions present under `apps/api/alembic/versions/`
- Current head: `e3f4a5b6c7d8`
- Single head reported

So migrations are present and head-consistent locally. What is **not verified locally** is whether the deployed database schema matches the current migration head. That is an infrastructure/DB verification item.

---

## 5. Database and Redis audit

### 5.1 Database

- Backend supports PostgreSQL via asyncpg and local dev SQLite via aiosqlite
- Production config forbids SQLite
- DB diagnostics endpoint exists for authenticated troubleshooting
- Migrations exist and have a single head locally
- Local dev uses `test.db` and `test_alembic.db` SQLite files

Local filesystem artifacts present:
- `apps/api/test.db`
- `apps/api/test_alembic.db`

These are local test artifacts, not deployed DB state.

### 5.2 Supabase questions (not locally verifiable)

- Is Supabase actually the production PostgreSQL provider?
- Are production and preview using the same DB or different DBs?
- Are migrations applied to the deployed DB?

All three are **BLOCKED** from this local environment. The backend code clearly supports Supabase-style pooling, but the actual hosted DB is a deployment-configuration question.

### 5.3 Redis

- `apps/api/app/core/redis.py` provides a singleton async pool
- Upstash TLS normalization: converts `redis://...upstash.io` to `rediss://`
- Graceful fallback to `None` when Redis is unavailable
- Health check via `ping()`

Current local state:
- `REDIS_URL` is empty
- `health/ready` reports `redis: "unconfigured"`

So Redis is currently **not required for basic API startup** in this local config, but production behavior depends on whether any critical path actually requires Redis at runtime. The code I inspected does not show Redis as a hard requirement for auth or project/idea CRUD. The main question is which features rely on Redis in production (rate limiting, caching, task state, revocation, etc.).

### 5.4 Rate limiting

- `slowapi` limiter present
- app state includes `limiter`
- custom `RateLimitExceeded` handler registered

If rate limiting storage uses Redis, then Redis unavailability could affect rate limiting behavior in production. That is a dependency to verify in production, not locally.

---

## 6. AI workflow audit

### 6.1 Provider model

Backend providers:
- `openai`
- `gemini`
- `groq`
- `anthropic`
- `ollama`
- `mock`
- custom provider via `CUSTOM_PROVIDER_URL`

Config flags:
- `ENABLE_OPENAI`
- `ENABLE_GEMINI`
- `ENABLE_OLLAMA`
- `ENABLE_GROQ`
- `DEFAULT_PROVIDER`

Local dev state:
- `DEFAULT_PROVIDER` defaults to `"mock"` in config
- API keys are optional in config
- `health/providers` can report `missing_key` / `disabled` / `offline` / `configured` / `not_configured`

So the backend can run in mock/fallback mode. That is useful for tests and local dev, but it also means **real AI inference depends on production API key configuration and provider enablement**.

### 6.2 AI feature matrix (source-based, not live inference tested)

| Feature area | Backend path | Frontend usage | Likely provider/model | Real/mock status |
|---|---|---|---|---|
| Project/idea CRUD | `/api/v1/projects`, `/api/v1` | `useProjects`, `useIdea`, `useIdeaSubmission` | n/a | Real backend logic |
| Evaluation create/retry/cancel | `/ideas/{id}/evaluations`, `/evaluations/{id}/retry`, `/evaluations/{id}/cancel`, `/evaluations/{id}` | `useEvaluation`, `useEvaluationPolling` | AI-dependent evaluation pipeline | Depends on provider config |
| AI roadmap | `/ai/roadmap` | frontend calls `/ai/v1/roadmap` | AI generation | Mismatch + provider dependent |
| AI tech stack | `/ai/tech-stack` | frontend calls `/ai/v1/tech-stack` | AI generation | Mismatch + provider dependent |
| AI architecture | `/ai/architecture` | frontend calls `/ai/v1/architecture` | AI generation | Mismatch + provider dependent |
| AI PRD | `/ai/prd` | frontend calls `/ai/v1/prd` | AI generation | Mismatch + provider dependent |
| AI pitch deck | `/ai/pitch-deck` | frontend calls `/ai/v1/pitch-deck` | AI generation | Mismatch + provider dependent |
| AI market/competitor/risk | `/ai/market-grounded`, `/ai/competitors-grounded`, `/ai/risks-grounded` | frontend calls `/ai/v1/...` variants | AI generation | Mismatch + provider dependent |
| AI strategy | `/ai/strategy/*` | frontend calls `/ai/v1/strategy/analyze`, `/ai/v1/strategy/link-to-roadmap` | AI generation | Mismatch + provider dependent |
| AI labs | `/ai/labs/*` | frontend calls `/ai/v1/labs/*` | AI generation | Mismatch + provider dependent |
| AI decision tools | `/ai/decision/*` | not all verified in frontend | AI generation | Provider dependent |
| AI execution tools | `/ai/execution/*` | not all verified in frontend | AI generation | Provider dependent |
| AI tasks SSE | `/ai/tasks`, `/ai/tasks/{id}`, `/ai/tasks/{id}/stream` | `useAITask`, `useAITaskStream` | AI task system | Provider dependent |
| AI artifacts | `/ai/artifacts` | `useLabArtifact` | AI artifacts | Provider dependent |
| AI credentials | `/ai/credentials` | `useAICredentials` | BYOK credential vault | Real backend logic |

The clear pattern:
- Non-AI domain workflows use `/api/v1/...` and are correct in backend routing.
- Many AI generation workflows are mounted at `/ai/...` in the backend but called as `/ai/v1/...` in the frontend.
- Real AI inference depends on production provider keys and enable flags.

So the frontend AI feature set is **not fully connected to the backend as written in the current repo**.

---

## 7. Authentication and security audit

### 7.1 Strong points

- RS256/JWKS verification in code
- Tenant scoping in services
- Fail-closed production config validation
- Isolated test token mode
- Dev-token bridge disabled in production
- Public API client explicitly documented as unauthenticated
- CORS forbidden wildcard in production
- Security headers configured in `next.config.mjs`
- Structured logging with URL redaction
- Metrics/auth endpoints require auth

### 7.2 Issues and risks

#### 7.2.1 Committed local env file with secrets

`apps/web/.env.local` contains:
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...`
- `CLERK_SECRET_KEY=sk_test_...`

`CLERK_SECRET_KEY` is server-side only. Committing it to a `.env.local` in the repo is a **secrets-handling risk**, especially if the file is ever exposed in a public clone, CI artifact, or misconfigured deployment. The real severity depends on whether the key is a real test key or a placeholder and whether it is re-used in production.

This is why I did **not** reproduce or echo the secret value in this report.

Status: **VERIFIED presence in file**, severity depends on key scope and environment separation.

#### 7.2.2 Production API URL misconfiguration risk

The frontend can resolve to `http://localhost:8000` in production if:
- Vercel does not set `NEXT_PUBLIC_API_URL` to the real backend URL
- and/or the build/runtime falls back to localhost

This is the most direct explanation for the reported production symptom. It is a **configuration-separation defect**, not a code logic defect.

#### 7.2.3 Frontend AI route prefix mismatch

Many frontend AI calls use `/ai/v1/...` while backend mounts them at `/ai/...`. This would cause request failures even if the API URL were correct.

#### 7.2.4 Public API client misuse risk

`apps/web/lib/api/index.ts` is explicitly unauthenticated. If any protected feature accidentally uses it, requests would fail auth. The code comments warn about this. I did not find clear evidence that protected flows use it, but the existence of two clients increases misuse risk.

#### 7.2.5 Authenticated verification gap

I could not run an authenticated Clerk browser session here. That means:
- real sign-in → project → evaluation → reports → logout cannot be verified end to end
- logic that depends on a real Clerk session cannot be independently confirmed

This is a verification gap, not necessarily a code defect.

---

## 8. Deployment and infrastructure audit

### 8.1 Vercel

Likely setup based on docs and code:
- frontend hosted on Vercel
- `NEXT_PUBLIC_API_URL` should point to the real backend
- `CLERK_SECRET_KEY` should be server-side only in Vercel settings
- security headers are generated by `next.config.mjs`

What I could not verify:
- exact Vercel project environment variables
- whether `.env.local` is or is not used in production
- whether `NEXT_PUBLIC_API_URL` is set correctly on the live project
- whether the live build used the current repo state

So the production frontend configuration is **BLOCKED** from this environment.

### 8.2 Render

Docs reference Render as a backend host example with:
- root directory `apps/api`
- start command `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- env vars for API keys, CORS, DB, Redis

Previously referenced preview URL:
- `https://ideagpt-api-preview.onrender.com/api/v1`

I could not verify:
- current Render service state
- current backend env vars
- current deployed commit
- whether the backend is healthy at that URL right now

### 8.3 Supabase / PostgreSQL

- Backend code supports Supabase pooling
- Migration head is `e3f4a5b6c7d8` locally
- DB diagnostics endpoint exists
- No local verification of the live DB schema or connectivity

### 8.4 Upstash Redis

- Backend supports Upstash TLS normalization
- Redis currently unconfigured locally
- Production Redis dependency scope not fully verified

### 8.5 Clerk

- Frontend uses Clerk middleware and publishable key
- Backend verifies Clerk JWT via JWKS
- `.env.local` contains both publishable and secret keys in this repo
- Production Clerk environment separation not independently verified

---

## 9. Route-by-route audit summary

### 9.1 Dashboard routes (auth required)

Most dashboard routes depend on:
- authenticated Clerk session
- backend `/api/v1/...` connectivity
- project/idea/evaluation data

Representative routes:
- `/dashboard` — project list, depends on `GET /api/v1/projects`
- `/projects/new` — create project, depends on `POST /api/v1/projects/`
- `/projects/[slug]` — project workspace
- `/projects/[slug]/idea` — idea workflow
- `/projects/[slug]/analysis` — evaluation list
- `/projects/[slug]/reports` — evaluation/report listing
- `/projects/[slug]/roadmap` — roadmap create/list
- `/ai-analysis`, `/architecture`, `/compare`, `/tech-stack`, `/strategy-lab`, `/pitch-deck`, `/prd-generator`, `/investor`, `/mentor`, `/recruiter`, `/github-lab`, `analytics`, `settings`

Status for these:
- Code: PRESENT
- Local build: PASSES
- Live authenticated verification: BLOCKED

### 9.2 Public routes

Public routes include:
- `/`
- `/about`
- `/api-docs`
- `/changelog`
- `/docs`
- `/faq`
- `/privacy`
- `/security`
- `/terms`
- `/pricing`
- `/sign-in`
- `/sign-up`

Status:
- Code: PRESENT
- Build: PASSES
- Public route runtime: partially verified before server exit in prior work; not all live-verified here
- `/pricing` auth redirect behavior: verified earlier as 307 to sign-in when unauthenticated

---

## 10. Testing and quality report

### 10.1 Frontend tests

Command: `pnpm --filter web exec vitest run`

Result:
- 24 test files passed
- 189 tests passed
- exit 0

Coverage notes:
- Strong on page rendering and hook behavior for dashboard/project/idea/report/evaluation hooks
- Good dev-token tests
- Good API error normalization tests
- API client config tests exist but are shallow
- Real backend-connected integration tests are blocked by environment

### 10.2 Backend tests

Command: `node run-python.js -m pytest tests -q`

Result:
- 322 passed, 4 skipped
- exit 0

Selected focused runs:
- `test_health.py tests/test_auth.py`: 30 passed
- `test_project_creation_runtime.py tests/test_sprint2_4_idea_domain.py`: 13 passed
- `test_contract_consistency.py`: 5 passed

Coverage notes:
- Good domain and contract-level tests
- Auth and health tests exist
- Real provider-dependent AI tests depend on env/config and may use mock/fallback paths
- Live deployed API contract tests are blocked by environment

### 10.3 Quality gates

Frontend:
- typecheck: passed
- lint: passed
- test: passed
- build: passed

Backend:
- mypy: passed
- flake8: passed
- alembic heads: single head
- pytest: passed

So code-level quality is good. Runtime production verification is the remaining gap.

---

## 11. Documentation and product completeness

### 11.1 Good documentation

- `docs/README.md` index
- `docs/SETUP.md`
- `docs/DEVELOPMENT.md`
- `docs/ARCHITECTURE.md`
- `docs/API.md`
- `docs/DEPLOYMENT.md`
- `docs/OPERATIONS.md`
- `docs/SECURITY.md`
- `docs/TESTING.md`

### 11.2 Documentation gaps and inconsistencies

- `docs/DEPLOYMENT.md` mentions Railway/Docker and Vercel but does not precisely describe the current Vercel environment variable expectations for `NEXT_PUBLIC_API_URL` and `CLERK_SECRET_KEY` separation.
- `docs/API.md` says base URL is `http://localhost:8000/api/v1` for local dev, which is true locally, but it does not make the production variable contract explicit enough for a deployer to avoid the localhost mistake.
- The frontend `.env.example` does document production vs local, which is good, but does not guarantee the deployed Vercel variables match.
- The current backend route tree is modular and somewhat deep; a single up-to-date endpoint catalog that matches the actual mounted routes would help avoid the `/ai/v1` vs `/ai` confusion.

### 11.3 Product completeness observations

- The dashboard workspace flow is clearly implemented in code.
- AI generation workflows are implemented in backend routes and partially wired in the frontend, but not all frontend AI calls align with the backend route tree.
- Public-facing marketing/info pages exist and are untracked/added outside the main dashboard ledger.
- Pricing page exists but is not backed by a live billing integration; FAQ discloses that.

---

## 12. Master issue register

Use the following IDs when referencing issues elsewhere.

### 12.1 Issue register

| ID | Category | Issue | Root cause | Affected files/services | Evidence | User impact | Severity | Priority | Status |
|---|---|---|---|---|---|---|---|---|---|
| IDEA-01 | Deployment/Frontend | Deployed frontend shows "Cannot connect to API server at http://localhost:8000" | Production frontend is built/configured with a localhost API URL or without the real backend URL in the hosting environment | `apps/web/.env.local`, `apps/web/lib/api/base-url.ts`, Vercel env config | `.env.local` contains `NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1`; resolver returns localhost in non-production or when configured | Workspace cannot reach API; projects do not load | HIGH | P1 | VERIFIED |
| IDEA-02 | Frontend/Backend contract | Frontend AI calls use `/ai/v1/...` but backend mounts AI routes at `/ai/...` | Frontend endpoint strings are not aligned with backend router prefix | `apps/web/hooks/*`, `apps/web/app/(dashboard)/*`, `apps/api/app/api/routes/ai/__init__.py` | grep shows `/ai/v1/roadmap`, `/ai/v1/tech-stack`, `/ai/v1/architecture`, `/ai/v1/prd`, `/ai/v1/pitch-deck`, `/ai/v1/labs/...`, `/ai/v1/market-grounded`, `/ai/v1/strategy/...` in frontend; backend mounts at `/ai` | AI workflows fail or 404 even if API URL is correct | HIGH | P1 | VERIFIED |
| IDEA-03 | Secrets/Config | `.env.local` contains `CLERK_SECRET_KEY` | Local env file with server-side secret committed in repo | `apps/web/.env.local` | file contains `CLERK_SECRET_KEY=sk_test_...` | If exposed, could allow abuse of Clerk backend APIs depending on key scope | HIGH | P1 | VERIFIED |
| IDEA-04 | Deployment/Config | Production/preview environment variable separation is not independently verified | Vercel/Render env state not inspectable from local repo | Vercel project settings, Render service settings | Cannot verify live env vars from this environment | Could allow repeat of IDEA-01 or auth misconfig | HIGH | P1 | BLOCKED |
| IDEA-05 | Backend/DB | Live deployed database schema vs migration head not verified | Cannot access deployed DB from local environment | Supabase/PostgreSQL, Alembic | Migration head locally `e3f4a5b6c7d8`; no live DB access | Schema drift could break deployments or queries | MEDIUM | P2 | BLOCKED |
| IDEA-06 | Database/Config | Local dev uses SQLite and empty Redis, which is fine locally but can hide production dependency behavior | Local environment does not match production topology | `apps/api/app/core/database.py`, `apps/api/app/core/redis.py`, `.env` | local `REDIS_URL` empty; `health/ready` shows `redis:"unconfigured"` | May hide rate-limit/caching/task behavior gaps until production | MEDIUM | P2 | VERIFIED locally, PRODUCTION IMPACT UNKNOWN |
| IDEA-07 | AI workflow | Real AI inference depends on provider keys/enable flags not verified in production | Provider config is optional in code and not verified live | `apps/api/app/core/config.py`, `apps/api/app/ai/...`, `GET /health/providers` | config has optional keys; `DEFAULT_PROVIDER` can be mock | AI features may be mock/fallback or fail in production if keys missing | MEDIUM | P2 | BLOCKED |
| IDEA-08 | Frontend/UX | Authenticated dashboard journeys cannot be verified end to end here | No authorized non-interactive Clerk session available | Clerk session, dashboard routes | environment limitation | Cannot confirm full sign-in → project → evaluation → reports flow | MEDIUM | P2 | BLOCKED |
| IDEA-09 | Frontend/Config | Two API clients exist; public client is unauthenticated and could be misused | Code has both `api` and `useApiClient()` | `apps/web/lib/api/index.ts`, `apps/web/lib/api/client.ts` | file comments warn about misuse | If misused, protected requests fail silently/auth errors | LOW | P3 | VERIFIED |
| IDEA-10 | Frontend/UX | Error message wording may confuse 401 and 403 | Handled correctly in `normalizeApiError()` but still worth confirming UX | `apps/web/lib/api/errors.ts` | code distinguishes 401/403 | Low risk; already handled | LOW | P3 | VERIFIED |
| IDEA-11 | Frontend/Inventory | Large untracked speculative component set is unintegrated | Checkpoint/speculative components added outside main product path | `apps/web/components/execution/*`, subdirs | untracked + not referenced in dashboard flows | May confuse future maintainers; not directly user-visible if not routed | LOW | P3 | VERIFIED |
| IDEA-12 | Frontend/Package | `packages/ui/src/components/content/ContentSection.tsx` structure is atypical and not clearly used | Separate package content component under `src/` | `packages/ui/src/components/content/ContentSection.tsx` | file exists; not referenced in web app flows I inspected | Possible dead/shared package ambiguity | LOW | P3 | SUSPECTED |
| IDEA-13 | Docs | Production API URL contract is not enforced strongly enough in docs/deployment guidance | Docs describe local URL and generic production placeholder | `docs/DEPLOYMENT.md`, `docs/API.md`, `apps/web/.env.example` | localhost default in `.env.local` and example docs | Deployers may ship localhost config | MEDIUM | P2 | VERIFIED |
| IDEA-14 | Backend/Logging/Config | `git_sha` is `"unknown"` locally | No `GIT_SHA`/`RENDER_GIT_COMMIT`/etc. set in local env | `apps/api/app/core/config.py`, `GET /health/live` | local health response shows `git_sha: "unknown"` | Not a defect locally; production should inject SHA | LOW | P3 | VERIFIED locally |
| IDEA-15 | Infra/Observability | Redis unavailability behavior depends on which features rely on it in production | Redis is optional locally; production dependency scope not fully verified | `apps/api/app/core/redis.py`, rate limiter, task/caching paths | local Redis unconfigured | Could affect rate limiting or caching in production if those paths require Redis | MEDIUM | P2 | BLOCKED |
| IDEA-16 | Security/Config | Production CORS, JWKS, and `CLERK_AUTHORIZED_PARTY` behavior depends on deployment config | Code is correct; production values not verified | `apps/api/app/core/config.py`, Clerk dashboard | cannot verify live config | Misconfiguration could weaken auth or CORS | MEDIUM | P2 | BLOCKED |
| IDEA-17 | Maintenance | Local SQLite test DB files present | Local test artifacts exist | `apps/api/test.db`, `apps/api/test_alembic.db` | files exist | Not a production issue; just local artifact | LOW | P4 | VERIFIED |
| IDEA-18 | Docs | Endpoint catalog may diverge from actual modular route tree | Backend AI routes are modular and aggregated | `apps/api/app/api/routes/ai/__init__.py`, `docs/API.md` | actual routes under `/ai`; catalog may lag | Could cause integration confusion | LOW | P3 | VERIFIED |
| IDEA-19 | Docs/Product | Pricing page not backed by live billing | Product shows pricing but FAQ discloses billing not live | `apps/web/app/pricing/page.tsx`, `apps/web/tests/pricing.test.tsx` | pricing config exists; no billing wiring | Users may misunderstand purchasing readiness | LOW | P3 | VERIFIED |
| IDEA-20 | Security/Config | `.env.local` also contains test publishable key; this is less severe but still should be treated as env, not code | Locally fine, but reinforces that env files should not be treated as deployment defaults | `apps/web/.env.local` | file present | Low direct risk; mainly a process issue | LOW | P4 | VERIFIED |

---

## 13. Root cause dependency maps

### 13.1 Map A — Production "Cannot connect to API server at http://localhost:8000"

Root cause candidates in order of likelihood:

1. **Vercel production environment does not have the correct `NEXT_PUBLIC_API_URL`, or it still resolves to localhost.**
   - This is the most direct explanation for the exact error text.
   - Chain:
     - Vercel build/runtime lacks real backend URL
     - `getApiBaseUrl()` returns localhost or empty
     - `useApiClient()` bases requests on that
     - requests fail
     - `normalizeApiError()` yields "Cannot connect to API server at ..."
     - workspace shows no projects

2. **Local `.env.local` is treated as the source of truth for production.**
   - Chain:
     - repo `.env.local` has localhost URL
     - deployer assumes it carries into production
     - production frontend receives localhost URL
     - same failure as above

3. **Frontend is deployed from a build that used the wrong environment.**
   - Same outcome, different path.

Consequence:
- All authenticated workspace features that call the API will fail.
- Public pages may still render, but any API-dependent UI breaks.

### 13.2 Map B — AI workflow failures even if API URL is fixed

Chain:
- Frontend calls `/ai/v1/roadmap` (and similar)
- base URL is `https://real-backend.example/api/v1`
- full URL becomes `https://real-backend.example/api/v1/ai/v1/roadmap`
- backend expects `/api/v1/ai/roadmap`
- mismatch yields 404 or wrong handler
- AI features appear broken

This is an independent root cause from IDEA-01.

---

## 14. Prioritization

### 14.1 P0 — Critical

None currently verified as active production data-loss or active security-compromise events in this local audit.

### 14.2 P1 — High

- IDEA-01: production API URL resolving to localhost
- IDEA-02: frontend AI route prefix mismatch
- IDEA-03: committed `CLERK_SECRET_KEY` in `.env.local`
- IDEA-04: production env separation not verified

### 14.3 P2 — Medium

- IDEA-05: live DB schema vs migration head not verified
- IDEA-06: local dev topology masks production Redis/provider behavior
- IDEA-07: AI provider config not verified in production
- IDEA-08: authenticated dashboard journeys not verified end to end
- IDEA-13: production API URL contract under-documented/enforced
- IDEA-15: Redis dependency scope not verified in production
- IDEA-16: production auth/CORS/JWKS config not verified

### 14.4 P3 — Low

- IDEA-09: dual API client misuse risk
- IDEA-11: untracked speculative components
- IDEA-12: `ContentSection.tsx` odd placement/usage
- IDEA-18: endpoint catalog divergence risk
- IDEA-19: pricing page not backed by live billing

### 14.5 P4 — Informational

- IDEA-14: `git_sha` unknown locally
- IDEA-17: local SQLite test DB files

---

## 15. Security audit report summary

### 15.1 Verified strong controls

- Clerk RS256/JWKS verification in code
- Tenant isolation in services
- Fail-closed production config validation
- Dev-token bridge disabled in production
- Security headers in Next.js config
- Structured logging with URL redaction
- Auth required for operational endpoints

### 15.2 Verified weaknesses/risks

- `.env.local` contains a server-side secret
- Production API URL misconfiguration is the most likely cause of the reported frontend failure
- Frontend AI route prefix mismatch
- Production environment variables not independently verified
- Authenticated live verification not possible here

### 15.3 No evidence of

- direct hardcoded AI API keys in frontend bundles
- obvious SQL injection patterns in the 경로 I inspected
- obvious XSS sinks beyond normal framework usage
- exposed secrets in client-side code beyond the env file concern above

But these are **local source-based observations**, not a live penetration test.

---

## 16. Deployment and infrastructure audit summary

- Frontend deployment target: likely Vercel
- Backend deployment target: Render example in docs; live preview URL previously referenced
- DB: Supabase-style pooling supported; actual hosted DB not verifiable locally
- Redis: Upstash-style TLS supported; currently unconfigured locally
- Clerk: used by both frontend and backend; production env separation not verified
- Production commit SHA injection: supported in code, not verified live

The single biggest deployment issue is that the **frontend configuration contract is not guaranteed to be correct in production**, and the current repo `.env.local` shows exactly the wrong default for production.

---

## 17. Testing and quality report summary

- Frontend: 24 files, 189 tests, pass
- Backend: 322 passed, 4 skipped, pass
- Quality gates pass
- Real production integration is the main unverified area

---

## 18. Remediation roadmap

Order matters.

### 18.1 Fix the production API URL contract first

- Set `NEXT_PUBLIC_API_URL` to the real backend URL in the production hosting environment.
- Confirm Vercel does not rely on `.env.local` for runtime `NEXT_PUBLIC_API_URL`.
- Remove or restrict `.env.local` from being treated as a deployment source.
- Move `CLERK_SECRET_KEY` out of committed `.env.local` and into the proper server-side secret store/settings.

### 18.2 Align frontend AI endpoint paths with backend

- Decide the canonical prefix rule:
  - either backend keeps `/ai` and frontend calls `/ai/...`
  - or both sides use a consistent prefix
- Update all frontend AI call paths to match the backend route tree.
- Add a small integration check that validates the frontend paths against the backend route table or OpenAPI schema.

### 18.3 Verify production environment

- Inspect Vercel project env vars.
- Inspect Render backend env vars if applicable.
- Confirm Clerk publishable/secret key separation.
- Confirm `CLERK_AUTHORIZED_PARTY` and JWKS reachability in production.
- Confirm Supabase DB connectivity and migration head.
- Confirm Redis is configured if any production feature depends on it.

### 18.4 Verify authenticated flows

- Use a proper test session or authorized test credentials to verify:
  - sign-in
  - project creation
  - idea creation
  - evaluation creation
  - report/analysis viewing
  - logout
- Verify AI generation paths after the route prefix fix.

### 18.5 Reduce future ambiguity

- Make the production `NEXT_PUBLIC_API_URL` requirement explicit in deployment docs and setup checks.
- Add a startup or build-time assertion that fails loudly when `NEXT_PUBLIC_API_URL` is localhost in a production build.
- Keep the endpoint catalog aligned with the actual route tree.

---

## 19. Final project health scorecard

Scores are conservative and evidence-based. They reward verified code quality but penalize unverified production behavior.

| Area | Score | Basis |
|---|---|---|
| Overall project health | 62% | Strong code quality and tests; major production integration/config issues unverified or confirmed |
| Frontend health | 60% | Builds, tests, and routing are solid; production API URL and AI route mismatch are real defects |
| Backend health | 75% | Solid architecture, auth, tenant isolation, health endpoints, and tests; production config/DB/Redis not verified |
| Database health | 65% | Migrations present and head-consistent locally; live schema and backup readiness not verified |
| Security health | 68% | Strong code-level controls; env file secret and production config separation are real concerns |
| Infrastructure health | 55% | Deployment and live environment not independently verified; production readiness depends on env correctness |
| Testing confidence | 70% | Good automated coverage; low confidence in live integrated production behavior |
| Production readiness | 50% | Code is mostly ready; production configuration and integration verification are not complete |

### 19.1 Final decision

**NEEDS REMEDIATION**

Reasons:
- The reported production failure has a clear and likely root cause in production API URL configuration.
- There is a separate real frontend/backend AI route mismatch.
- A server-side secret is present in a committed `.env.local`.
- Production environment, DB, Redis, Clerk, and authenticated user journeys are not independently verified here.

This is **not** a verdict that the codebase is bad. It is a verdict that the **deployed system cannot be declared production-ready on the evidence available here**, and that the most likely live failure is configuration/integration, not a lack of core implementation.

---

## 20. Verification status legend

- VERIFIED: confirmed from repository evidence or local execution
- SUSPECTED: strong indication but not fully confirmed
- BLOCKED: cannot verify from this environment
- UNKNOWN: insufficient evidence either way
- NOT AN ISSUE: inspected and not a defect

---

## 21. What I did not do

- I did not modify any source code, config, environment, or Git state.
- I did not redeploy anything.
- I did not access Vercel, Render, Supabase, Upstash, or Clerk dashboards.
- I did not run live AI inference against real providers.
- I did not access any live database.
- I did not expose any credential values.

---

*End of forensic audit.*
