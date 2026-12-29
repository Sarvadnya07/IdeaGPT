# AUTHENTICATION VERIFICATION REPORT — IdeaGPT

Date: 2026-12-25
Live authenticated session: NOT AVAILABLE. No Clerk test account, no Preview SSO access, and no production user credentials were used. No user or data was created.

## 1. Code and automation verified

### Frontend middleware (`apps/web/proxy.ts`)
- `clerkMiddleware` runs on all routes (matcher excludes Next.js internals/static files, includes `/api|trpc` and `/__clerk/:path*`).
- In production, every route not in `isPublicRoute` calls `await auth.protect()`.
- Public matcher: `/`, `/about(.*)`, `/docs(.*)`, `/privacy(.*)`, `/terms(.*)`, `/security(.*)`, `/sign-in(.*)`, `/sign-up(.*)`, `/api/webhooks(.*)`.
- Dev/test bridge: `ideagpt_test_session` cookie or `x-playwright-test-user` header bypasses protection only when `NODE_ENV !== "production"`. Test-auth helper (`apps/web/e2e/helpers/test-auth.ts`) sets those plus localStorage token.
- **ID-03 still open (P3, requires product decision):** `/pricing`, `/faq`, `/changelog`, `/api-docs` pages exist in the working tree but are NOT in `isPublicRoute`; in production they would redirect to sign-in. No change made.

### Backend authentication (`apps/api/app/api/dependencies/auth.py`, `app/core/security.py`)
- `HTTPBearer(auto_error=True)` extracts the Bearer token.
- `ClerkAuth.verify_token()`:
  - test mode only when `APP_ENV == "test"` and `CLERK_JWT_TEST_SECRET` set (HS256, explicit algorithm check);
  - otherwise RS256 only; JWKS fetched from issuer derived from `CLERK_PUBLISHABLE_KEY` or explicit `CLERK_JWT_ISSUER`; cache 5 min; verifies signature, `exp`, `nbf`, `iat`, `iss` (required in production), `sub`; optional `azp` via `CLERK_AUTHORIZED_PARTY`.
  - misconfiguration fails closed (production requires issuer; missing JWKS URL gives 500 for auth misconfig).
- First login creates a user from verified JWT claims only (`sub`, optional email/name), handles concurrent creation with `IntegrityError` retry.
- Every inspected user/AI/project/evaluation/analytics/credential route uses `Depends(get_current_user)`. Metrics/config/diagnostics use `verify_metrics_auth` (Bearer token or `METRICS_SCRAPE_TOKEN`), returning 401 without credentials.
- Error contract: 401 for missing/invalid/expired token; 403 possible from HTTPBearer when header is absent/malformed at the security layer (live Preview returns 401 for missing token; both are rejections). DB errors → 503.

### Automated tests
- Backend suite: 322 passed, 4 skipped (includes `test_auth.py`, `test_security_hardening.py`, tenant/ownership tests).
- Frontend suite: 25 files, 201 tests passed.
- E2E specs exist (17 files under `apps/web/e2e`), but they use mocked API routes (`page.route`) and the local test-auth bridge. They were NOT executed in this pass and do not prove live Preview integration.

## 2. Live Preview checks performed (unauthenticated only)

Base: `https://ideagpt-api-preview.onrender.com`

| Check | Result |
|---|---|
| `GET /api/v1/projects/` no token | 401 `Not authenticated` |
| `GET /api/v1/ai/providers` no token | 401 `Not authenticated` |
| `GET /api/v1/ai/tasks/nonexistent` no token | 401 `Not authenticated` |
| `GET /health/config` no token | 401 `Authentication credentials required for metrics endpoint` |
| `GET /api/v1/projects/` with `Authorization: Bearer invalid.token.value` | 401 `Invalid authentication token` |

This confirms the Preview backend rejects unauthenticated and malformed-token requests. It does not prove valid-token acceptance or tenant isolation.

## 3. Identity, tenant isolation, and session behavior (static evidence)

- User lookup/scoping uses `User.clerk_id`; route handlers pass `current_user.id` to services; e.g. `project_service.get_project(db, project_id, current_user.id)`, `evaluation_service.get_evaluation(db, evaluation_id, current_user.id)`.
- `evaluation_routes` verifies idea ownership before comparing evaluations; `search` filters by `Project.user_id`.
- Frontend `useApiClient` attaches `Authorization: Bearer <token>` from Clerk `getToken()`; 401 shows session-expired message; 403 shows access-denied message (not a re-login loop).
- Sign-out is handled by Clerk UI; no custom logout endpoint was found. The dev test bypass is disabled in production.
- Vercel Preview deployment is SSO-protected (302 to Vercel login), which also blocks unauthenticated browser access.

## 4. Not verified

- Sign-up, sign-in, auth callback, session persistence, sign-out in a live browser.
- Valid Clerk JWT acceptance on the Preview backend.
- Cross-user access attempts with two real accounts (tenant isolation).
- Production Clerk instance, redirect URLs, callback URLs, webhooks, allowed origins.
- Live E2E flow for any of the 16 journeys. This remains **blocked by unavailable authorized access**.

## 5. Manual verification steps (when an authorized account is available)

Use a Preview-only Clerk test account and a second account (User B). Do not use production data.

1. Open the Preview branch alias URL in a browser logged into Vercel (to pass deployment protection).
2. Sign up/in; confirm redirect to `/dashboard` and no console errors.
3. In DevTools → Network, confirm API calls go to `https://ideagpt-api-preview.onrender.com/api/v1/...` with a Bearer token and 2xx/expected status.
4. Reload `/dashboard`; confirm session persists.
5. Create a project; confirm `POST /api/v1/projects/` returns 201 and appears in the list.
6. Open project → run one AI workflow → confirm result and artifact persisted; test one report download.
7. Delete the test project; confirm removal.
8. Sign out; confirm protected route redirects to sign-in.
9. With User B, open User A's project/evaluation URL; confirm 401/403/404 with no data. Try the API directly with User B's token.
10. Confirm `/pricing`, `/faq`, `/changelog`, `/api-docs` behave as decided for ID-03.
11. Check backend logs for 5xx and absence of token values.

## 6. Conclusion

Local code and automated tests show a sound Clerk JWT + middleware design and all inspected endpoints require auth. Live Preview unauthenticated checks pass. **Authenticated E2E and tenant-isolation testing on Preview/Production are still NOT VERIFIED** and block production readiness. ID-03 needs a product decision.
