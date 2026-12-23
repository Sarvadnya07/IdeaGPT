# Browser E2E Acceptance Results (Phase 8)

**Date:** 2026-12-23
**Status:** **BLOCKED (live unmocked staging run)** / **READY (unmocked spec authored)**

## 1. Existing Mocked Specs vs. Live Acceptance
- Existing specs in `apps/web/e2e/` (`auth-boundary.spec.ts`, `tenant-authorization.spec.ts`) intercept `**/api/v1/projects/**` with `page.route(...)` mocks and use `authenticateAsTestUser(...)`. They validate UI logic only — **not** live Clerk, FastAPI, PostgreSQL, or AI inference.

## 2. New Unmocked Staging Spec
- Created [staging-real-acceptance.spec.ts](file:///c:/Users/ASUS/Desktop/01_STUDY_AND_DEVELOPMENT/STUDY/DEVELOPMENT/PROJECTS/IdeaGPT/apps/web/e2e/staging-real-acceptance.spec.ts):
  - Zero `page.route()` mocks, zero fake auth helpers, zero synthetic AI payloads.
  - Explicitly skips with `BLOCKED` reason when `STAGING_BASE_URL`, `STAGING_CLERK_EMAIL_A`, and `STAGING_CLERK_PASSWORD_A` are unset.
  - Exercises: real Clerk sign-in → create idea → reload persistence → logout → protected route redirect → re-login → retrieve saved idea → assert zero console errors.

## 3. Execution Command (Once Staging Is Live)
```powershell
$env:STAGING_BASE_URL="https://<staging-frontend-url>"
$env:STAGING_CLERK_EMAIL_A="<test-user-a-email>"
$env:STAGING_CLERK_PASSWORD_A="<test-user-a-password>"
pnpm --filter web exec playwright test e2e/staging-real-acceptance.spec.ts
```
