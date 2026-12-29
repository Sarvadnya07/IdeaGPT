# IdeaGPT — Feature-to-API Traceability Matrix

**Date:** 2026-12-26

| Feature ID | Feature | Frontend Route(s) | Backend Endpoint(s) | DB Tables | Auth | Risk | Verification Status |
|---|---|---|---|---|---|---|---|
| `F-01` | Authentication & Session | `/sign-in`, `/sign-up` | Clerk JWKS verification (`app/api/dependencies/auth.py`) | `users` | Public / Clerk | High | `VERIFIED` (Preview + Prod E2E) |
| `F-02` | User Profile | `/settings` | `GET/PATCH /api/v1/users/me` | `users` | Clerk JWT | Medium | `VERIFIED` (unit + `401` smoke) |
| `F-03` | Project Lifecycle CRUD | `/dashboard`, `/projects/new`, `/projects/[slug]/*` | `GET/POST /api/v1/projects/`, `GET/PATCH/DELETE /api/v1/projects/{id}`, `pin`, `archive`, `duplicate` | `projects` | Clerk JWT + owner | High | `VERIFIED` (Preview + Prod E2E) |
| `F-04` | Ideas Management | `/projects/[slug]/idea` | `GET/POST /api/v1/projects/{id}/ideas`, `GET/PATCH/DELETE /api/v1/ideas/{id}`, `duplicate` | `ideas` | Clerk JWT + owner | High | `VERIFIED` (unit/integration) |
| `F-05` | Evaluations & History | `/ai-analysis`, `/projects/[slug]/analysis`, `/history`, `/compare` | `/api/v1/ideas/{id}/evaluations`, `/api/v1/evaluations/*` | `evaluations`, `evaluation_history` | Clerk JWT + owner | High | `VERIFIED` (unit/integration; AI mock) |
| `F-06` | Roadmaps & Critical Path | `/roadmap`, `/projects/[slug]/roadmap` | `/api/v1/projects/{id}/roadmaps`, `/api/v1/roadmaps/*` | `roadmaps` | Clerk JWT + owner | Medium | `VERIFIED` (unit/integration) |
| `F-07` | AI Generators & Labs | `/architecture`, `/prd-generator`, `/strategy-lab`, `/github-lab`, `/investor`, `/mentor`, `/recruiter`, `/pitch-deck`, `/tech-stack` | `/api/v1/ai/*` (`decision`, `execution`, `labs`, `artifacts`, `tasks`, SSE) | `ai_tasks`, `ai_artifacts` | Clerk JWT + rate limit | High | `NOT VERIFIED` (real AI keys unset; mock tests pass) |
| `F-08` | BYOK Provider Vault | `/settings` | `GET/POST/DELETE /api/v1/ai/credentials*`, `verify` | `provider_credentials` | Clerk JWT + Fernet | High | `VERIFIED` (unit tests; live key `NOT TESTED`) |
| `F-09` | Analytics & Search | `/analytics`, global command palette | `/api/v1/analytics*`, `/api/v1/search` | `projects`, `ideas`, `evaluations`, `ai_tasks` | Clerk JWT | Medium | `VERIFIED` (`401` smoke + unit tests) |
| `F-10` | Health & Metrics | Ops probes | `/health/live`, `/health/ready`, `/health/db-diagnostics`, `/metrics` | All (read-only) | Public / token | Medium | `VERIFIED` (live Prod + Preview) |
| `F-11` | Exports | `/reports`, `/projects/[slug]/reports` | `POST /api/v1/exports/json`, `markdown` | `evaluations` | Clerk JWT | Low | `VERIFIED` (unit tests) |
