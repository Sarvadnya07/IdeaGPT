# IdeaGPT — Complete Feature Inventory

**Date:** 2026-12-26  
**Source:** Live `app.openapi()` (`107` paths, `120` ops) and filesystem scan (`37` `page.tsx` routes).

## Public Routes (`apps/web/app/`)
| Route | Deployed on `main`? | Local Status |
|---|---|---|
| `/` | `VERIFIED` (`HTTP 200`) | Landing page |
| `/sign-in/[[...sign-in]]`, `/sign-up/[[...sign-up]]` | `VERIFIED` (`HTTP 200`) | Clerk auth routes |
| `/about`, `/api-docs`, `/changelog`, `/docs`, `/faq`, `/pricing`, `/privacy`, `/security`, `/terms` | **`HTTP 404` on Prod** (uncommitted locally) | Static marketing/legal/docs pages built cleanly locally (`next build` `30/30`) |

## Authenticated Workspace Routes (`apps/web/app/(dashboard)/`)
- **Core:** `/dashboard`, `/projects/new`, `/projects/[slug]`, `/projects/[slug]/idea`, `/projects/[slug]/analysis`, `/projects/[slug]/history`, `/projects/[slug]/processing`, `/projects/[slug]/reports`, `/projects/[slug]/roadmap`, `/projects/[slug]/settings`
- **AI / Strategy Labs:** `/ai-analysis`, `/architecture`, `/compare`, `/github-lab`, `/investor`, `/mentor`, `/pitch-deck`, `/prd-generator`, `/recruiter`, `/reports`, `/roadmap`, `/strategy-lab`, `/tech-stack`
- **Platform:** `/analytics`, `/settings`

## Backend Functional Domains (`apps/api/app/`)
- **Users:** profile read/update (`/api/v1/users/me`)
- **Projects:** CRUD, pin, archive, duplicate, soft-delete (`/api/v1/projects/*`)
- **Ideas:** CRUD, duplicate (`/api/v1/projects/{id}/ideas`, `/api/v1/ideas/*`)
- **Evaluations & Exports:** trigger/run/retry, history, insights, scores, compare, JSON/Markdown exports, global search (`/api/v1/evaluations/*`, `/api/v1/exports/*`, `/api/v1/search`)
- **Roadmaps:** CRUD, tasks, task status, critical path (`/api/v1/projects/{id}/roadmaps`, `/api/v1/roadmaps/*`)
- **AI Platform & Labs:** architecture, PRD, roadmap, decision suites (`executive-summary`, `moat-assessor`, `pitch-variants`, `red-flags`, `regulatory-radar`, `resource-comparison`, `tam-sam-som`, `unit-economics`), execution suites (`architecture-tradeoffs`, `cloud-costs`, `database-schema`, `failure-modes`, `openapi-contract`, `release-phasing`, `security-checklist`, `user-stories`), labs (`github`, `investor`, `mentor`, `recruiter`, `strategy`), durable artifacts, async tasks + SSE streaming (`/api/v1/ai/*`)
- **BYOK Credentials:** encrypted store, list, verify, revoke (`/api/v1/ai/credentials/*`)
- **Analytics:** summary, activity, AI telemetry, cache telemetry, usage gauge, venture matrix (`/api/v1/analytics*`)
- **Ops & Health:** `/health`, `/health/live`, `/health/ready`, `/health/ai`, `/health/config`, `/health/providers`, `/health/db-diagnostics` (auth), `/metrics` (auth)
