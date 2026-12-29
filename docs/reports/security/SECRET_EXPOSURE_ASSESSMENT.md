# SECRET EXPOSURE ASSESSMENT — CLERK_SECRET_KEY in `apps/web/.env.local`

Date: 2026-12-25
Rule followed: the secret value was never printed or reproduced. Only file paths, variable names, and presence/absence results are recorded.

## 1. Findings

| Question | Result | Evidence |
|---|---|---|
| Does `apps/web/.env.local` contain `CLERK_SECRET_KEY`? | YES, non-empty (8 lines total) | key-name extraction: `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, and 4 `NEXT_PUBLIC_CLERK_*` route variables |
| Is the file tracked by Git? | NO | `git ls-files --error-unmatch apps/web/.env.local` returned NOT_TRACKED |
| Is the file ignored? | YES | `git check-ignore -v`: `.gitignore:48:*.env.*` |
| Did it ever appear in tracked Git history? | NO | `git log --all -- apps/web/.env.local` returned 0 commits; history filename scan for `.env` / `.env.local` returned none |
| Does the real value appear in tracked files? | NO | value extracted and searched across tracked tree; no matching filenames (value length 50; value not shown) |
| Does the real value appear in the local production build output? | NO | searched `apps/web/.next` after a local production build; no matching filenames |
| Is it referenced by server-side code only? | YES | `apps/web/proxy.ts` uses `clerkMiddleware` (server-side; reads Clerk server env); no client component import found |
| Is it exposed through a `NEXT_PUBLIC_` variable? | NO | exact variable name is `CLERK_SECRET_KEY`, not prefixed `NEXT_PUBLIC_` |
| Is it embedded at build time in browser bundles? | NOT EVIDENCED | `NEXT_PUBLIC_API_URL` *is* embedded (found in `apps/web/.next/static/chunks/36z5du5l1tn-c.js`); the secret value is not |
| Is it in build logs? | NOT OBSERVED | `next build` printed only `Environments: .env.local` (file name, no values) |
| Is it in deployment artifacts? | NOT EVIDENCED | Vercel builds from the Git repo; the file is ignored and untracked. `apps/api/Dockerfile` copies only `app`, `alembic`, `alembic.ini`, `requirements.txt` |
| Are env files served by public routes? | NO | no `apps/web/app/api` directory; `.env.local` is not under `public/`; Next.js does not serve dotfiles as static assets |
| Does the secret appear in error responses? | NOT EVIDENCED | `config.get_config_status()` in `apps/api/app/core/config.py` reports only `"configured"`/`"absent"`; error handlers return generic messages |

Other env files on disk (ignored, not tracked, values not inspected):
- root `.env` — includes key name `CLERK_SECRET_KEY` among its variable names
- `apps/api/.env` — key names include `CLERK_PUBLISHABLE_KEY`; `CLERK_SECRET_KEY` not present in its key-name list
- `apps/web/.env.local` — examined above

Tracked files that mention the string `CLERK_SECRET_KEY` (names/placeholders only, no real value):
`.env.example`, `.github/workflows/e2e.yml`, `apps/api/.env.example`, `apps/api/app/core/config.py`, `apps/api/tests/test_environment_contract.py`, `apps/web/.env.example`, `turbo.json`.

## 2. Exposure classification

**SAFE LOCAL SERVER-SIDE CONFIGURATION**

Reasons:
1. File is ignored and never tracked; no Git-history exposure.
2. The real value is not in tracked files or the built `.next` output.
3. The variable has no `NEXT_PUBLIC_` prefix and is used server-side by Clerk middleware.
4. Local publishable key has a `pk_test_` prefix, which indicates a Clerk development/test instance, not a live production instance.

No confirmed exposure was found. Rotation is **not** required by the evidence found. Do not rotate automatically.

## 3. Residual risk and recommendation

- The file holds a real Clerk test-instance secret on the local disk. Keep it out of archives, screenshots, shared drives, and support bundles.
- If this machine, a backup, or an artifact containing `apps/web/.env.local` has been shared with an untrusted party, rotate the Clerk secret in the Clerk dashboard and update `apps/web/.env.local` and Vercel server environment variables.
- Production must use Vercel environment variables for `CLERK_SECRET_KEY` (server scope) and must not rely on this file. Production Vercel variables were not accessible; see `ENVIRONMENT_SEPARATION_AUDIT.md`.
- The API comment in `apps/api/app/core/config.py` states `CLERK_SECRET_KEY` is not required for JWT verification (JWKS is public). It should not be copied to the API environment unless needed.

## 4. Recovery procedure if rotation becomes necessary (manual, not executed)

1. In the Clerk dashboard, create a new secret key for the affected instance.
2. Update Vercel server-only environment variables (`CLERK_SECRET_KEY`) and local `apps/web/.env.local`.
3. Redeploy the frontend; verify sign-in, middleware session, and API calls.
4. Revoke the old key in Clerk.
5. Check logs for authentication failures after the change.

No credentials were rotated or changed during this audit.
