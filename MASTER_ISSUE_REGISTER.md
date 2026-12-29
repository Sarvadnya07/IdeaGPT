# IdeaGPT — Master Issue Register

**Date:** 2026-12-25
**Audit scope:** read-only forensic investigation of current repository state and deployment claims.
**Git state at audit start:** branch `fix/ghcr-oci-label`, HEAD `0c31f92`, stash `stash@{0}` present, 0 staged, 0 deletions, 74 modified tracked, 72 untracked.

---

## 1. How to read this register

Each issue has:
- unique ID
- category
- short issue description
- root cause
- affected files/services
- evidence
- user impact
- severity
- priority
- status
- detailed answers to:
  - what is wrong
  - where it is happening
  - why it is happening
  - underlying root cause
  - triggering conditions
  - dependent components
  - consequence if unresolved
  - user effect
  - safe reproduction
  - recommended correction
  - post-fix verification
  - supporting evidence

Severity:
- CRITICAL
- HIGH
- MEDIUM
- LOW
- INFORMATIONAL

Status:
- VERIFIED
- SUSPECTED
- BLOCKED
- UNKNOWN
- NOT AN ISSUE

---

## 2. Issue register

| ID | Category | Issue | Root cause | Affected files/services | Evidence | User impact | Severity | Priority | Status |
|---|---|---|---|---|---|---|---|---|---|
| IDEA-01 | Deployment/Frontend | Deployed frontend shows "Cannot connect to API server at http://localhost:8000" | Production frontend resolves to localhost API URL or has no real backend URL configured | `apps/web/.env.local`, `apps/web/lib/api/base-url.ts`, Vercel env config | `.env.local` contains `NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1`; resolver uses configured value or localhost fallback | Workspace cannot reach API; projects do not load | HIGH | P1 | VERIFIED |
| IDEA-02 | Frontend/Backend contract | Frontend AI calls use `/ai/v1/...` but backend mounts AI routes at `/ai/...` | Frontend AI endpoint strings do not match backend router prefix | `apps/web/hooks/*`, `apps/web/app/(dashboard)/*`, `apps/api/app/api/routes/ai/__init__.py` | frontend grep shows `/ai/v1/roadmap`, `/ai/v1/tech-stack`, `/ai/v1/architecture`, `/ai/v1/prd`, `/ai/v1/pitch-deck`, `/ai/v1/labs/...`, `/ai/v1/market-grounded`, `/ai/v1/strategy/...`; backend mounts at `/ai` | AI workflows fail/404 even if API URL is correct | HIGH | P1 | VERIFIED |
| IDEA-03 | Secrets/Config | `.env.local` contains `CLERK_SECRET_KEY` | Local env file with server-side secret committed in repo | `apps/web/.env.local` | file contains `CLERK_SECRET_KEY=sk_test_...` | If exposed, could allow abuse of Clerk backend capabilities depending on key scope | HIGH | P1 | VERIFIED |
| IDEA-04 | Deployment/Config | Production/preview environment variable separation is not independently verified | Vercel/Render env state not inspectable from local repo | Vercel project settings, Render service settings | cannot verify live env vars from this environment | Could allow repeat of IDEA-01 or auth misconfig | HIGH | P1 | BLOCKED |
| IDEA-05 | Backend/DB | Live deployed database schema vs migration head not verified | Cannot access deployed DB from local environment | Supabase/PostgreSQL, Alembic | migration head locally `e3f4a5b6c7d8`; no live DB access | Schema drift could break deployments or queries | MEDIUM | P2 | BLOCKED |
| IDEA-06 | Database/Config | Local dev uses SQLite and empty Redis, which can hide production dependency behavior | Local environment does not match production topology | `apps/api/app/core/database.py`, `apps/api/app/core/redis.py`, `.env` | local `REDIS_URL` empty; `health/ready` shows `redis:"unconfigured"` | May hide rate-limit/caching/task behavior gaps until production | MEDIUM | P2 | VERIFIED locally, PRODUCTION IMPACT UNKNOWN |
| IDEA-07 | AI workflow | Real AI inference depends on provider keys/enable flags not verified in production | Provider config is optional in code and not verified live | `apps/api/app/core/config.py`, `apps/api/app/ai/...`, `GET /health/providers` | config has optional keys; `DEFAULT_PROVIDER` can be mock | AI features may be mock/fallback or fail in production if keys missing | MEDIUM | P2 | BLOCKED |
| IDEA-08 | Frontend/UX | Authenticated dashboard journeys cannot be verified end to end here | No authorized non-interactive Clerk session available | Clerk session, dashboard routes | environment limitation | Cannot confirm full sign-in → project → evaluation → reports flow | MEDIUM | P2 | BLOCKED |
| IDEA-09 | Frontend/Config | Two API clients exist; public client is unauthenticated and could be misused | Code has both `api` and `useApiClient()` | `apps/web/lib/api/index.ts`, `apps/web/lib/api/client.ts` | file comments warn about misuse | If misused, protected requests fail/auth errors | LOW | P3 | VERIFIED |
| IDEA-10 | Frontend/UX | Error message wording could confuse 401 and 403 if not careful | Already handled in `normalizeApiError()` but worth confirming UX | `apps/web/lib/api/errors.ts` | code distinguishes 401/403 | Low risk; already handled | LOW | P3 | VERIFIED |
| IDEA-11 | Frontend/Inventory | Large untracked speculative component set is unintegrated | Checkpoint/speculative components added outside main product path | `apps/web/components/execution/*`, subdirs | untracked + not referenced in dashboard flows | May confuse future maintainers; not user-visible if not routed | LOW | P3 | VERIFIED |
| IDEA-12 | Frontend/Package | `packages/ui/src/components/content/ContentSection.tsx` structure is atypical and not clearly used | Separate package content component under `src/` | `packages/ui/src/components/content/ContentSection.tsx` | file exists; not referenced in web app flows I inspected | Possible dead/shared package ambiguity | LOW | P3 | SUSPECTED |
| IDEA-13 | Docs | Production API URL contract is not enforced strongly enough in docs/deployment guidance | Docs describe local URL and generic production placeholder | `docs/DEPLOYMENT.md`, `docs/API.md`, `apps/web/.env.example` | localhost default in `.env.local` and example docs | Deployers may ship localhost config | MEDIUM | P2 | VERIFIED |
| IDEA-14 | Backend/Logging/Config | `git_sha` is `"unknown"` locally | No `GIT_SHA`/`RENDER_GIT_COMMIT`/etc. set in local env | `apps/api/app/core/config.py`, `GET /health/live` | local health response shows `git_sha: "unknown"` | Not a defect locally; production should inject SHA | LOW | P3 | VERIFIED locally |
| IDEA-15 | Infra/Observability | Redis unavailability behavior depends on which features rely on it in production | Redis is optional locally; production dependency scope not fully verified | `apps/api/app/core/redis.py`, rate limiter, task/caching paths | local Redis unconfigured | Could affect rate limiting or caching in production if those paths require Redis | MEDIUM | P2 | BLOCKED |
| IDEA-16 | Security/Config | Production CORS, JWKS, and `CLERK_AUTHORIZED_PARTY` behavior depends on deployment config | Code is correct; production values not verified | `apps/api/app/core/config.py`, Clerk dashboard | cannot verify live config | Misconfiguration could weaken auth or CORS | MEDIUM | P2 | BLOCKED |
| IDEA-17 | Maintenance | Local SQLite test DB files present | Local test artifacts exist | `apps/api/test.db`, `apps/api/test_alembic.db` | files exist | Not a production issue; just local artifact | LOW | P4 | VERIFIED |
| IDEA-18 | Docs | Endpoint catalog may diverge from actual modular route tree | Backend AI routes are modular and aggregated | `apps/api/app/api/routes/ai/__init__.py`, `docs/API.md` | actual routes under `/ai`; catalog may lag | Could cause integration confusion | LOW | P3 | VERIFIED |
| IDEA-19 | Docs/Product | Pricing page not backed by live billing | Product shows pricing but FAQ discloses billing not live | `apps/web/app/pricing/page.tsx`, `apps/web/tests/pricing.test.tsx` | pricing config exists; no billing wiring | Users may misunderstand purchasing readiness | LOW | P3 | VERIFIED |
| IDEA-20 | Security/Config | `.env.local` also contains test publishable key; should be treated as env, not code default | Locally fine, but reinforces that env files should not be treated as deployment defaults | `apps/web/.env.local` | file present | Low direct risk; mainly a process issue | LOW | P4 | VERIFIED |

---

## 3. Detailed issue write-ups

### IDEA-01

1. **What is wrong?** Deployed users see "Cannot connect to API server at http://localhost:8000".
2. **Where?** Frontend API client and error normalization.
3. **Why?** The frontend is resolving API base URL to localhost or to an empty URL in production.
4. **Root cause?** Either Vercel does not have the correct `NEXT_PUBLIC_API_URL`, or the project is relying on `.env.local` in a way that does not carry into production, or the build used the wrong environment.
5. **Trigger conditions?** Deployed frontend build without a real backend URL in the hosting environment.
6. **Dependents?** Every API-dependent frontend feature: projects, ideas, evaluations, reports, AI features.
7. **If unresolved?** Core workspace functionality is unusable in production.
8. **User effect?** Users cannot load projects, create ideas, run evaluations, or view reports.
9. **Safe reproduction?** Inspect Vercel project environment variables and the built frontend's effective `NEXT_PUBLIC_API_URL` value; compare to `apps/web/.env.local`.
10. **Recommended correction?** Set production `NEXT_PUBLIC_API_URL` to the real backend URL and stop treating `.env.local` as a production source. Add a build/runtime assertion that fails loudly if the production URL is localhost.
11. **Post-fix verification?** Load the deployed frontend and confirm the API base URL is the real backend, then verify a project list request succeeds.
12. **Evidence?** `apps/web/.env.local` contains `NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1`; `apps/web/lib/api/base-url.ts` resolves from `process.env.NEXT_PUBLIC_API_URL` and falls back to localhost in non-production.

### IDEA-02

1. **What is wrong?** Many frontend AI calls use `/ai/v1/...` while the backend mounts AI routes at `/ai/...`.
2. **Where?** Frontend hooks and pages that call AI endpoints, and the backend AI router.
3. **Why?** Frontend endpoint strings were written with an extra `/v1` segment that does not match the backend route prefix.
4. **Root cause?** Frontend and backend route conventions diverged.
5. **Trigger conditions?** Any AI generation workflow that uses one of the mismatched endpoints.
6. **Dependents?** AI roadmap, tech-stack, architecture, PRD, pitch-deck, market/competitor/risk, strategy, labs, and related frontend pages/hooks.
7. **If unresolved?** AI features can fail or hit the wrong handler even if the API URL is correct.
8. **User effect?** AI generation flows appear broken.
9. **Safe reproduction?** Compare frontend API call strings against backend route definitions; call one mismatched endpoint and observe a mismatch/404 in a controlled test.
10. **Recommended correction?** Make frontend AI endpoint paths match the backend route tree exactly.
11. **Post-fix verification?** Call each AI workflow path in a test environment and confirm it resolves to the intended backend handler.
12. **Evidence?** Frontend source uses `/ai/v1/roadmap`, `/ai/v1/tech-stack`, `/ai/v1/architecture`, `/ai/v1/prd`, `/ai/v1/pitch-deck`, `/ai/v1/labs/...`, `/ai/v1/market-grounded`, `/ai/v1/strategy/...`; backend AI router mounts at `prefix="/ai"`.

### IDEA-03

1. **What is wrong?** `.env.local` contains `CLERK_SECRET_KEY`.
2. **Where?** `apps/web/.env.local`.
3. **Why?** A server-side secret is present in a file that should be treated as local environment config, not a deployment default.
4. **Root cause?** Env file handling and secret storage process issue.
5. **Trigger conditions?** Any situation where `.env.local` is shared, committed, or exposed.
6. **Dependents?** Clerk backend operations that accept the secret key.
7. **If unresolved?** Potential credential exposure risk if the file leaves the local environment.
8. **User effect?** Indirect; depends on key scope and exposure path.
9. **Safe reproduction?** Inspect `apps/web/.env.local`.
10. **Recommended correction?** Remove `CLERK_SECRET_KEY` from committed `.env.local` and store it only in the proper server-side secret configuration for each environment.
11. **Post-fix verification?** Confirm the file no longer contains the secret and that the backend still has the secret through the correct environment channel.
12. **Evidence?** `apps/web/.env.local` contains `CLERK_SECRET_KEY=sk_test_...`.

### IDEA-04

1. **What is wrong?** Production/preview environment variable separation is not independently verified.
2. **Where?** Vercel and Render configuration.
3. **Why?** The live hosting environment cannot be inspected from the local repository.
4. **Root cause?** Access limitation, not code defect.
5. **Trigger conditions?** Any deployment relying on env vars that may be missing or wrong.
6. **Dependents?** Frontend API URL, Clerk keys, backend keys, DB URL, Redis URL.
7. **If unresolved?** Configuration errors can go undetected until users hit them.
8. **User effect?** Could cause API connectivity, auth, or AI failures in production.
9. **Safe reproduction?** Inspect hosting provider environment settings directly.
10. **Recommended correction?** Verify and document the exact production environment variables for Vercel and Render.
11. **Post-fix verification?** Confirm production frontend gets the correct API URL and backend gets correct keys/DB/Redis.
12. **Evidence?** This environment cannot access Vercel/Render dashboards.

### IDEA-05

1. **What is wrong?** Live deployed database schema vs migration head is not verified.
2. **Where?** Production/preview PostgreSQL.
3. **Why?** The deployed database is not accessible from this environment.
4. **Root cause?** Access limitation.
5. **Trigger conditions?** Any deployment where migrations may be missing or out of sync.
6. **Dependents?** All DB-backed features.
7. **If unresolved?** Schema drift could cause runtime errors or failed deployments.
8. **User effect?** Possible feature failures or migration failures at deploy time.
9. **Safe reproduction?** Compare deployed DB schema with current Alembic head.
10. **Recommended correction?** Run `alembic current` and schema comparison against the deployed DB in a safe way.
11. **Post-fix verification?** Confirm deployed schema matches the current head.
12. **Evidence?** Local head is `e3f4a5b6c7d8`; live DB not reachable here.

### IDEA-06

1. **What is wrong?** Local dev uses SQLite and empty Redis, which can hide production dependency behavior.
2. **Where?** Local backend config and runtime.
3. **Why?** Local environment does not match production topology.
4. **Root cause?** Environment difference, not a defect by itself.
5. **Trigger conditions?** Features that depend on PostgreSQL-specific behavior or Redis at runtime.
6. **Dependents?** DB-dependent queries, rate limiter, caching, task state, revocation.
7. **If unresolved?** Some production behaviors may only surface after deployment.
8. **User effect?** Possible production-only failures or degraded features.
9. **Safe reproduction?** Compare local runtime behavior with production topology.
10. **Recommended correction?** Ensure critical production paths are tested against the real stack or a close approximation.
11. **Post-fix verification?** Confirm Redis/PostgreSQL-dependent features behave correctly in production-like config.
12. **Evidence?** Local `REDIS_URL` empty; `health/ready` shows `redis:"unconfigured"`; local DB can be SQLite.

### IDEA-07

1. **What is wrong?** Real AI inference depends on provider keys/enable flags not verified in production.
2. **Where?** Backend AI provider config and health endpoints.
3. **Why?** Provider keys are optional in config and enable flags can be off.
4. **Root cause?** AI features are gated by configuration that is not verified live.
5. **Trigger conditions?** Any AI generation workflow in production.
6. **Dependents?** All AI generation features.
7. **If unresolved?** AI features may be mock/fallback or fail in production.
8. **User effect?** Users may get placeholder/fallback output or errors.
9. **Safe reproduction?** Inspect production provider config and health.
10. **Recommended correction?** Verify production AI provider keys and enable flags, and confirm intended provider is active.
11. **Post-fix verification?** Run a real AI workflow in production and confirm non-mock behavior where intended.
12. **Evidence?** `DEFAULT_PROVIDER` can be mock; config has optional API keys; `GET /health/providers` reports availability by config.

### IDEA-08

1. **What is wrong?** Authenticated dashboard journeys cannot be verified end to end here.
2. **Where?** Clerk-authenticated dashboard flows.
3. **Why?** No authorized non-interactive Clerk session is available in this environment.
4. **Root cause?** Access limitation.
5. **Trigger conditions?** Any full user journey test.
6. **Dependents?** Sign-in, project creation, idea creation, evaluation, reports, logout.
7. **If unresolved?** Real user flow integrity remains unverified.
8. **User effect?** Cannot confirm the main product journey works end to end.
9. **Safe reproduction?** Use a proper test session or authorized test credentials.
10. **Recommended correction?** Run an authorized end-to-end verification of the core dashboard journey.
11. **Post-fix verification?** Confirm each step succeeds with a real session.
12. **Evidence?** Environment limitation; authenticated browser verification blocked.

### IDEA-09

1. **What is wrong?** Two API clients exist; public client is unauthenticated and could be misused.
2. **Where?** `apps/web/lib/api/index.ts` and `apps/web/lib/api/client.ts`.
3. **Why?** The codebase has both an unauthenticated base client and an authenticated hook-based client.
4. **Root cause?** Design choice with misuse risk.
5. **Trigger conditions?** Any protected request accidentally using the public client.
6. **Dependents?** Any component using `api` directly.
7. **If unresolved?** Accidental misuse could cause auth failures.
8. **User effect?** Potential confusing failures on protected actions.
9. **Safe reproduction?** Grep for direct `api` usage in protected flows.
10. **Recommended correction?** Keep the warning prominent and prefer `useApiClient()` for protected endpoints.
11. **Post-fix verification?** Confirm protected flows use the authenticated client.
12. **Evidence?** `apps/web/lib/api/index.ts` explicitly warns it does not attach a Clerk token; `useApiClient()` exists for authenticated use.

### IDEA-10

1. **What is wrong?** Error message wording could confuse 401 and 403 if not careful.
2. **Where?** `apps/web/lib/api/errors.ts`.
3. **Why?** Auth errors and authorization denials should not be conflated.
4. **Root cause?** UX clarity risk.
5. **Trigger conditions?** Any 401 or 403 response.
6. **Dependents?** All API error handling.
7. **If unresolved?** Users might be told to sign in again when the real issue is access denial.
8. **User effect?** Possible user confusion.
9. **Safe reproduction?** Trigger a 403 and confirm the message does not say "sign in again".
10. **Recommended correction?** Keep the current distinction and verify messages in tests.
11. **Post-fix verification?** Confirm 401 and 403 messages remain distinct.
12. **Evidence?** `normalizeApiError()` maps 401 to "sign in again" and 403 to "do not have access".

### IDEA-11

1. **What is wrong?** Large untracked speculative component set is unintegrated.
2. **Where?** `apps/web/components/execution/*` and subdirectories.
3. **Why?** These components are untracked and not part of main dashboard flows.
4. **Root cause?** Codebase accumulated speculative/experimental components outside the active product path.
5. **Trigger conditions?** Future maintenance or search for active components.
6. **Dependents?** None in the main product flows I inspected.
7. **If unresolved?** Can confuse maintainers and inflate codebase size.
8. **User effect?** None directly if not routed.
9. **Safe reproduction?** Inspect untracked component tree.
10. **Recommended correction?** Decide whether to integrate, archive, or remove them in a separate authorized action.
11. **Post-fix verification?** Confirm the active route tree no longer references any unintended components.
12. **Evidence?** These components are untracked and unreferenced in dashboard flows I inspected.

### IDEA-12

1. **What is wrong?** `packages/ui/src/components/content/ContentSection.tsx` structure is atypical and not clearly used.
2. **Where?** `packages/ui/src/components/content/ContentSection.tsx`.
3. **Why?** It lives under `src/` and is not clearly referenced in the web app flows I inspected.
4. **Root cause?** Possible shared-package ambiguity or unused artifact.
5. **Trigger conditions?** Any code search for shared UI components.
6. **Dependents?** Unknown; not referenced in web app flows I inspected.
7. **If unresolved?** May be dead code or a mislocated shared component.
8. **User effect?** None directly.
9. **Safe reproduction?** Search for imports of `ContentSection` across the repo.
10. **Recommended correction?** Determine whether it is used; if not, reclassify or remove in a separate action.
11. **Post-fix verification?** Confirm its actual usage status.
12. **Evidence?** File exists under an atypical path; not referenced in the web app flows I inspected.

### IDEA-13

1. **What is wrong?** Production API URL contract is not enforced strongly enough in docs/deployment guidance.
2. **Where?** `docs/DEPLOYMENT.md`, `docs/API.md`, `apps/web/.env.example`.
3. **Why?** The deployer-facing guidance does not make the production API URL requirement hard enough to follow.
4. **Root cause?** Documentation/process gap.
5. **Trigger conditions?** New deployer or redeployment.
6. **Dependents?** Production frontend config.
7. **If unresolved?** Same class of mistake as IDEA-01 can recur.
8. **User effect?** Deployed frontend may break again.
9. **Safe reproduction?** Review deployment docs and `.env.example`.
10. **Recommended correction?** Make the production `NEXT_PUBLIC_API_URL` requirement explicit and add an assertion or checklist.
11. **Post-fix verification?** Confirm a fresh deployer cannot accidentally ship localhost.
12. **Evidence?** `.env.local` and example docs show localhost as the default.

### IDEA-14

1. **What is wrong?** `git_sha` is `"unknown"` locally.
2. **Where?** `GET /health/live`.
3. **Why?** No SHA env var is set locally.
4. **Root cause?** Local dev environment, not production.
5. **Trigger conditions?** Local health check.
6. **Dependents?** Health/observability displays.
7. **If unresolved?** Not a defect locally; production should inject SHA.
8. **User effect?** None locally.
9. **Safe reproduction?** Hit `/health/live` locally.
10. **Recommended correction?** Ensure production injects `GIT_SHA` or equivalent.
11. **Post-fix verification?** Confirm production health shows a real SHA.
12. **Evidence?** Local health response shows `git_sha: "unknown"`.

### IDEA-15

1. **What is wrong?** Redis unavailability behavior depends on which features rely on it in production.
2. **Where?** Redis integration and any Redis-dependent feature.
3. **Why?** Redis is optional locally but may be required for some production features.
4. **Root cause?** Dependency scope not fully verified.
5. **Trigger conditions?** Redis outage in production.
6. **Dependents?** Rate limiting, caching, task state, revocation, etc.
7. **If unresolved?** Production may degrade in ways not visible locally.
8. **User effect?** Possible rate-limit, caching, or task-state issues.
9. **Safe reproduction?** Disable Redis in a production-like environment and observe affected features.
10. **Recommended correction?** Document which features require Redis and verify their failure behavior.
11. **Post-fix verification?** Confirm graceful degradation or explicit failure when Redis is unavailable.
12. **Evidence?** Local Redis unconfigured; code provides fallback in some paths.

### IDEA-16

1. **What is wrong?** Production CORS, JWKS, and `CLERK_AUTHORIZED_PARTY` behavior depends on deployment config.
2. **Where?** Backend config and Clerk setup.
3. **Why?** Code is correct, but production values are not verified here.
4. **Root cause?** Access limitation.
5. **Trigger conditions?** Any production auth/CORS/security review.
6. **Dependents?** Auth, CORS, issuer validation.
7. **If unresolved?** Misconfiguration could weaken security posture.
8. **User effect?** Possible auth or origin-handling issues.
9. **Safe reproduction?** Inspect production config directly.
10. **Recommended correction?** Verify production values and document them.
11. **Post-fix verification?** Confirm production auth/CORS/JWKS settings are correct.
12. **Evidence?** Cannot verify live config from this environment.

### IDEA-17

1. **What is wrong?** Local SQLite test DB files are present.
2. **Where?** `apps/api/test.db`, `apps/api/test_alembic.db`.
3. **Why?** Local test artifacts.
4. **Root cause?** Local development/testing.
5. **Trigger conditions?** None in production.
6. **Dependents?** Local tests.
7. **If unresolved?** Not a production issue.
8. **User effect?** None.
9. **Safe reproduction?** List the files.
10. **Recommended correction?** No action required unless cleanup is desired.
11. **Post-fix verification?** N/A.
12. **Evidence?** Files exist locally.

### IDEA-18

1. **What is wrong?** Endpoint catalog may diverge from actual modular route tree.
2. **Where?** `docs/API.md` and backend router structure.
3. **Why?** Backend AI routes are modular and aggregated, making catalogs easy to drift.
4. **Root cause?** Maintenance/refresh gap.
5. **Trigger conditions?** Integration work or onboarding.
6. **Dependents?** Anyone using the catalog to integrate.
7. **If unresolved?** Integration confusion and possible mismatches like IDEA-02.
8. **User effect?** Possible integration errors.
9. **Safe reproduction?** Compare catalog to actual route definitions.
10. **Recommended correction?** Keep the catalog aligned with the route tree or generate it from the app.
11. **Post-fix verification?** Confirm catalog matches mounted routes.
12. **Evidence?** Actual AI routes are under `/ai`; frontend uses some `/ai/v1/...` paths.

### IDEA-19

1. **What is wrong?** Pricing page is not backed by live billing.
2. **Where?** `apps/web/app/pricing/page.tsx`.
3. **Why?** Billing infrastructure is not integrated.
4. **Root cause?** Scope decision.
5. **Trigger conditions?** Users viewing pricing and attempting to purchase.
6. **Dependents?** Pricing page and FAQ disclosure.
7. **If unresolved?** Users may misunderstand purchasing readiness.
8. **User effect?** Possible confusion about paid tiers.
9. **Safe reproduction?** View pricing page and FAQ.
10. **Recommended correction?** Keep FAQ disclosure and avoid presenting billing as live.
11. **Post-fix verification?** Confirm pricing page does not imply live payments.
12. **Evidence?** Pricing config exists; no billing wiring; FAQ discloses status.

### IDEA-20

1. **What is wrong?** `.env.local` also contains a test publishable key and should be treated as env, not code default.
2. **Where?** `apps/web/.env.local`.
3. **Why?** Env file is present in repo as a local file.
4. **Root cause?** Process/hygiene issue.
5. **Trigger conditions?** Any sharing or audit of env files.
6. **Dependents?** Frontend Clerk config.
7. **If unresolved?** Reinforces risk of treating env files as defaults.
8. **User effect?** Low direct risk.
9. **Safe reproduction?** Inspect `.env.local`.
10. **Recommended correction?** Treat `.env.local` as environment-only and not a deployment artifact.
11. **Post-fix verification?** Confirm env separation is clear.
12. **Evidence?** `.env.local` contains `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...`.

---

## 4. Summary counts

- Total issues: 20
- CRITICAL: 0
- HIGH: 4 (IDEA-01, IDEA-02, IDEA-03, IDEA-04)
- MEDIUM: 7 (IDEA-05, IDEA-06, IDEA-07, IDEA-08, IDEA-13, IDEA-15, IDEA-16)
- LOW: 9 (IDEA-09, IDEA-10, IDEA-11, IDEA-12, IDEA-14, IDEA-17, IDEA-18, IDEA-19, IDEA-20)
- INFORMATIONAL: 0

Status breakdown:
- VERIFIED: 12
- SUSPECTED: 1
- BLOCKED: 6
- UNKNOWN: 0
- NOT AN ISSUE: 0

---

## 5. Confirmed root causes

- Production frontend can resolve to `http://localhost:8000` because the current repo `.env.local` contains that URL and the resolver uses the configured value when present.
- Frontend AI calls use `/ai/v1/...` while the backend mounts AI routes at `/ai/...`.
- `.env.local` contains a server-side `CLERK_SECRET_KEY`.

---

## 6. Suspected root causes

- Production Vercel/Render environment variables may be missing or misconfigured for `NEXT_PUBLIC_API_URL`, but that is BLOCKED from this environment.
- `packages/ui/src/components/content/ContentSection.tsx` may be unreferenced or misplaced, but I did not complete a full import audit across all packages.

---

## 7. Blocked investigations

- Live Vercel environment variables
- Live Render backend state
- Live deployed DB schema
- Live Redis dependency scope in production
- Authenticated end-to-end user journeys
- Production AI provider configuration

---

## 8. Broken user workflows

- Deployed workspace_initialize_and_view_projects workflow: likely broken by IDEA-01.
- Deployed AI generation workflows: likely broken by IDEA-01 and/or IDEA-02.

---

## 9. Security weaknesses

- Committed server-side secret in `.env.local`.
- Production API URL misconfiguration risk.
- Production auth/CORS/JWKS config not independently verified.

---

## 10. Infrastructure risks

- Production environment variable dependence without local verification.
- Redis dependency scope unclear for production.
- DB migration head verified locally but not against deployed DB.

---

## 11. Database and data integrity risks

- No local verification of live DB schema vs current migration head.
- No local verification of backup/restore readiness in production.

---

## 12. AI workflow problems

- Frontend AI route prefix mismatch.
- Real inference dependent on production provider config not verified here.

---

## 13. Testing gaps

- No live production integration test.
- No authenticated end-to-end test here.
- No verified production AI workflow test here.

---

## 14. Production deployment blockers

- Correct production `NEXT_PUBLIC_API_URL` must be confirmed or set.
- Frontend AI endpoint paths must be aligned with backend.
- Committed `CLERK_SECRET_KEY` should be removed from `.env.local`.
- Production environment, DB, Redis, Clerk, and auth flows should be verified before declaring production-ready.

---

*End of master issue register.*
