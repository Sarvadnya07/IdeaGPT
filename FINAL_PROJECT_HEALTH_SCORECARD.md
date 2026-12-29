# IdeaGPT — Final Project Health Scorecard

**Date:** 2026-12-25
**Method:** conservative, evidence-based scoring. Code quality and tests increase scores. Unverified production behavior, confirmed defects, and blocked verification decrease scores.

---

## 1. Scores

| Area | Score | Rationale |
|---|---|---|
| Overall project health | 62% | Strong code quality, tests, auth model, and backend architecture; production configuration and integration verification are incomplete, and two real defects exist in the current frontend code/config. |
| Frontend health | 62% | Build, typecheck, lint, and tests pass; production API URL default is still wrong for production; current AI paths match the backend route tree, but the SSE stream consumer has a current event-name mismatch. |
| Backend health | 75% | Solid FastAPI architecture, tenant isolation, auth, health endpoints, and tests; production config, DB schema parity, and Redis dependency scope are not verified here. |
| Database health | 65% | Migrations present and head-consistent locally; live DB schema, connectivity, and backup/restore readiness are not verified here. |
| Security health | 68% | Strong code-level controls; but a server-side secret is present in `.env.local`, production API URL misconfiguration is a real risk, and production auth/CORS/JWKS config is unverified. |
| Infrastructure health | 55% | Deployment model is reasonable in code; live Vercel/Render/Supabase/Upstash/Clerk state is not independently verified. |
| Testing confidence | 72% | Good automated coverage for domain and contract behavior; current local frontend and backend tests pass; low confidence in live integrated production behavior. |
| Production readiness | 50% | Code is mostly ready; production configuration, integration, and live verification are not complete. |

---

## 2. Final decision

**NEEDS REMEDIATION**

Reasons:
- The reported production failure has a clear likely root cause in production API URL configuration.
- There is no current frontend/backend AI route prefix mismatch; the earlier one is not supported by the current code.
- A current SSE stream contract mismatch exists between backend (`progress`) and frontend consumer (`task_update`).
- A server-side secret is present in a committed `.env.local`.
- Production environment, DB, Redis, Clerk, and authenticated user journeys are not independently verified here.

This is not a claim that the codebase is weak. It is a claim that the system cannot be declared production-ready on the evidence available in this investigation.

### 2.1 Current local evidence update (2026-12-26)

- Backend route tree now matches the frontend AI hook paths under `/api/v1/ai/...`; the older front/back AI prefix mismatch listed above is not supported by the current code.
- A current SSE event-name mismatch remains: backend emits `progress`; frontend SSE consumer listens for `task_update`.
- Local frontend focused test run on `fix/ghcr-oci-label` passed (248 tests, 29 files for the API base URL file invocation).
- Local backend test run on `fix/ghcr-oci-label` passed (362 passed, 4 skipped).
- Production configuration, live DB schema head, live Redis behavior, production auth/CORS/JWKS, authenticated E2E, and Render/Vercel env separation remain unverified from this workspace.

---

## 3. What would raise the score

- Confirm correct production `NEXT_PUBLIC_API_URL`.
- Remove committed `CLERK_SECRET_KEY` from `.env.local`.
- Align frontend AI endpoint paths with the backend route tree.
- Verify production environment, DB schema, Redis, and Clerk config.
- Complete authenticated end-to-end verification.

---

*End of scorecard.*
