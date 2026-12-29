# VERCEL_OWNERSHIP_AND_CONFIGURATION_AUDIT.md

**Audit:** Vercel project ownership and configuration audit  
**Mode:** READ-ONLY  
**Date/Time (UTC):** 2026-12-25T18:10:25Z  
**Purpose:** Resolve ID-06 and ID-07 and prepare an evidence-backed cloud remediation plan

## 1. Executive summary

Two Vercel projects are connected to the same repository:

- `idea-gpt-web`
- `ideagpt`

Evidence from root directory, environment shape, build shape, and public domain behavior indicates:
- Canonical production frontend project: `idea-gpt-web`
- Secondary/duplicate project: `ideagpt`

The canonical production project is missing `NEXT_PUBLIC_API_URL` in its Production scope. The intended Production API endpoint remains unverified.

Preview SSO currently blocks unauthenticated inspection of the built Preview application.

No Vercel configuration was changed in this audit.

## 2. Ownership and project identity

### `idea-gpt-web`

- Project ID: `prj_fmUKyI5Pv2iWTPfzGBM4zznOs0Fd`
- Account/team: `sarvadnya07s-projects`
- Repository: `Sarvadnya07/IdeaGPT`
- Production branch: `main`
- Root directory: `apps/web`
- Public domain: `https://idea-gpt-web.vercel.app/`

### `ideagpt`

- Project ID: `prj_Q5UhNNn8nswFtZINOVoqONClnOvF`
- Account/team: `sarvadnya07s-projects`
- Repository: `Sarvadnya07/IdeaGPT`
- Production branch: `main`
- Root directory: repository root
- Public domain: `https://ideagpt.vercel.app/`

## 3. Configuration comparison

| Attribute | `idea-gpt-web` | `ideagpt` |
|-----------|----------------|-----------|
| Root directory | `apps/web` | repository root |
| Frontend fit | Matches `apps/web` | Does not match frontend root |
| Production env shape | Clerk vars; no `NEXT_PUBLIC_API_URL` | Backend-shaped vars; no `NEXT_PUBLIC_API_URL` |
| Preview env shape | Previously had `NEXT_PUBLIC_API_URL` | No frontend API URL observed |
| Public domain behavior | Previously returned 200 | Previously returned 500 |

## 4. Canonical project decision

Canonical production project: **`idea-gpt-web`**

Reasoning:
- Matches frontend application root
- Associated with public production domain
- Previously carried the frontend API URL in Preview
- `ideagpt` does not match the frontend build layout

Secondary project: **`ideagpt`**

Reasoning:
- Same repository
- Different root directory and environment shape
- Public domain previously returned 500

No action was taken on the secondary project in this audit.

## 5. Production API configuration status

- Production `NEXT_PUBLIC_API_URL` is absent in `idea-gpt-web`.
- Preview `NEXT_PUBLIC_API_URL` was previously verified as `https://ideagpt-api-preview.onrender.com/api/v1`.
- The Production backend endpoint is not verified in this audit.

Consequence:
- Production builds may resolve the API base URL incorrectly.
- API-backed features may not work correctly in Production.
- The application must not silently fall back to the frontend origin.

## 6. Preview SSO findings

- Unauthenticated Preview requests previously returned HTTP 302 to Vercel SSO.
- This blocks CLI/curl-based bundle inspection.
- Authenticated access is required to validate the deployed Preview build.

## 7. Render relationship findings

- Render Preview backend previously verified healthy.
- PostgreSQL and Redis previously reported connected.
- Cold start previously observed.
- `git_sha` previously returned `"unknown"`.
- Production backend existence and identity not verified here.

## 8. Confirmed blockers

- Production `NEXT_PUBLIC_API_URL` missing
- Production backend endpoint unverified
- Preview SSO blocking verification
- Render metadata not fully inspectable

## 9. Unverified items

- Intended Production API endpoint
- Separate Render Production service
- Full Render service configuration and commit visibility
- Complete environment isolation details beyond health responses

## 10. Exact cloud remediation plan

See `CLOUD_REMEDIATION_PLAN.md` for the detailed plan. Summary:

1. Keep `idea-gpt-web` canonical.
2. Decide later on `ideagpt`.
3. Add Production `NEXT_PUBLIC_API_URL` only after verifying the intended Production backend.
4. Deploy approved ID-01 code to a new Preview and validate with authorized access.
5. Confirm Render production backend and commit visibility.
6. Address cold-start concerns within free-tier constraints.

## 11. Git preservation report

- Branch: `fix/ghcr-oci-label`
- HEAD: `0c31f92`
- Modified tracked files: present
- Untracked files: present
- Staged files: none
- Deleted files: none
- Stash: intact

No Git mutation was performed during this audit.

## 12. Operations not performed

The following were NOT performed during this audit:
- No Vercel environment variable changes
- No Vercel project setting changes
- No domain or DNS changes
- No Git integration changes
- No deployments, promotions, or rollbacks
- No Render, Supabase, Upstash, or Clerk changes
- No SSO or access changes
- No commit, push, stage, reset, checkout, clean, or discard
- No source code or environment file changes

## 13. Final readiness decision

**NOT READY**

Reasons:
- Canonical project identified, but Production API endpoint unverified
- Production `NEXT_PUBLIC_API_URL` missing
- Preview SSO blocks authenticated validation
- Cloud remediation plan exists but is not yet approved or executed

Approval gate reached. No further cloud or code action is taken without separate explicit approval.
