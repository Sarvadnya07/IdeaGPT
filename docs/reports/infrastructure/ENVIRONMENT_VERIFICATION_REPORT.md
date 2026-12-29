# ENVIRONMENT VERIFICATION REPORT — Preview / Production

Date: 2026-12-25
Read-only checks only. No Vercel/Render/env/deployment change was made. No secret value was printed.

## 1. Access available

| Platform | Access | Result |
|---|---|---|
| Vercel CLI | Logged in as `sarvadnya07`, scope `sarvadnya07s-projects` | Read-only project/env/deployment inspection worked |
| Vercel API token | `VERCEL_TOKEN` absent; CLI login used | n/a |
| Render API | `RENDER_API_KEY` absent | Service settings/logs not inspectable; public health checks only |
| Supabase / Upstash / Clerk dashboards | No access | UNVERIFIED |

Temporary CLI link/pull steps were done in system temp directories; the temp env files were deleted. No `.vercel` dir or `.env` file was created in the repository (checked afterwards).

## 2. Vercel project configuration

Two Vercel projects are connected to the same GitHub repo `Sarvadnya07/IdeaGPT`:

| Project | Root Directory | Build Command | Output | Production Branch | Latest Production URL |
|---|---|---|---|---|---|
| `idea-gpt-web` | `apps/web` | `pnpm build` | `.next` | `main` | `https://idea-gpt-web.vercel.app` |
| `ideagpt` | `.` | `turbo build` | default | `main` | `https://ideagpt.vercel.app` |

- `idea-gpt-web` is the project that matches this repo's `apps/web/vercel.json` and has the Preview API variable.
- `ideagpt` has backend-style variables (`APP_ENV`, `DATABASE_URL`, `REDIS_URL`, `CORS_ORIGINS`, provider keys, Clerk keys) on Vercel and no `NEXT_PUBLIC_API_URL`. It is a second, older project on the same repo.
- **Finding ID-07 (P2):** duplicate Vercel projects for one repo with different root/build settings. Risk of deploying the wrong project or inconsistent behavior. Needs a product/cloud decision; not changed.

## 3. `idea-gpt-web` environment variables (names/scopes only)

Preview scope (`vercel env ls` + temp `vercel env pull --environment=preview`):

| Variable | Scope | Type | Verified |
|---|---|---|---|
| `NEXT_PUBLIC_API_URL` | **Preview only** | Config | Value parsed from temp pull: `protocol=https`, `hostname=ideagpt-api-preview.onrender.com`, `path=/api/v1`, no credentials, no query. **Valid HTTPS Preview URL ending `/api/v1`.** |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Production, Preview | Config | present |
| `CLERK_SECRET_KEY` | Production, Preview | Secret | present (not printed) |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | Production, Preview | Secret | present |
| `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | Production, Preview | Secret | present |
| `NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL` | Production, Preview | Secret | present |
| `NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL` | Production, Preview | Secret | present |

Production scope:
- `NEXT_PUBLIC_API_URL` is **NOT present** in Production (`vercel env ls --environment production` returned only the Clerk variables).
- **Finding ID-06 (P1 for Production):** Production builds of `idea-gpt-web` have no `NEXT_PUBLIC_API_URL`. With the current production guard, `getApiBaseUrl()` returns `""`; the app shows the configuration error. With the old code, missing env also returned `""` in production. This is a confirmed Production blocker. Correction needs separate cloud approval (add variable with the Production API URL ending `/api/v1`, then redeploy after code is committed/deployed). Current `main` production deployment cannot work for API calls without it.

Note: the `NEXT_PUBLIC_CLERK_*` route variables are marked as Secret type in Vercel. `NEXT_PUBLIC_*` values are public by design; marking them Secret is not a security control. Not a confirmed exposure; configuration hygiene item.

## 4. Preview deployment status (idea-gpt-web)

Deployments found for branch `fix/ghcr-oci-label` (per `vercel ls --environment preview --json`):
- Latest Ready deployment for current HEAD `0c31f926171126124913701a5692d30afb2136e0`:
  - deployment: `https://idea-gpt-g7xfik2og-sarvadnya07s-projects.vercel.app`
  - alias: `https://idea-gpt-web-git-fix-ghcr-oci-label-sarvadnya07s-projects.vercel.app`
  - state: READY; target: preview; created 2026-12-24 around 13:54 UTC; duration ~17.5s to ready.
  - build logs: `✓ Compiled successfully in 2.0s`; static pages 21/21 generated; no build error seen in filtered lines.
- Other previews: dependabot branches (one Error, one Ready); not this work.
- **The Preview deployment is from committed HEAD `0c31f92`.** The local ID-01 change and the other modified/untracked working-tree files are not committed, so they are NOT in this Preview build. 21 static pages in the Preview build vs 30 routes in the local build is consistent with uncommitted working-tree pages.
- **Finding ID-17 (verification blocker):** Preview deployments are protected by Vercel SSO. `curl` to the Preview URL returns `302` to `https://vercel.com/sso-api?...` (Vercel login). The built HTML/JS could not be fetched without an authorized browser session. Therefore the built Preview bundle's API hostname could not be inspected directly.
- What IS verified: Preview env value is the valid HTTPS `https://ideagpt-api-preview.onrender.com/api/v1`; build log shows success; current committed HEAD preview is Ready. What is NOT verified: runtime page behavior, in-browser API requests, authenticated flows, or that the built chunk contains no localhost. The old Preview build predates the ID-01 guard.

## 5. Render Preview backend (public read-only probes)

Base: `https://ideagpt-api-preview.onrender.com` (candidate from the task brief; no repo reference).

| Request | Result |
|---|---|
| `GET /health` (first call) | timed out after 25s, 0 bytes (cold start) |
| `GET /health` (retry) | 200, `{"status":"healthy","service":"IdeaGPT API"}`, 0.66s |
| `GET /health/live` | 200, `{"status":"live","service":"IdeaGPT API","version":"1.0.0","git_sha":"unknown"}`, 4.25s |
| `GET /health/ready` | 200, `{"status":"ready","database":"connected","database_backend":"postgresql","redis":"connected"}`, 1.63s |
| `GET /api/v1/projects/` without token | 401 `Not authenticated` |
| `GET /api/v1/ai/providers` without token | 401 `Not authenticated` |
| `GET /api/v1/ai/tasks/nonexistent` without token | 401 `Not authenticated` |
| `GET /health/config` without token | 401 `Authentication credentials required for metrics endpoint` |
| `GET /api/v1/projects/` with invalid Bearer token | 401 `Invalid authentication token` |
| `OPTIONS` preflight, `Origin: https://evil.example` | 400 `Disallowed CORS origin` (no ACAO) |
| `OPTIONS` preflight, `Origin: http://localhost:3000` | 200, `access-control-allow-origin: http://localhost:3000`, credentials true |
| `OPTIONS` preflight, Preview branch alias origin | 200, ACAO echoed for the Preview origin, credentials true |
| `OPTIONS` preflight, Preview deployment origin | 200, ACAO echoed for the Preview origin, credentials true |
| `OPTIONS` preflight, `https://idea-gpt-web.vercel.app` | 200, ACAO echoed for the Production web domain, credentials true |

Findings:
- **ID-09 (P3):** `/health/live` reports `git_sha: "unknown"` on Preview. The deployed backend commit cannot be verified. Likely `GIT_SHA`/`RENDER_GIT_COMMIT` not set. Needs Render-side check/approval.
- **ID-10 (P2 operational):** cold start observed. First `/health` took >25s and timed out; retry was 0.66s; `/health/live` cold was 4.25s. Frontend Axios timeout is 45s (`client.ts:20`). First user action after spin-down can fail or feel stalled. Render free-tier behavior; needs keep-alive or instance plan decision (cloud approval), not a code fix.
- Redis and PostgreSQL are connected on Preview.
- CORS allowlist on Preview includes the Preview origins, the production web domain, and localhost:3000; it rejects an unrelated origin. No CORS blocker found. Allowing localhost is acceptable for dev/test but should be reviewed for production.

## 6. Deployment/rollback facts

- Vercel auto-deploys from `main` to Production and branch pushes to Preview. Current branch `fix/ghcr-oci-label` has Ready previews.
- No deployment, redeploy, env change, or rollback was executed.
- Render service configuration, start command, branch, commit, logs, worker settings, and environment values could not be read (no API key).

## 7. Required cloud actions (approval needed)

1. Commit/push approved code, then produce a new Preview deployment so the guard can be verified live.
2. `idea-gpt-web` Production: add `NEXT_PUBLIC_API_URL` with the real Production API URL ending `/api/v1` (value not verified here) and redeploy from `main`.
3. Render Preview: verify deployed commit (set `GIT_SHA` or confirm `RENDER_GIT_COMMIT`), service start command, env scopes, worker settings; consider keep-alive for cold starts.
4. Decide what to do with the duplicate Vercel project `ideagpt` (root `.`).
5. Provide an authorized Preview browser session (or bypass) to inspect the built bundle and run authenticated E2E.

No cloud setting was changed.
