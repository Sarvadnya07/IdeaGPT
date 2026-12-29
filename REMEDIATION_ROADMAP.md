# IdeaGPT — Remediation Roadmap

**Date:** 2026-12-25
**Status:** investigation-only; no fixes executed in this audit.
**Order:** by priority and dependency.

---

## 1. P0/P1 remediation

### 1.1 Fix production frontend API URL

Steps:
- Set `NEXT_PUBLIC_API_URL` to the real backend URL in the production hosting environment.
- Confirm Vercel does not treat `apps/web/.env.local` as the production source for this variable.
- Remove `CLERK_SECRET_KEY` from committed `.env.local`.
- Add a build/runtime assertion that fails loudly if a production build would use a localhost API URL.
- Update deployment docs to make the production API URL requirement explicit and non-optional.

Verification:
- Load the deployed frontend and confirm API requests go to the real backend.
- Confirm project list and other API-dependent UI work.

### 1.2 Align frontend AI endpoint paths with backend

Steps:
- Choose one canonical prefix convention.
- Update all frontend AI call paths to match the backend route tree.
- Add a contract check that compares frontend endpoint usage against the backend route table or OpenAPI schema.

Verification:
- Call each AI workflow path in a controlled environment and confirm it reaches the intended backend handler.

---

## 2. P2 remediation

### 2.1 Verify production environment

Steps:
- Inspect Vercel environment variables.
- Inspect Render backend environment variables if applicable.
- Confirm Clerk publishable/secret key separation.
- Confirm `CLERK_AUTHORIZED_PARTY` and JWKS reachability if used.
- Confirm Supabase DB connectivity and migration head.
- Confirm Redis configuration if any production feature depends on it.

Verification:
- Confirm production health and API connectivity.
- Confirm provider readiness if AI features are intended to be real.

### 2.2 Verify authenticated user journeys

Steps:
- Use an authorized test session or test credentials.
- Verify sign-in, project creation, idea creation, evaluation, reports, and logout.
- Verify AI generation flows after the route prefix fix.

Verification:
- Confirm the core dashboard journey works end to end.

### 2.3 Verify database parity and backup readiness

Steps:
- Compare live DB schema with current migration head.
- Confirm backup/restore procedure is documented and tested.

Verification:
- Confirm deployed schema matches head.
- Confirm restore can be performed and verified.

---

## 3. P3 remediation

### 3.1 Reduce dual-client misuse risk

Steps:
- Keep the public client warning prominent.
- Audit protected flows to ensure they use the authenticated client.

Verification:
- Confirm no protected flow uses the unauthenticated client.

### 3.2 Resolve untracked speculative components

Steps:
- Decide integrate/archive/remove for the untracked execution components.
- Do this only in a separately authorized action.

Verification:
- Confirm the active route tree does not depend on unintended components.

### 3.3 Clarify `packages/ui` content component

Steps:
- Determine whether `ContentSection.tsx` is used.
- If not, reclassify or remove in a separate action.

Verification:
- Confirm actual usage status.

---

## 4. P4 / informational

- Inject `git_sha` properly in production builds.
- Clean up local SQLite test DB files if desired.
- Keep endpoint catalog aligned with route tree.

---

## 5. Dependency order

1. Fix production API URL and remove committed secret.
2. Align frontend AI paths.
3. Verify production environment and auth.
4. Verify DB parity and authenticated journeys.
5. Address lower-priority maintainability items.

---

*End of remediation roadmap.*
