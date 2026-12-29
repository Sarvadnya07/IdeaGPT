# IdeaGPT — Root Cause Analysis

**Date:** 2026-12-25
**Purpose:** trace the major issues to their origins, propagation paths, and dependent components.
**Scope note:** source-based and locally verified where possible; live production state is BLOCKED where indicated.

---

## 1. Root cause 1 — Production frontend resolves API base URL to localhost

### 1.1 Symptom chain

- User sees: "Cannot connect to API server at http://localhost:8000".
- Workspace shows: "No projects found".

These are **downstream symptoms of one request-failure root cause**, not three independent problems.

### 1.2 Origin

File: `apps/web/lib/api/base-url.ts`

Resolution logic:
1. Use `process.env.NEXT_PUBLIC_API_URL` if present and non-empty.
2. If not production, fall back to `http://localhost:8000/api/v1`.
3. In production with no configured URL, return `""` and surface a config error.

File: `apps/web/.env.local`

Contains:
- `NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1`
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...`
- `CLERK_SECRET_KEY=sk_test_...`

So the current repository state is **not** a production-safe default.

The file currently present in the working tree is a local development file, not a production environment definition. The key forensic point is that the repo still ships the wrong default in a file that can be mistaken for a deployment source.

### 1.3 Propagation

1. Deployer or build uses a configuration that results in `NEXT_PUBLIC_API_URL` being localhost or missing in production.
2. `getApiBaseUrl()` returns localhost or `""`.
3. `useApiClient()` creates an Axios instance with that base URL.
4. Requests to `/projects`, `/ideas`, `/evaluations`, `/roadmaps`, `/users/me`, and AI endpoints all target localhost or fail configuration-checking logic.
5. Requests fail at the network/config level before the backend can respond.
6. `normalizeApiError()` converts the failure into "Cannot connect to API server at ...".
7. Dashboard project list fails.
8. "No projects found" state renders.

### 1.4 Dependent components

- `useProjects`
- `useIdea`
- `useIdeaSubmission`
- `useEvaluation`
- `useRoadmaps`
- `useAnalytics`
- `useAICredentials`
- `useAITask`
- `useSearch`
- public pages that call the API

### 1.5 Conditions that trigger it

- Production hosting does not set `NEXT_PUBLIC_API_URL` to the real backend URL.
- Build uses `.env.local` values incorrectly for production.
- Deployment environment variable naming or scope is misunderstood.

### 1.6 What remains true even after fixing the API URL

Even if the API URL is corrected, **AI workflow endpoints may still fail** due to IDEA-02.

---

## 2. Root cause 2 — Frontend AI endpoint prefix mismatch

### 2.1 Origin

Backend:
- `apps/api/app/api/routes/ai/__init__.py` creates `APIRouter(prefix="/ai", ...)`
- sub-routers are included directly, so final routes are `/ai/tasks`, `/ai/roadmap`, `/ai/tech-stack`, `/ai/architecture`, `/ai/prd`, `/ai/pitch-deck`, `/ai/market-grounded`, `/ai/strategy/analyze`, `/ai/labs/github`, and so on.

Frontend:
- several hooks/pages call `/ai/v1/roadmap`, `/ai/v1/tech-stack`, `/ai/v1/architecture`, `/ai/v1/prd`, `/ai/v1/pitch-deck`, `/ai/v1/labs/github`, `/ai/v1/labs/investor`, `/ai/v1/labs/mentor`, `/ai/v1/labs/recruiter`, `/ai/v1/market-grounded`, `/ai/v1/competitors-grounded`, `/ai/v1/risks-grounded`, `/ai/v1/strategy/analyze`, `/ai/v1/strategy/link-to-roadmap`, and similar.

### 2.2 Propagation

1. Frontend builds request URL as:
   - base URL: `.../api/v1`
   - path: `/ai/v1/roadmap`
   - full: `.../api/v1/ai/v1/roadmap`
2. Backend expects:
   - `/api/v1/ai/roadmap`
3. Mismatch yields wrong path or 404.

### 2.3 Dependent components

- `useRoadmaps`
- pages that call AI generation endpoints
- `useAICredentials`
- `useAITask`
- any page that calls `/ai/v1/...`

### 2.4 Why this is independent of IDEA-01

- IDEA-01 is about **where** the request is sent.
- IDEA-02 is about **what path** is sent.
- Both must be corrected for AI workflows to work.

---

## 3. Root cause 3 — Committed server-side secret in `.env.local`

### 3.1 Origin

File: `apps/web/.env.local`

Contains `CLERK_SECRET_KEY=sk_test_...`.

### 3.2 Propagation risk

1. File is committed to the repository working tree.
2. If the repo or file is shared, cloned, or exposed, the secret may leave the intended environment.
3. Depending on key scope, Clerk backend actions could be abused.

### 3.3 Dependent components

- Clerk backend integration
- deployment secret management process

### 3.4 Correction principle

The file should be treated as local environment config only, and the secret should live only in the proper server-side secret storage for each environment.

---

## 4. Root cause 4 — Production environment not independently verified

### 4.1 Origin

This is not a code defect. It is an evidence limitation.

### 4.2 Propagation

1. Code may be correct.
2. But the system cannot be declared production-ready without verifying:
   - Vercel `NEXT_PUBLIC_API_URL`
   - Vercel `CLERK_SECRET_KEY` separation
   - Render backend env vars if applicable
   - DB connectivity and migration state
   - Redis configuration
   - Clerk production keys and allowed origins

### 4.3 Dependent components

- frontend deployment
- backend deployment
- auth
- AI
- DB
- Redis

---

## 5. Root cause dependency map

```
IDEA-01: production API URL resolves to localhost
  ├── base-url resolver
  ├── .env.local localhost default
  ├── Vercel/Render env configuration
  ├── useApiClient()
  ├── all API-dependent frontend features
  └── normalized error message "Cannot connect to API server at http://localhost:8000"
        └── "No projects found"

IDEA-02: frontend AI paths use /ai/v1/... but backend mounts at /ai/...
  ├── frontend AI hook/page endpoint strings
  ├── backend AI router prefix="/ai"
  └── AI generation workflows fail even if API URL is correct

IDEA-03: CLERK_SECRET_KEY in .env.local
  ├── .env.local committed locally
  ├── possible exposure path
  └── Clerk backend actions depending on key scope

IDEA-04: production environment not verified
  ├── Vercel env vars
  ├── Render env vars
  ├── Clerk config
  ├── Supabase DB
  ├── Upstash Redis
  └── all production claims
```

---

## 6. Largest downstream impact

1. IDEA-01 — blocks essentially all API-dependent frontend behavior in production.
2. IDEA-02 — blocks or corrupts AI generation workflows even if IDEA-01 is fixed.
3. IDEA-03 — security/secrets exposure risk depending on key scope and exposure path.
4. IDEA-04 — blocks confident production readiness declaration.

---

## 7. What is not a root cause

- The existence of mock providers in backend code is not, by itself, a root cause of the reported production failure. It is a separate production-readiness question.
- The existence of untracked speculative components is not a root cause of the production API failure.
- The local dev SQLite/Redis state is not a root cause of the production failure, but it can hide production dependency behavior.

---

*End of root cause analysis.*
