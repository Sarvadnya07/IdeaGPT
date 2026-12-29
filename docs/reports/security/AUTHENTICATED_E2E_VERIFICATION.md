# AUTHENTICATED END-TO-END VERIFICATION — IdeaGPT

Date: 2026-12-25
Status: **Live authenticated E2E NOT RUN.** No authorized Clerk session, Preview/Production credentials, or browser automation against the deployed app was available in this environment. No fake users, production data, or cloud changes were created.

## 1. What was verified (static and automated evidence)

- Frontend build: 30 routes generated (see `SECURITY_AND_QUALITY_AUDIT.md` for commands/results).
- Frontend unit tests: 24 files, 189 tests passed.
- Backend tests: 322 passed, 4 skipped.
- Playwright config (`apps/web/playwright.config.ts`) targets `http://localhost:3000` and starts `pnpm dev` locally.
- 17 E2E spec files exist under `apps/web/e2e/`, including `auth.spec.ts`, `auth-boundary.spec.ts`, `authenticated-project-workflow.spec.ts`, `tenant-authorization.spec.ts`, `security.spec.ts`, `staging-real-acceptance.spec.ts`.
- Test authentication fixture (`apps/web/e2e/helpers/test-auth.ts`) uses dev-only cookies/headers (`ideagpt_test_session`, `ideagpt_test_token`) and localStorage. `apps/web/proxy.ts` accepts this bypass only when `NODE_ENV !== "production"`.
- `authenticated-project-workflow.spec.ts` mocks API responses with `page.route("**/api/v1/...")` for projects, ideas, and evaluations. It validates browser UI behavior against mocks, not a live backend. It does not prove API integration or tenant isolation.
- `apps/web/proxy.ts` production behavior: `clerkMiddleware` calls `await auth.protect()` for every route not in `isPublicRoute`. Public matcher: `/`, `/about(.*)`, `/docs(.*)`, `/privacy(.*)`, `/terms(.*)`, `/security(.*)`, `/sign-in(.*)`, `/sign-up(.*)`, `/api/webhooks(.*)`.
- Note: `/pricing`, `/faq`, `/changelog`, and `/api-docs` are NOT in the public matcher, although these pages exist (untracked working-tree pages). In production these routes would invoke `auth.protect()`. See register ID-03.
- Backend auth dependency (`apps/api/app/api/dependencies/auth.py`): `HTTPBearer` extracts Bearer token; `ClerkAuth.verify_token()` verifies RS256 JWT via JWKS; `sub` required; user looked up/created by `clerk_id`. Every route inspected in the AI, project, idea, evaluation, roadmap, user, analytics, and credential routers depends on `get_current_user`, except public health/liveness/readiness endpoints.
- Automated backend tests include `test_auth.py`, `test_security_hardening.py`, `test_ai_gateway_security.py`, and `test_ai_gateway_security_hardening.py`; the suite passed.

## 2. Journey matrix

Actual result column: "Not run live" means no deployed authenticated session was tested in this audit. Static route match was checked; API route match for AI endpoints is in `AI_API_CONTRACT_AUDIT.md`.

| # | Journey | Frontend route | Backend endpoint | Auth required | Expected | Actual result | Coverage |
|---|---|---|---|---|---|---|---|
| 1 | Homepage access | `/` | none | No (public matcher) | 200 page | Not run live; static route built (`○ /`) | Build |
| 2 | Sign-up | `/sign-up/[[...sign-up]]` | Clerk hosted | No | Clerk sign-up flow | Not run live | E2E spec exists; not run |
| 3 | Sign-in | `/sign-in/[[...sign-in]]` | Clerk hosted | No | Clerk sign-in flow | Not run live | E2E spec exists; not run |
| 4 | Auth callback | `/__clerk/:path*` | Clerk | No | Session set, redirect | Not run live | Middleware matcher in `proxy.ts` |
| 5 | Session persistence | all protected routes | Clerk middleware | Yes | Session persists; reload stays signed in | Not run live | Not verified |
| 6 | Dashboard loading | `/dashboard` | `GET /api/v1/projects/` (and user profile) | Yes | Workspace renders | Not run live | Unit test `dashboard-workspace.test.tsx` passed; E2E mock spec exists |
| 7 | Project creation | `/projects/new` | `POST /api/v1/projects/` (`project_routes.py`) | Yes | 201, redirect to dashboard | Not run live | Route matches; E2E mock spec exists; unit tests passed |
| 8 | Project listing | `/dashboard` | `GET /api/v1/projects/` | Yes | List returned | Not run live | Unit tests passed |
| 9 | Project selection | `/projects/[slug]` | `GET /api/v1/projects/{project_id}` | Yes | Project opens | Not run live | Unit tests passed |
| 10 | AI workflow execution | AI pages (`/ai-analysis`, `/prd-generator`, etc.) | `POST /api/v1/ai/...` | Yes | 2xx AI result | Not run live | Route matrix all YES (`AI_API_CONTRACT_AUDIT.md`); unit tests mock Axios |
| 11 | Report generation | `/reports`, `/projects/[slug]/reports` | `GET /api/v1/ai/artifacts`, `GET /api/v1/evaluations/...` | Yes | Artifacts/reports listed | Not run live | Unit tests passed |
| 12 | Report download | `/projects/[slug]/analysis` | `POST /api/v1/exports/{markdown\|json}` or `GET /api/v1/evaluations/{id}/export` | Yes | File content returned | Not run live | Route matches for markdown/json |
| 13 | Project deletion | `/projects/[slug]` Danger Zone | `DELETE /api/v1/projects/{project_id}` | Yes | Deleted, redirect | Not run live | Route matches; E2E mock spec exists |
| 14 | Sign-out | Clerk UI | Clerk | Yes | Session cleared | Not run live | Not verified |
| 15 | Protected route behavior | any non-public route | none (middleware) | Yes | Redirect to sign-in | Not run live | `auth-boundary.spec.ts` exists; not run |
| 16 | Unauthorized API behavior | API call without token | any protected endpoint | Yes | 401/403, no data | Not run live | `test_auth.py` passed in suite |
| 17 | Tenant isolation | project/evaluation/AI pages | all user-scoped endpoints | Yes | Other user's resource denied (404/403) | Not run live | Backend tests + `tenant-authorization.spec.ts` exist; not run |

## 3. Manual verification steps (Preview first, then Production)

Use a real Clerk test account for Preview and a real account for Production. Do not create test data in Production unless approved.

1. Open the Preview URL. Confirm `/` loads and `/pricing`, `/faq`, `/changelog`, `/api-docs` behave as intended.
2. Open browser dev tools → Network. On sign-in, confirm Clerk requests succeed and no request goes to `localhost:8000`.
3. Sign up / sign in. Confirm redirect to `/dashboard`.
4. Reload `/dashboard`; confirm session persists.
5. Check backend logs for successful JWT verification and user sync.
6. Create a project; confirm `POST /api/v1/projects/` returns 201 and the project appears in the list.
7. Open the project; run one AI workflow (e.g., strategy analysis or PRD); confirm the request URL is the Preview API URL and returns 2xx.
8. Generate/list reports; download a Markdown export; confirm file content.
9. Delete the test project; confirm it disappears.
10. Sign out; confirm a protected route redirects to sign-in.
11. With a second account, try to open the first account's project URL/API resource; confirm 403/404 and no data leak.
12. In backend logs, confirm no 5xx errors, no credential values, and CORS headers present for the web origin.

## 4. Limitations

- This report does not claim authenticated E2E success.
- The Playwright specs that exist use mocks/test auth and were not executed in this audit.
- Run the steps above after the P1 API URL fix and after Preview environment variables are verified.
