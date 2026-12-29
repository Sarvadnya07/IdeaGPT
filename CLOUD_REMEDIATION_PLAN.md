# CLOUD_REMEDIATION_PLAN.md

**Audit:** Evidence-backed cloud remediation plan  
**Mode:** READ-ONLY  
**Date/Time (UTC):** 2026-12-25T18:10:25Z  
**Status:** Plan only. Not executed.

## 1. Purpose

This plan proposes exact next cloud steps based on the current audit findings. It does not change any Vercel, Render, Supabase, Upstash, or Clerk setting yet.

## 2. A. Canonical Vercel project

**Target:** `idea-gpt-web`

**Current state:**
- Canonical frontend project
- Root directory `apps/web`
- Production branch `main`
- Public domain `https://idea-gpt-web.vercel.app/`
- Production `NEXT_PUBLIC_API_URL`: absent
- Preview `NEXT_PUBLIC_API_URL`: previously verified

**Proposed state:**
- Keep `idea-gpt-web` as the canonical production frontend project.
- Do not modify `ideagpt` in this audit.
- Decide later, with approval, whether `ideagpt` should remain untouched or be retired.

**Reason:**
- Root directory matches the frontend application.
- Public production domain belongs to this project.
- This is the project that previously carried the frontend API URL variable.

**Risk:**
- Duplicate project may still cause confusion if left undocumented.
- Incorrect cleanup could remove a project that has a separate purpose.

**Verification method:**
- Compare root directory, environment shape, domain, and deployment history before any cloud action.
- Confirm after any future change that the canonical project remains the one serving production traffic.

**Rollback method:**
- If a change is made later and proves wrong, revert the specific setting or reconnect/recreate the intended configuration from the prior known state.
- No rollback is needed for this plan because no change is made now.

## 3. B. Production API URL

**Target:** Vercel Production environment on `idea-gpt-web`

**Setting:** `NEXT_PUBLIC_API_URL`

**Current state:** absent in Production

**Proposed state:**
- Add Production `NEXT_PUBLIC_API_URL` only after the intended Production backend is verified.

**Intended variable name:** `NEXT_PUBLIC_API_URL`

**Required backend condition:**
- Must be a verified Production API endpoint
- Must use HTTPS
- Must end in `/api/v1`
- Must not contain credentials

**Evidence needed:**
- Verified Production Render service or other production API endpoint
- Confirmation that this endpoint is the intended Production backend

**Expected rebuild/redeployment requirement:**
- Adding or changing `NEXT_PUBLIC_API_URL` usually requires a new Production deployment so the value is used by the built application.

**Risk:**
- Configuring the wrong endpoint would break Production API connectivity.
- Using the Preview endpoint as Production would mix environments.

**Verification method:**
- Confirm endpoint identity from Render/dashboard evidence, not from assumption.
- After deployment, verify that Production API calls resolve correctly.

**Rollback method:**
- Remove or replace the Production value and redeploy if the wrong endpoint is configured.

## 4. C. Preview validation

**Target:** New Preview deployment on `idea-gpt-web`

**Current state:**
- Approved ID-01 code changes exist locally.
- Current Preview deployment is SSO-protected.
- Built Preview bundle is not inspectable without authorization.

**Proposed state:**
1. Deploy the approved ID-01 code to a new Preview.
2. Inspect the built bundle with an authorized session.
3. Verify the runtime API base URL behavior.
4. Run authenticated E2E with proper authorization.

**Verification method:**
- Confirm the guard and configured origin behavior in the built application.
- Confirm API calls use the intended base URL.
- Confirm authenticated workflows work under authorized access.

**Risk:**
- Preview SSO blocks unauthenticated verification.
- Without authorized access, bundle and runtime behavior stay unverified.

**Rollback method:**
- If the Preview deployment proves problematic, discard or revert to a prior known-good Preview state.

## 5. D. Render

**Target:** Render backend service(s)

**Current state:**
- Preview backend verified
- Production backend not verified
- `git_sha` previously returned `"unknown"`
- Cold start previously observed

**Proposed state:**
- Confirm whether a separate Production Render service exists.
- Confirm the deployed commit SHA is observable.
- Evaluate cold-start mitigation options that still respect free-tier constraints.

**Required items:**
- Production service identity
- Production endpoint
- Deployment commit traceability
- Environment separation confirmation

**Risk:**
- If Render config cannot be inspected, Production backend details remain unverified.
- Cold start can affect first-request latency and reliability.

**Verification method:**
- Inspect Render service metadata and health endpoints where read-only access allows.
- Confirm commit visibility and environment separation.

**Rollback method:**
- If a Render change is made later and proves incorrect, revert the specific configuration or redeploy the prior known state.

## 6. E. Rollback

**Known-good reference:**
- Prior canonical project state
- Prior Preview backend health behavior
- Prior verified Preview API URL

**Rollback procedure:**
- Revert the exact cloud setting that was changed.
- Redeploy if the change affected runtime behavior.
- Re-check domain, environment, and deployment state.

**Risks/dependencies:**
- Rollback depends on having a known prior configuration to return to.
- If Production `NEXT_PUBLIC_API_URL` is set incorrectly, rollback requires the correct endpoint value.

## 7. Required approvals

Before any cloud action:
- ID-01 code approval and any commit/push/deploy approval
- Production `NEXT_PUBLIC_API_URL` value and target approval
- Duplicate project handling approval
- Authorized Preview access for validation
- Render production backend confirmation

## 8. Items not invented

This plan does not invent:
- A Production API endpoint
- Credentials
- Vercel environment values
- Render configuration

It only states the required evidence and exact proposed steps.
