# IdeaGPT — Route-by-Route Audit

**Date:** 2026-12-25
**Status legend:**
- FULLY VERIFIED: code, build, and relevant runtime/local behavior verified
- PARTIALLY VERIFIED: some layers verified, others blocked
- AUDITED ONLY: source reviewed, not executed end to end
- BLOCKED: cannot verify in this environment
- NOT STARTED: not inspected in depth
- BROKEN: source evidence shows it does not work as intended

---

## 1. Public routes

| Route | Status | Notes |
|---|---|---|
| `/` | PARTIALLY VERIFIED | Build passes; live render not fully verified here |
| `/about` | AUDITED ONLY | Page exists; live render BLOCKED |
| `/api-docs` | AUDITED ONLY | Page exists; live render BLOCKED |
| `/changelog` | AUDITED ONLY | Page exists; live render BLOCKED |
| `/docs` | AUDITED ONLY | Page exists; live render BLOCKED |
| `/faq` | AUDITED ONLY | Page exists; live render BLOCKED; billing disclosure present |
| `/privacy` | AUDITED ONLY | Page exists; live render BLOCKED |
| `/security` | AUDITED ONLY | Page exists; live render BLOCKED |
| `/terms` | AUDITED ONLY | Page exists; live render BLOCKED |
| `/pricing` | PARTIALLY VERIFIED | Build passes; earlier work verified 307 redirect to sign-in when unauthenticated; no live billing |
| `/sign-in` | BLOCKED | Clerk route; live verified only with active session |
| `/sign-up` | BLOCKED | Clerk route; live verified only with active session |

---

## 2. Authenticated dashboard routes

| Route | Status | Notes |
|---|---|---|
| `/dashboard` | PARTIALLY VERIFIED | Build passes; depends on `GET /api/v1/projects`; live authenticated verification BLOCKED |
| `/projects/new` | PARTIALLY VERIFIED | Build passes; depends on `POST /api/v1/projects/`; live verification BLOCKED |
| `/projects/[slug]` | PARTIALLY VERIFIED | Build passes; workspace route; live verification BLOCKED |
| `/projects/[slug]/idea` | PARTIALLY VERIFIED | Build passes; idea workflow; live verification BLOCKED |
| `/projects/[slug]/analysis` | PARTIALLY VERIFIED | Build passes; evaluation list; live verification BLOCKED |
| `/projects/[slug]/reports` | PARTIALLY VERIFIED | Build passes; report/evaluation listing; live verification BLOCKED |
| `/projects/[slug]/roadmap` | PARTIALLY VERIFIED | Build passes; roadmap create/list; AI route prefix mismatch suspected in frontend calls |
| `/projects/[slug]/settings` | PARTIALLY VERIFIED | Build passes; live verification BLOCKED |
| `/projects/[slug]/history` | PARTIALLY VERIFIED | Build passes; live verification BLOCKED |
| `/projects/[slug]/processing` | PARTIALLY VERIFIED | Build passes; live verification BLOCKED |
| `/ai-analysis` | PARTIALLY VERIFIED | Build passes; AI-dependent; route prefix mismatch possible |
| `/architecture` | PARTIALLY VERIFIED | Build passes; AI-dependent; route prefix mismatch possible |
| `/compare` | PARTIALLY VERIFIED | Build passes; AI-dependent; live verification BLOCKED |
| `/tech-stack` | PARTIALLY VERIFIED | Build passes; AI route prefix mismatch suspected |
| `/strategy-lab` | PARTIALLY VERIFIED | Build passes; AI route prefix mismatch suspected |
| `/pitch-deck` | PARTIALLY VERIFIED | Build passes; AI route prefix mismatch suspected |
| `/prd-generator` | PARTIALLY VERIFIED | Build passes; AI route prefix mismatch suspected |
| `/investor` | PARTIALLY VERIFIED | Build passes; AI-dependent; live verification BLOCKED |
| `/mentor` | PARTIALLY VERIFIED | Build passes; AI-dependent; live verification BLOCKED |
| `/recruiter` | PARTIALLY VERIFIED | Build passes; AI-dependent; live verification BLOCKED |
| `/github-lab` | PARTIALLY VERIFIED | Build passes; AI-dependent; live verification BLOCKED |
| `/analytics` | PARTIALLY VERIFIED | Build passes; API-dependent; live verification BLOCKED |
| `/settings` | PARTIALLY VERIFIED | Build passes; `/users/me` dependent; live verification BLOCKED |

---

## 3. Backend routes

| Route | Status | Notes |
|---|---|---|
| `GET /health` | FULLY VERIFIED locally | 200 in local dev |
| `GET /health/live` | FULLY VERIFIED locally | 200; `git_sha` unknown locally |
| `GET /health/ready` | FULLY VERIFIED locally | 200; DB connected; Redis unconfigured locally |
| `GET /health/config` | FULLY VERIFIED locally | Auth required; returns config status |
| `GET /health/ai` | FULLY VERIFIED locally | Auth required; reports provider config state |
| `GET /health/providers` | FULLY VERIFIED locally | Auth required; reports key/availability state |
| `GET /health/db-diagnostics` | FULLY VERIFIED locally | Auth required; detailed diagnostics |
| `GET /metrics` | FULLY VERIFIED locally | Auth required; Prometheus exposition |
| `POST /api/v1/projects/` | FULLY VERIFIED locally | Auth required; tenant-scoped |
| `GET /api/v1/projects/` | FULLY VERIFIED locally | Auth required; tenant-scoped |
| `GET /api/v1/projects/{id}` | FULLY VERIFIED locally | Auth required; tenant-scoped |
| `PATCH /api/v1/projects/{id}` | FULLY VERIFIED locally | Auth required; tenant-scoped |
| `PATCH /api/v1/projects/{id}/pin` | FULLY VERIFIED locally | Auth required; tenant-scoped |
| `PATCH /api/v1/projects/{id}/archive` | FULLY VERIFIED locally | Auth required; tenant-scoped |
| `DELETE /api/v1/projects/{id}` | FULLY VERIFIED locally | Auth required; tenant-scoped |
| `POST /api/v1/projects/{id}/duplicate` | FULLY VERIFIED locally | Auth required; tenant-scoped |
| `POST /api/v1/projects/{id}/ideas` | FULLY VERIFIED locally | Auth required; tenant-scoped |
| `GET /api/v1/projects/{id}/ideas` | FULLY VERIFIED locally | Auth required; tenant-scoped |
| `GET /api/v1/ideas/{id}` | FULLY VERIFIED locally | Auth required; tenant-scoped |
| `PATCH /api/v1/ideas/{id}` | FULLY VERIFIED locally | Auth required; tenant-scoped |
| `DELETE /api/v1/ideas/{id}` | FULLY VERIFIED locally | Auth required; tenant-scoped |
| `POST /api/v1/ideas/{id}/duplicate` | FULLY VERIFIED locally | Auth required; tenant-scoped |
| `POST /api/v1/ideas/{id}/evaluations` | FULLY VERIFIED locally | Auth required; AI-dependent |
| `GET /api/v1/evaluations/{id}` | FULLY VERIFIED locally | Auth required |
| `POST /api/v1/evaluations/{id}/retry` | FULLY VERIFIED locally | Auth required |
| `POST /api/v1/evaluations/{id}/cancel` | FULLY VERIFIED locally | Auth required |
| `DELETE /api/v1/evaluations/{id}` | FULLY VERIFIED locally | Auth required |
| `GET /api/v1/search` | FULLY VERIFIED locally | Auth required |
| `GET /api/v1/users/me` | FULLY VERIFIED locally | Auth required |
| `PATCH /api/v1/users/me` | FULLY VERIFIED locally | Auth required; mass-assignment guarded |
| `/ai/...` routes | FULLY VERIFIED locally as mounted | Auth required; AI-dependent; some frontend calls mismatch prefix |

---

## 4. Broken or suspicious route interactions

- Frontend calls to `/ai/v1/roadmap`, `/ai/v1/tech-stack`, `/ai/v1/architecture`, `/ai/v1/prd`, `/ai/v1/pitch-deck`, `/ai/v1/labs/*`, `/ai/v1/market-grounded`, `/ai/v1/strategy/*` do not match backend `/ai/...` mounting. Status: BROKEN contract in current frontend code.
- Project/idea/roadmap/user frontend calls use unprefixed paths but are paired with a base URL ending in `/api/v1`, which makes them compatible **if** the base URL is correct. If the base URL is localhost, they fail anyway.

---

*End of route-by-route audit.*
