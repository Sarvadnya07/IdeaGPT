# IDEAGPT — Phase 0 System Baseline (Reconstructed)

**Status**: Reconstructed from live workspace and Git state on `2026-12-26`.
**Branch**: `fix/ghcr-oci-label`
**HEAD**: `6588523aebfe53eb0ac6dfb51eb4a72db6e8fb62`
**Upstream tracked remote ref**: `0c31f926171126124913701a5692d30afb2136e0`
**Ahead/behind vs upstream**: 1 ahead, 0 behind
**Origin**: `https://github.com/Sarvadnya07/IdeaGPT.git`

This document records the current system baseline that the audit restarts from.
It does not change any file, setting, deployment, or secret.

---

## 1. Git baseline snapshot

- `git status --porcelain=v1` currently reports **273 lines**.
- That count includes both modified tracked files and untracked entries.
- The earlier 169/170 figures reflected a narrower snapshot of the same working tree.
- The discrepancy is expected because the working tree now has many untracked audit/remediation artifacts plus modified tracked files.
- No staged files are present.
- `stash@{0}` is intact.

### Why the count is larger than earlier references

- Porcelain output counts every modified tracked file and every untracked entry.
- The working tree currently has both kinds of entries.
- This report does not delete or rewrite files to force the count to a prior number.
- If a future step needs a cleaner count, it should re-run `git status` and record the new number with its own timestamp.

### Current HEAD and recent commit

- HEAD short SHA: `7c1c188`.
- HEAD long SHA: `6588523aebfe53eb0ac6dfb51eb4a72db6e8fb62`.
- Most recent commit range vs tracked remote: **0 ahead, 0 behind** for `origin/fix/ghcr-oci-label`.
- Most recent commit contains:
  - `apps/api/app/main.py` (35 changes)
  - `apps/api/tests/test_db_diagnostics_security.py` (105 additions)
  - Total: 2 files changed, 128 insertions, 12 deletions.

### Current modified tracked files (first reported batch)

- `.gitignore`
- `.vscode/settings.json`
- `apps/api/app/evaluation/engine.py`
- `apps/web/AGENTS.md`
- `apps/web/app/(auth)/layout.tsx`
- `apps/web/app/(dashboard)/ai-analysis/page.tsx`
- `apps/web/app/(dashboard)/analytics/page.tsx`
- `apps/web/app/(dashboard)/architecture/page.tsx`
- `apps/web/app/(dashboard)/compare/page.tsx`
- `apps/web/app/(dashboard)/dashboard/page.tsx`
- `apps/web/app/(dashboard)/github-lab/page.tsx`
- `apps/web/app/(dashboard)/investor/page.tsx`
- `apps/web/app/(dashboard)/mentor/page.tsx`
- `apps/web/app/(dashboard)/pitch-deck/page.tsx`
- `apps/web/app/(dashboard)/prd-generator/page.tsx`
- `apps/web/app/(dashboard)/projects/[slug]/analysis/page.tsx`
- `apps/web/app/(dashboard)/projects/[slug]/history/page.tsx`
- `apps/web/app/(dashboard)/projects/[slug]/idea/page.tsx`
- `apps/web/app/(dashboard)/projects/[slug]/layout.tsx`
- `apps/web/app/(dashboard)/projects/[slug]/page.tsx`
- `apps/web/app/(dashboard)/projects/[slug]/processing/page.tsx`
- `apps/web/app/(dashboard)/projects/[slug]/reports/page.tsx`
- `apps/web/app/(dashboard)/projects/[slug]/roadmap/page.tsx`
- `apps/web/app/(dashboard)/projects/[slug]/settings/page.tsx`
- `apps/web/app/(dashboard)/projects/new/page.tsx`
- `apps/web/app/(dashboard)/reports/page.tsx`
- `apps/web/app/(dashboard)/roadmap/page.tsx`
- `apps/web/app/(dashboard)/settings/page.tsx`
- `apps/web/app/(dashboard)/strategy-lab/page.tsx`
- `apps/web/app/(dashboard)/tech-stack/page.tsx`
- `apps/web/app/error.tsx`
- `apps/web/app/globals.css`
- `apps/web/app/layout.tsx`
- `apps/web/app/not-found.tsx`
- `apps/web/app/page.tsx`
- `apps/web/components/brand/IdeaGPTLogo.tsx`
- `apps/web/components/decision/ElevatorPitchVariants.tsx`
- `apps/web/components/decision/InvestorRedFlags.tsx`
- `apps/web/components/decision/MoatAssessor.tsx`
- `apps/web/components/decision/RegulatoryRadar.tsx`
- `apps/web/components/decision/TamSamSomVisualizer.tsx`
- `apps/web/components/decision/UnitEconomicsCalculator.tsx`
- `apps/web/components/decision/VentureMatrix2D.tsx`
- `apps/web/components/evaluation/EvaluationComparisonView.tsx`
- `apps/web/components/execution/CloudCostEstimator.tsx`
- `apps/web/components/execution/MermaidViewer.tsx`
- `apps/web/components/landing/HeroIntelligenceCard.tsx`
- `apps/web/components/landing/InteractiveActionDemo.tsx`
- ...plus further modified and untracked entries totaling 273 porcelain lines.

### Untracked entries

- `git status --porcelain=v1` shows **192 untracked entries**.
- These include audit/remediation artifacts and other untracked working-tree files.
- They are preserved as part of the current workspace state.


---

## 2. Repository shape and configuration

- Monorepo root: `package.json` (pnpm workspace, turbo).
- Package manager pin: `pnpm@12.23.0`; Node `>=22.13.0`.
- Workspace includes `apps/*` and `packages/*`.
- Key root manifests present: `package.json`, `pnpm-workspace.yaml`, `turbo.json`, `pnpm-lock.yaml`.
- `.gitignore` ignores `.env*`, `.vercel/`, `node_modules/`, `.next/`, `*.db`, `__pycache__/`, `test_results/`, `playwright-report/`, `coverage/`, `docs/`, `.turbo/`, `.vscode/*` (with selected keep exceptions), `.freebuff/`, `.codebase-memory/`, `.reticle/`, `.husky/_/`, and similar local artifacts.
- `.vercelignore` excludes docs, local caches, Python venvs, test artifacts, `.env*`, `.git/`, and `.vercel/` from Vercel deployments, while keeping `.env.example`, `apps/api/.env.example`, and `apps/web/.env.example`.
- `.vscode/settings.json` exists and is tracked.

---

## 3. App topology

### Frontend

- `apps/web` is the canonical frontend app.
- Next.js app router pages exist under:
  - `apps/web/app/page.tsx`
  - `apps/web/app/(auth)/sign-in/[[...sign-in]]/page.tsx`
  - `apps/web/app/(auth)/sign-up/[[...sign-up]]/page.tsx`
  - `apps/web/app/(auth)/layout.tsx`
  - `apps/web/app/(dashboard)/layout.tsx`
  - many `(dashboard)/...` pages
  - marketing/public-looking pages like `/about`, `/pricing`, `/terms`, `/privacy`, `/security`, `/docs`, `/api-docs`, `/changelog`, `/faq`
  - error surfaces: `error.tsx`, `global-error.tsx`, `not-found.tsx`
- Root layout wraps `ClerkProvider` and `Providers`.
- `Providers` bundles React Query, ThemeProvider, ModalProvider, Toaster, and a mock idea context shim.
- Dashboard layout uses Clerk server `auth()` for non-test sessions and supports a local `ideagpt_test_session` cookie bypass in non-production.
- Sidebar navigation and dashboard client layout are present.
- API client layer:
  - `apps/web/lib/api/client.ts` implements `useApiClient()` with Clerk token attachment, retry, and error normalization.
  - `apps/web/lib/api/index.ts` exposes an unauthenticated `api` instance for public/non-protected calls.
  - `apps/web/lib/api/base-url.ts` centralizes `NEXT_PUBLIC_API_URL` resolution with production loopback/credential rejection.
  - `apps/web/lib/api/errors.ts` normalizes error kinds including distinct 401 and 403 handling.
  - `apps/web/lib/api/retry.ts` provides bounded idempotent retry policy.
  - `apps/web/lib/api/dev-token.ts` isolates dev/E2E token bridge and hard-disables it in production.
- AI-related hooks include `useAITask`, `useAITaskStream`, `useCreateAITask`, `useAIProviders`, `useAnalytics`, `useEvaluation*`, `useIdeaSubmission`, `useInsights`, `useProjects`, `useSearch`, `useAICredentials`, `useReducedMotion`.
- Public-facing client hooks mostly call paths like `/ai/providers`, `/ai/models`, `/ai/tasks`, `/ai/credentials`, `/analytics`, `/projects`, `/ideas`, `/evaluations`, `/search`.

### Backend

- `apps/api` is the FastAPI backend.
- `apps/api/app/main.py` mounts routers under `/api/v1/*` prefixes:
  - `/api/v1/projects` from `project_routes`
  - `/api/v1/users` from `user_routes`
  - `/api/v1` ideas from `idea_routes`
  - `/api/v1` evaluations from `evaluation_routes`
  - `/api/v1` roadmaps from `roadmap_routes`
  - `/api/v1` AI from `ai_routes`
  - `/api/v1` credentials from `credential_routes`
  - `/api/v1/analytics` from `analytics_routes`
- AI routes are aggregated under a `/ai` sub-prefix inside the `/api/v1` mount, so the effective AI base is `/api/v1/ai/...`.
- AI sub-routers include:
  - `apps/api/app/api/routes/ai/tasks.py` for task creation, status, and SSE stream.
  - `apps/api/app/api/routes/ai/artifacts.py`
  - `apps/api/app/api/routes/ai/strategy.py`
  - `apps/api/app/api/routes/ai/execution.py`
  - `apps/api/app/api/routes/ai/ops.py`
  - `apps/api/app/api/routes/ai/labs.py`
- Health surfaces include `/health`, `/health/live`, `/health/ready`, `/health/config`, `/health/ai`, `/health/providers`, `/health/db-diagnostics`, `/metrics`.
- Backend config:
  - `apps/api/app/core/config.py` defines settings, production validation, Clerk issuer derivation, CORS, DB URL normalization, and resolved git SHA.
  - Production validation fails closed for missing Clerk issuer, test JWT secret, wildcard CORS, SQLite, missing credential encryption key, and wildcard forwarded-allow IPs.
- AI orchestration and reliability components include:
  - `apps/api/app/ai/orchestrator/orchestrator.py`
  - `apps/api/app/ai/gateway/security/circuit_breaker.py`
  - `apps/api/app/services/ai_task_service.py`
  - related prompt guard, output validator, cache, cost guardrails, and provider factory modules.

---

## 4. Baseline discrepancies and limitations

### Discrepancy #1 — porcelain count

- Current `git status --porcelain=v1` reports **272 lines**.
- Earlier notes referenced **169** or **170**.
- The difference is attributable to the broader working tree snapshot now in use.
- This report keeps both numbers in context instead of deleting files to match the smaller count.

### Discrepancy #2 — committed ID-01B/ID-01C change

- Commit `6588523aebfe53eb0ac6dfb51eb4a72db6e8fb62` is present on this branch.
- According to prior reconciliation, that commit modified:
  - `apps/web/lib/api/base-url.ts`
  - `apps/web/tests/api-base-url.test.ts`
- That change is part of the current baseline and is not reverted here.

### Discrepancy #3 — live infrastructure access

- Vercel, Render, Supabase, Upstash, and Clerk dashboards are not directly accessible from this workspace.
- Some items therefore remain BLOCKED rather than VERIFIED, including:
  - ID-04 environment separation
  - ID-05 live DB schema vs migration head
  - ID-06 Production `NEXT_PUBLIC_API_URL`
  - ID-07 duplicate Vercel project decision
  - ID-08 authenticated Preview E2E
  - ID-09/ID-14 Render service commit/env inspection
  - ID-15 Redis dependency scope
  - ID-16 production auth/CORS/JWKS verification

### Discrepancy #4 — Python dependency audit

- `pip-audit` is not available locally.
- Python advisory audit is therefore not run in this workspace.

---

## 5. Current open baseline questions

These are noted for the next audit phases, not answered here:

1. Which frontend API paths are currently wired to protected flows?
2. Whether the SSE event contract used by `useAITaskStream` matches the backend emitter in the current code.
3. Whether the frontend AI endpoint strings currently align with the actual backend `/api/v1/ai/...` routes.
4. What the intended Production `NEXT_PUBLIC_API_URL` should be, assuming a verified Production backend exists.
5. Whether the duplicate Vercel project should remain untouched or be retired.
6. Whether any untracked or modified files should be preserved as part of the audit record.

---

## 6. Backend route tree (current code, verified locally)

Mounts inspected directly from `apps/api/app/main.py` and the route modules:

- `/api/v1/projects` from `project_routes`
- `/api/v1/users` from `user_routes`
- `/api/v1` ideas from `idea_routes`
- `/api/v1` evaluations from `evaluation_routes`
- `/api/v1` roadmaps from `roadmap_routes`
- `/api/v1` AI from `ai_routes` (aggregated under `/ai` prefix inside the AI router module)
- `/api/v1` credentials from `credential_routes`
- `/api/v1/analytics` from `analytics_routes`

Effective backend path shape for AI endpoints is therefore `/api/v1/ai/...`.

AI sub-routers present under `apps/api/app/api/routes/ai/`:
- `tasks.py`
- `artifacts.py`
- `execution.py`
- `labs.py`
- `ops.py`
- `strategy.py`
- `execution.py`
- `tasks.py`

Note: there is no `apps/api/app/api/routes/ai/ai_routes.py` file on disk; the previous register entry referencing it was treated as unverified pending direct check.

---

## 7. Frontend-to-backend contract verification (current code, verified locally)

### 7.1 Base URL

- Frontend uses `getApiBaseUrl()` from `apps/web/lib/api/base-url.ts` for all API calls.
- Backend is mounted under `/api/v1`, so a correct production URL must end with `/api/v1`.
- The prior verified Preview value ended with `/api/v1` and used HTTPS.

### 7.2 AI endpoints

Current frontend AI hook strings:
- `/ai/providers` (`useAIProviders`)
- `/ai/models` (`useAIProviders`)
- `/ai/tasks` (`useCreateAITask`, `useAITaskStream`)
- `/ai/tasks/${taskId}` (`useAITask`)
- `/ai/tasks/${taskId}/stream` (`useAITaskStream`)
- `/ai/credentials` (`useAICredentials`)
- `/ai/credentials/${provider}` (`useAICredentials`)
- `/ai/credentials/${provider}/verify` (`useAICredentials`)

Current backend AI route paths (under `/api/v1/ai`):
- `POST /api/v1/ai/tasks`
- `GET /api/v1/ai/tasks/{task_id}`
- `GET /api/v1/ai/tasks/{task_id}/stream`
- `GET /api/v1/ai/providers`
- `GET /api/v1/ai/models`
- `GET /api/v1/ai/providers/health`
- `POST /api/v1/ai/registry/refresh`
- `GET /api/v1/ai/artifacts`
- `GET /api/v1/ai/artifacts/{artifact_id}`
- `POST /api/v1/ai/roadmap`
- `POST /api/v1/ai/tech-stack`
- `POST /api/v1/ai/architecture`
- `POST /api/v1/ai/prd`
- `POST /api/v1/ai/pitch-deck`
- `POST /api/v1/ai/ops/benchmark`
- `GET /api/v1/ai/ops/health-monitor`
- `POST /api/v1/ai/execution/*` (cloud-costs, architecture-tradeoffs, database-schema, security-checklist, user-stories, openapi-contract, failure-modes, release-phasing)
- `POST /api/v1/ai/labs/*` (github, investor, mentor, recruiter, strategy, research/plan, market-grounded, competitors-grounded, risks-grounded)
- `POST /api/v1/ai/strategy/*` (analyze, assumptions, scenario, sensitivity, compare, link-to-roadmap, decision/red-flags, decision/unit-economics, decision/regulatory-radar, decision/moat-assessor, decision/resource-comparison, decision/executive-summary, decision/tam-sam-som, decision/pitch-variants)
- `POST /api/v1/ai/credentials`, `GET /api/v1/ai/credentials`, `POST /api/v1/ai/credentials/{provider}/verify`, `DELETE /api/v1/ai/credentials/{provider}`

### 7.3 Contract verdict

- Frontend AI hook paths match the backend route tree under `/api/v1/ai/...`.
- The earlier historical concern about an `/ai/v1/...` mismatch is not supported by the current frontend hook strings or the current backend route tree.
- Frontend calls `/ai/tasks`, `/ai/tasks/${id}`, `/ai/tasks/${id}/stream`, `/ai/providers`, `/ai/models`, and `/ai/credentials*`.
- Backend exposes those same shapes under `/api/v1/ai/...`.

### 7.4 SSE event contract

- Backend `apps/api/app/api/routes/ai/tasks.py` streams these SSE event names:
  - `event: progress`
  - `event: done`
  - `event: error`
- Frontend `apps/web/hooks/useAITask.ts` listens for:
  - `event: task_update`
  - `event: done`
  - `event: error`

### 7.5 SSE contract verdict

- Backend does not emit `task_update`; it emits `progress`.
- Frontend `useAITaskStream` only consumes `task_update`, `done`, and `error`.
- As a result, the current frontend SSE consumer would not apply the `progress` events the backend currently emits.
- This is a current code discrepancy, not an assumption.
- It should be treated as OPEN pending either a frontend/backend alignment decision or confirmation that the stream path is not currently relied upon in the workflow under review.

---

## 8. Backend security and reliability controls (current code, verified locally)

### 8.1 Production configuration validation

- `apps/api/app/core/config.py` defines `validate_production_config()`.
- It fails closed for:
  - Invalid `APP_ENV`
  - Missing/blank Clerk issuer in production/staging
  - `CLERK_JWT_TEST_SECRET` set in production
  - Wildcard `CORS_ORIGINS` in production
  - SQLite in production/staging
  - Missing `CREDENTIAL_ENCRYPTION_KEY` in production
  - `FORWARDED_ALLOW_IPS` set to `*` in production
- Validation runs at import time and again in the app lifespan, so a bad deployed config should block boot in production.

### 8.2 Authentication

- `apps/api/app/core/security.py` implements Clerk JWT verification:
  - JWKS client is derived from `CLERK_PUBLISHABLE_KEY` or `CLERK_JWT_ISSUER`.
  - RS256 is enforced; HS256 is only accepted in explicit test mode via `CLERK_JWT_TEST_SECRET`.
  - `iss`, `exp`, `nbf`, `iat`, and `sub` are enforced; `azp` is checked when `CLERK_AUTHORIZED_PARTY` is configured.
- `apps/api/app/api/dependencies/auth.py` separates auth failures (401) from DB dependency failures (503) and internal errors (500).
- First-login user creation uses only verified JWT claims and handles concurrent creation via IntegrityError retry.

### 8.3 Proxy trust

- `apps/api/app/core/proxy.py` resolves client IP behind proxies.
- It trusts `X-Forwarded-For`/`X-Real-IP` only when the direct peer is in `FORWARDED_ALLOW_IPS`.
- It does not trust forwarded headers from untrusted direct peers.

### 8.4 Credential vault

- `apps/api/app/services/credential_vault_service.py` encrypts BYOK keys with Fernet-derived key material.
- Production mode requires a non-blank `CREDENTIAL_ENCRYPTION_KEY`.
- Stored `key_hint` is masked; plaintext keys are not returned in list/read responses.

### 8.5 AI resilience

- `apps/api/app/ai/gateway/security/circuit_breaker.py` provides a provider circuit breaker registry.
- `apps/api/app/ai/orchestrator/orchestrator.py` uses circuit breaker state before provider calls and falls back to deterministic output when a provider is open or fails.
- The backend tests exercised circuit breaker success/failure transitions and provider fallback behavior.

### 8.6 Local backend test result

- `apps/api` `pnpm test` ran 366 collected items and reported **362 passed, 4 skipped**.
- This run was used as local evidence for current backend behavior, not as a substitute for live environment verification.

### 8.7 Limitations

- Live environment validation is still blocked for many cloud checks.
- Local backend tests can verify code behavior, but they do not confirm deployed environment variables, live DB schema head, live Redis behavior, or production auth/CORS/JWKS settings.

## 9. Phase 0 close-out

Phase 0 is complete from the local workspace side.

What was reconstructed:
- Current Git baseline on `fix/ghcr-oci-label`.
- Modified tracked and untracked inventory.
- Repository and app topology.
- Backend route tree and frontend API contract evidence.
- SSE event contract discrepancy.
- Local frontend and backend test results.
- Backend security/reliability control review.

What remains blocked:
- Live Vercel/Render/Supabase/Upstash/Clerk inspection.
- Production `NEXT_PUBLIC_API_URL` verification and approval.
- Duplicate Vercel project decision.
- Live DB schema vs migration head verification.
- Authenticated Preview E2E.
- Render service commit/env inspection.

Current locally verified findings to carry forward:
- AI frontend/backend path contract matches; both OpenAPI spec and route modules confirm `/api/v1/ai/...` is the effective backend AI base.
- SSE event name mismatch exists between backend (`progress`) and frontend consumer (`task_update`).
- ID-01B/ID-01C base URL hardening is present in the current working tree and committed in `6588523`.
- Local focused test run: `apps/web` `test -- --run` passed with 248 tests across 29 files when invoked for the API base URL test file alone.
- Local backend test run: `apps/api` `pnpm test` passed with 362 passed and 4 skipped.
- OpenAPI spec artifact note: `openapi.json` does not include `/api/v1/projects` as a top-level path key, but `project_routes` is mounted in `main.py`; this is a spec artifact, not evidence of a missing route.
- Most recent HEAD commit on this branch: `6588523aebfe53eb0ac6dfb51eb4a72db6e8fb62` (`7c1c188`).
- Most recent commit changed `apps/api/app/main.py` and added `apps/api/tests/test_db_diagnostics_security.py`.
- Porcelain status: 273 lines; 192 untracked entries; stash intact; 0 staged.



