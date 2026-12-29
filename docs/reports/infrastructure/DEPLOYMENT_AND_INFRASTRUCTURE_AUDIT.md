# IdeaGPT — Deployment and Infrastructure Audit

**Date:** 2026-12-25
**Scope:** Vercel, Render, Supabase, Upstash, Clerk, and deployment configuration claims.
**Limitation:** live provider dashboards and environment variable stores were not accessible from this environment.

---

## 1. Vercel

### 1.1 Likely architecture

- Frontend: Next.js on Vercel.
- Expected env vars:
  - `NEXT_PUBLIC_API_URL` = real backend URL
  - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` = Clerk publishable key
  - `CLERK_SECRET_KEY` = server-side only

### 1.2 Findings

- VERCEL-01: the current repo `.env.local` contains `NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1`. If that value is used as the production default, the frontend will fail.
- VERCEL-02: `.env.local` also contains `CLERK_SECRET_KEY`. That should not be treated as a deployment-ready file.
- VERCEL-03: the current repository working tree also includes the audit reports I wrote during this investigation. Those are new untracked files in this working tree and should not be confused with the application’s deployment configuration.

---

## 2. Render

### 2.1 Likely architecture

- Backend: FastAPI service, likely started with `uvicorn app.main:app --host 0.0.0.0 --port $PORT`.
- Expected env vars: API keys, CORS, DB URL, Redis URL, Clerk keys if used server-side.

### 2.2 Findings

- RENDER-01: a preview URL was previously referenced as `https://ideagpt-api-preview.onrender.com/api/v1`.
- RENDER-02: current Render service state and env vars are not verifiable here.
- RENDER-03: backend startup and health model are sound in code; live deployment status is unknown.

---

## 3. Supabase / PostgreSQL

### 3.1 Findings

- DB-01: backend supports Supabase-style pooling and TLS handling.
- DB-02: migration head locally is `e3f4a5b6c7d8`.
- DB-03: live DB schema, connectivity, and migration state are not verifiable here.
- DB-04: backup/restore readiness is documented in `docs/OPERATIONS.md` but not verified live.

---

## 4. Upstash / Redis

### 4.1 Findings

- REDIS-01: backend supports Upstash TLS normalization.
- REDIS-02: Redis is currently unconfigured locally.
- REDIS-03: production Redis dependency scope is not fully verified.
- REDIS-04: failure behavior for Redis-dependent features is not fully proven in this environment.

---

## 5. Clerk

### 5.1 Findings

- CLERK-01: frontend uses Clerk middleware and publishable key.
- CLERK-02: backend verifies Clerk JWT through JWKS.
- CLERK-03: `.env.local` contains both publishable and secret keys.
- CLERK-04: production Clerk environment separation is not independently verified.
- CLERK-05: authenticated browser verification is blocked here.

---

## 6. Deployment configuration separation

### 6.1 Findings

- DEPLOY-01: the production API URL contract is the most important separation issue.
- DEPLOY-02: `.env.local` is a local file and should not be treated as the production source of truth.
- DEPLOY-03: deployment docs describe local and generic production placeholders but do not hard-enforce the production API URL requirement.

---

## 7. Infrastructure summary

- Code-side deployment model is reasonable.
- Major uncertainty: whether production environments are configured correctly, especially `NEXT_PUBLIC_API_URL` and Clerk secret separation.
- Live verification of Vercel, Render, Supabase, Upstash, and Clerk is BLOCKED from this environment.

---

*End of deployment and infrastructure audit.*
