# Vercel Deployment Repair Report

**Date:** 2026-12-24
**Repository:** `Sarvadnya07/IdeaGPT`
**Team:** `team_YpjnB1N3WtX1bYLeCNVuMzGC`
**Integration Branch:** `fix/ultimate-production-readiness` (latest pushed commit: `6ea08d2`, PR #69)

---

## Final Classifications

| Area | Classification | Evidence |
|---|---|---|
| **VERCEL PROJECT CONFIGURATION** | **PASS** | `idea-gpt-web` unpaused (`paused: false`, `rootDirectory: apps/web`, `framework: nextjs`, `buildCommand: pnpm build`, `installCommand: pnpm install --frozen-lockfile`, `outputDirectory: .next`); `vercel.json` & `apps/web/vercel.json` repaired. |
| **GITHUB INTEGRATION** | **PASS** | All 3 projects linked to `IdeaGPT` with `productionBranch: "main"`; PR #69 builds & reports live GitHub statuses (`Backend Tests & Migration Check`, `Frontend Tests, Typecheck & Build`, `Build & Publish Immutable API Artifact`, both `Vercel` checks all **PASS**). |
| **PREVIEW DEPLOYMENT** | **PASS** | `idea-gpt-web` Preview deployment `dpl_4j93CH1JTHGmeYuREh62D7cTZoeL` reached **`● Ready`** at `https://idea-gpt-a8cj8z9s9-sarvadnya07s-projects.vercel.app`. |
| **FRONTEND FUNCTIONALITY** | **PARTIAL** | Preview build compiled 21/21 static pages cleanly; live browser inspection hit Vercel SSO login (`ssoProtection: "all_except_custom_domains"`), so in-browser visual validation requires user sign-in in the Vercel pane. |
| **API CONNECTIVITY** | **FAIL** | Live `https://idea-gpt-api.vercel.app` returned **HTTP 500** on `/health/live`, `/health/ready`, and `/api/v1/health`. |
| **PRODUCTION DEPLOYMENT** | **NOT READY** | Blocked by: (1) live backend `idea-gpt-api` returning HTTP 500, (2) missing `preview`-scoped `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `NEXT_PUBLIC_API_URL` on `idea-gpt-web`, and (3) pending manual merge of PR #69 + Vercel SSO browser sign-off. |

---

## 1. Projects Inspected (Live Vercel API)

| Project | Project ID | `paused` | `rootDirectory` | `framework` | `buildCommand` | `installCommand` | `outputDirectory` | `nodeVersion` | `ssoProtection` |
|---|---|---|---|---|---|---|---|---|---|
| **`idea-gpt-web`** | `prj_fmUKyI5Pv2iWTPfzGBM4zznOs0Fd` | `false` *(was `true`)* | `apps/web` | `nextjs` | `pnpm build` | `pnpm install --frozen-lockfile` | `.next` | `24.x` | `all_except_custom_domains` |
| **`ideagpt`** | `prj_Q5UhNNn8nswFtZINOVoqONClnOvF` | `false` | `null` (root) | `nextjs` | `turbo build` | `pnpm install` | `default` | `24.x` | `all_except_custom_domains` |
| **`idea-gpt-api`** | `prj_EawPSnzxInooMjjC75BNdwSmjboI` | `false` | `apps/api` | `fastapi` | `null` | `null` | `null` | `24.x` | `all_except_custom_domains` |

## 2. Changes Actually Performed
1. **Unpaused `idea-gpt-web`** (`POST /v1/projects/prj_fmUKyI5Pv2iWTPfzGBM4zznOs0Fd/unpause`) → verified `paused: false`.
2. **Repaired `apps/web/vercel.json`** (`1f62b2b`): guarded empty `$VERCEL_GIT_PREVIOUS_SHA` before running `turbo query affected`.
3. **Repaired root `vercel.json`** (`1b9784f`, `6ea08d2`): replaced invalid `commandForIgnoringBuildStep` with `ignoreCommand`, changed `outputDirectory` to `apps/web/.next`, and guarded shallow clones with `git cat-file -e "$VERCEL_GIT_PREVIOUS_SHA^{commit}"`.
4. **Repaired `api/pyproject.toml` & `apps/api/pyproject.toml`** (`1f62b2b`): fixed `pydantic-core==2.49.0` → `pydantic-core==2.46.5` (required by `pydantic==2.13.5` during Vercel `uv lock`).
5. **No projects, domains, or production deployments were deleted.** No production environment variables were modified.

## 3. Environment Variable Names & Scopes on `idea-gpt-web` (Values NEVER Exposed)
| Key | Scopes | Type | Status |
|---|---|---|---|
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | `[production]` | encrypted | **Missing `preview` scope** (user input required) |
| `NEXT_PUBLIC_API_URL` | `[production]` | encrypted | **Missing `preview` scope** (user input required) |
| `CLERK_SECRET_KEY` | `[production, preview]` | sensitive | Configured |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | `[production, preview]` | sensitive | Configured |
| `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | `[production, preview]` | sensitive | Configured |
| `NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL` | `[production, preview]` | sensitive | Configured |
| `NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL` | `[production, preview]` | sensitive | Configured |

## 4. Duplicate `ideagpt` Project Assessment
- `ideagpt` has `rootDirectory: null` and **only backend env vars** (`DATABASE_URL`, `REDIS_URL`, `GROQ_API_KEY`, etc.) with **zero `NEXT_PUBLIC_*` variables**.
- It is **redundant/misconfigured as a frontend project** once `idea-gpt-web` is used as the canonical frontend. It was **not deleted** (requires your explicit approval).

## 5. Preview Deployment Validation
- **URL:** `https://idea-gpt-a8cj8z9s9-sarvadnya07s-projects.vercel.app` (`dpl_4j93CH1JTHGmeYuREh62D7cTZoeL`, `status ● Ready`, `target: preview`).
- **Browser result:** Redirected to `https://vercel.com/login` (Vercel Authentication / SSO protection active). Stopped without attempting bypass.

## 6. API Connectivity Validation
- `https://idea-gpt-api.vercel.app/health/live` → **HTTP 500**
- `https://idea-gpt-api.vercel.app/health/ready` → **HTTP 500**
- `https://idea-gpt-api.vercel.app/api/v1/health` → **HTTP 500**
- Because even `/health/live` (zero DB dependency) returned 500, the deployed serverless FastAPI app is failing on import/startup. **Recommended fix:** deploy `apps/api/Dockerfile` on a persistent container host (e.g., Railway) with complete production env vars and point `NEXT_PUBLIC_API_URL` at it.

## 7. Remaining Manual Actions Required From You
1. Add **Preview**-scoped values for `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` (Clerk test key) and `NEXT_PUBLIC_API_URL` (staging API URL) directly in Vercel Dashboard → `idea-gpt-web` → Settings → Environment Variables.
2. Sign in to Vercel in the browser to visually inspect `https://idea-gpt-a8cj8z9s9-sarvadnya07s-projects.vercel.app`.
3. Fix or replace the crashing `idea-gpt-api` backend deployment (recommended: Railway Docker container using `apps/api/Dockerfile`).
4. Approve whether to disconnect/retire the duplicate `ideagpt` Vercel project and merge PR #69 to `main`.
