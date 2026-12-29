# VERCEL_PROJECT_COMPARISON.md

**Audit:** Vercel project comparison for IdeaGPT  
**Mode:** READ-ONLY  
**Date/Time (UTC):** 2026-12-25T18:10:25Z  
**Source of evidence:** local git state + previously gathered Vercel CLI metadata (read-only)

## 1. Purpose

Compare the two Vercel projects connected to the same repository and determine which one is the intended canonical production project.

## 2. Projects inspected

### Project A — `idea-gpt-web`

Previously reported attributes:
- Project ID: `prj_fmUKyI5Pv2iWTPfzGBM4zznOs0Fd`
- Account/team: `sarvadnya07s-projects`
- Connected repository: `Sarvadnya07/IdeaGPT`
- Production branch: `main`
- Root directory: `apps/web`
- Framework/build shape: frontend Next.js project; build command previously reported as `pnpm build`

### Project B — `ideagpt`

Previously reported attributes:
- Project ID: `prj_Q5UhNNn8nswFtZINOVoqONClnOvF`
- Account/team: `sarvadnya07s-projects`
- Connected repository: `Sarvadnya07/IdeaGPT`
- Production branch: `main`
- Root directory: repository root
- Build shape: previously reported as `turbo build`
- Environment shape: backend-style Vercel environment variables; no `NEXT_PUBLIC_API_URL`

## 3. Comparison criteria and evidence

### 3.1 Root directory correctness

- The IdeaGPT frontend application lives in `apps/web`.
- `idea-gpt-web` uses `apps/web` as its root.
- `ideagpt` uses the repository root.

This means `ideagpt` does not match the intended frontend build layout.

### 3.2 Environment-variable configuration

- `idea-gpt-web` Production environment previously contained Clerk variables and no `NEXT_PUBLIC_API_URL`.
- `idea-gpt-web` Preview environment previously contained `NEXT_PUBLIC_API_URL` set to a Render Preview API endpoint.
- `ideagpt` previously showed only backend-shaped secret environment variables and no `NEXT_PUBLIC_API_URL`.

The frontend needs `NEXT_PUBLIC_API_URL`. Only `idea-gpt-web` shows that variable in any scope.

### 3.3 Domain evidence

Public HTTP checks previously showed:
- `https://idea-gpt-web.vercel.app/` → 200
- `https://ideagpt.vercel.app/` → 500

This means the public `idea-gpt-web` domain currently returns the frontend response, while `ideagpt.vercel.app` does not.

### 3.4 Canonical production domain

The public production domain under inspection is:
- `https://idea-gpt-web.vercel.app/`

That domain belongs to `idea-gpt-web`.

## 4. Conclusion

Based on root directory, environment shape, build shape, and public domain behavior:

- Canonical production frontend project: **`idea-gpt-web`**
- Secondary/duplicate project: **`ideagpt`**

Evidence:
- Canonical project root matches the frontend application location.
- Canonical project is the one that carries the frontend `NEXT_PUBLIC_API_URL` variable in Preview.
- Public production domain associates with `idea-gpt-web`, not `ideagpt`.
- `ideagpt` appears to be a duplicate project with a mismatched root directory and backend-shaped environment.

## 5. Limitations

- This is a read-only audit.
- Vercel CLI metadata used here is from previous read-only inspection.
- This report does not change either project.
- Final canonical decision also depends on ID-06 (Production `NEXT_PUBLIC_API_URL`) and ID-07 (duplicate project handling).

## 6. Recommended handling

- Keep `idea-gpt-web` as the canonical production frontend project.
- Do not modify `ideagpt` in this audit.
- Resolve duplicate-project handling only with separate approval.
