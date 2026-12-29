# MINIMAL REMEDIATION PLAN — IdeaGPT

Date: 2026-12-25
Status: **PLAN ONLY. Nothing below has been implemented.** Awaiting explicit approval.

## Priority order
1. P0 — none confirmed.
2. P1 — ID-01 production API URL (config + production guard).
3. P1 dependency — cloud environment verification (ID-10).
4. P2 — environment/reliability verification (ID-06, ID-07, ID-11..ID-14).
5. P3 — SSE event contract (ID-02), public-route matcher decision (ID-03), quality/process items (ID-04, ID-05, ID-08, ID-09).

---

## ID-01 (P1) Production localStorage/localhost API URL

1. **Root cause:** Next.js inlines `NEXT_PUBLIC_API_URL` at build time; `getApiBaseUrl()` accepts any configured value in production, including `http://localhost:8000/api/v1`. The deployed symptom means the bundle used by the browser had a localhost value (Vercel Production env value is unverified; a local production build using `.env.local` produces the same result).
2. **Affected files:**
   - Cloud (not a file): Vercel Production and Preview environment variable `NEXT_PUBLIC_API_URL`.
   - Code: `apps/web/lib/api/base-url.ts` (minimal guard).
3. **Existing behavior:** `getApiBaseUrl()` returns `configured.replace(/\/+$/, "")` for any non-empty configured value; only missing config falls back to localhost in non-production.
4. **Desired behavior:** production never uses a loopback API URL; misconfigured production builds fail with the clear "API endpoint is not configured..." message instead of trying localhost.
5. **Proposed change (code, minimal):**
   In `apps/web/lib/api/base-url.ts`, add a helper and apply it to the configured value only when `process.env.NODE_ENV === "production"`:

   ```ts
   function isLoopbackUrl(value: string): boolean {
     try {
       const host = new URL(value).hostname.toLowerCase();
       return host === "localhost" || host === "127.0.0.1" || host === "0.0.0.0" || host === "[::1]" || host === "::1";
     } catch {
       return true;
     }
   }
   ```
   In `getApiBaseUrl()`:
   ```ts
   if (configured) {
     if (process.env.NODE_ENV === "production" && isLoopbackUrl(configured)) {
       return "";
     }
     return configured.replace(/\/+$/, "");
   }
   ```
   (Keep the existing non-production localhost fallback unchanged.)
6. **Why necessary:** a production bundle with localhost fails every request; the guard makes the failure explicit and prevents silent localhost use if the env variable is wrong again.
7. **Regression risks:** valid non-localhost production URLs unaffected; misconfigured builds now return the existing config error message (intended). `next.config.mjs` CSP `apiOrigin` would be null for an invalid value; CSP stays restrictive.
8. **Dependencies:** Vercel env access to set the real API URL and redeploy. `NEXT_PUBLIC_*` requires rebuild, not runtime-only change.
9. **Required tests:** existing `apps/web/tests/api-client.test.ts` and `api-errors.test.ts`; add a small unit test for `getApiBaseUrl` production + loopback and production + valid URL behavior; run `pnpm --filter web run typecheck`, `lint`, `test`, `build`; after deploy verify browser Network tab uses the HTTPS API URL and no `localhost:8000` string exists in the production bundle.
10. **Rollback:** revert the single guard commit; cloud env rollback is done in Vercel by restoring the previous value and redeploying.
11. **External access required:** YES for the Vercel variable and redeploy. No cloud change is done in this phase.

**Cloud action (separate approval):** In Vercel → Project → Settings → Environment Variables, set `NEXT_PUBLIC_API_URL` to the real HTTPS Production backend URL ending `/api/v1` for Production scope and to the real Preview API URL for Preview scope. Redeploy both. Do not put localhost there.

---

## ID-02 (P3) SSE event contract

1. **Root cause:** frontend handles `task_update`; backend emits `progress` and sends result only inside `done`.
2. **Affected files:** `apps/web/hooks/useAITask.ts` (only; backend emits valid events).
3. **Existing behavior:** `eventType === "task_update"` branch (line 110) never runs; `done` (line 117) only sets streaming false; backend `progress` (tasks.py:184) is ignored.
4. **Desired behavior:** handle `progress` updates and parse the `done` payload (set task state) before stopping.
5. **Proposed change:** change `"task_update"` to `"progress"` (or accept both) and in the `done` branch parse `dataStr` and merge the task payload when valid. Keep `error` behavior.
6. **Why necessary:** fixes a real contract mismatch if the stream hook is used.
7. **Regression risks:** low; hook currently has no call sites; malformed JSON is already caught.
8. **Dependencies:** none.
9. **Required tests:** existing frontend tests; add a unit test for `useAITaskStream` handling `progress` and `done`; run typecheck/lint/test/build.
10. **Rollback:** revert the hook edit.
11. **External access required:** NO.

---

## ID-03 (P3, likely) Public pages behind Clerk protection

1. **Root cause:** `isPublicRoute` in `apps/web/proxy.ts` was not extended for `/pricing`, `/faq`, `/changelog`, `/api-docs`.
2. **Affected files:** `apps/web/proxy.ts` (if product confirms these pages are public).
3. **Existing behavior:** production `clerkMiddleware` calls `auth.protect()` on those paths.
4. **Desired behavior:** public marketing/docs pages accessible without sign-in; app/dashboard routes remain protected.
5. **Proposed change:** add these entries to `isPublicRoute` only after product confirmation:
   `"/pricing(.*)", "/faq(.*)", "/changelog(.*)", "/api-docs(.*)"`.
6. **Why necessary:** unauthenticated users are currently redirected away from public pages.
7. **Regression risks:** low; these are static content pages and do not call protected APIs. Verify no secret content on them.
8. **Dependencies:** product intent confirmation.
9. **Required tests:** `pnpm --filter web run typecheck`, `lint`, `test`, `build`; manual unauthenticated check of the four routes after a Preview deploy.
10. **Rollback:** remove the added matcher entries.
11. **External access required:** Preview verification (optional).

---

## ID-04 (P3) Full-style flake8 debt

1. **Root cause:** pre-existing PEP8/style violations; CI intentionally gates only fatal codes (`E9,F63,F7,F82`) per `.flake8`.
2. **Affected files:** many under `apps/api/app` (e.g., 425 E501, 183 F401, 163 E302).
3. **Existing behavior:** CI gate passes; full `flake8 app` exits 1.
4. **Desired behavior:** no action required for production. Optional: keep full-style lint out of the gate or clean incrementally.
5. **Proposed change:** none now (avoid broad formatting changes; that violates minimal-diff rule).
6. **Why not now:** not a runtime or security defect; large diff would risk unrelated modifications.
7. **Regression risks:** if changed later, broad reformat can conflict with user work.
8. **Dependencies:** none.
9. **Required tests:** CI-equivalent flake8 gate and pytest if ever changed.
10. **Rollback:** not applicable.
11. **External access required:** NO.

---

## ID-05 (P3) Live authenticated E2E gap

1. **Root cause:** existing authenticated E2E specs mock APIs with `page.route` and local test auth; no authorized live Clerk session was available.
2. **Affected files:** no code change required. Test environment/credentials only.
3. **Existing behavior:** local specs exercise UI against mocks.
4. **Desired behavior:** at least one authenticated pass against Preview with the real backend and Clerk test instance before production rollout.
5. **Proposed change:** no repo change; run the manual checklist in `AUTHENTICATED_E2E_VERIFICATION.md` after ID-01 and cloud env verification. Add live integration specs only if separately approved.
6. **Why necessary:** mocked tests do not prove deployed integration, auth, or tenant isolation.
7. **Regression risks:** none (test activity only; use test accounts/data per policy).
8. **Dependencies:** authorized Clerk Preview account; working Preview backend; owner approval to create test data.
9. **Required tests:** the 12 manual steps in `AUTHENTICATED_E2E_VERIFICATION.md`, plus 401/403 cross-tenant checks.
10. **Rollback:** delete test data created in Preview only.
11. **External access required:** YES.

---

## Environment and reliability actions (no source change unless requested)

| ID | Action | Approval needed | Verification |
|---|---|---|---|
| ID-10 | Vercel Production/Preview `NEXT_PUBLIC_API_URL` set to real HTTPS API URLs; confirm Clerk env scopes; redeploy | YES | Browser Network tab + build no longer contains localhost; build-time env check |
| ID-06 | Render `CORS_ORIGINS` equals exact Preview/Production web origins; no `*` | YES | `curl -i -X OPTIONS` preflight from allowed origin; browser check |
| ID-07 | Confirm Render `REDIS_URL`/`RATE_LIMIT_STORAGE_URL` points to Upstash with TLS; separate per environment | YES | `/health/ready` shows `redis: connected`; rate-limit test across two requests |
| ID-11..ID-14 | Confirm Render services, Supabase schema/backups, Upstash scope, Clerk instance/redirect URLs are separated between Preview and Production | YES | Read-only dashboards; non-production clone for `alembic check` |
| ID-08 | Confirm Vercel root directory and which `vercel.json` applies | YES | Vercel build logs |
| ID-09 | Ensure PR / CI runs for branch `fix/ghcr-oci-label` | Optional | GitHub Actions run |
| ID-15 | Run `pip-audit -r apps/api/requirements.txt` in CI or locally after installing | Optional | Audit report |

## Files to modify if all approved (code only)

1. `apps/web/lib/api/base-url.ts` — production loopback guard (ID-01).
2. `apps/web/hooks/useAITask.ts` — SSE event handling (ID-02).
3. `apps/web/proxy.ts` — public route entries, only if approved (ID-03).

No other source, config, dependency, migration, database, or cloud change is planned in this minimal set.

## Approval request

- Approve ID-01 code guard + Vercel env/redeploy (cloud action separate).
- Approve ID-02 (safe, small).
- Decide ID-03 (add public routes or leave protected).
- Provide/approve access or manual verification for ID-05 and cloud checks.
- ID-04 is recommended to skip for now (no code change).
