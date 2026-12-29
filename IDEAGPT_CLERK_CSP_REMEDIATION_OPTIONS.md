# IdeaGPT — Clerk / CSP Remediation Options (Read-Only)

**Date:** 2026-12-26  
**Status:** **VERIFIED** mismatch between active Clerk Development instance and Production CSP policy. No configuration was modified.

---

## 1. Evidence Collected

### A. Deployed Production CSP (`https://idea-gpt-web.vercel.app/` HEAD response)
Observed header (`Server: Vercel`, `X-Vercel-Id: bom1::vmjww-1798270971130-1ce745faf235`):

```text
default-src 'self';
script-src 'self' 'unsafe-inline' https://clerk.ideagpt.com https://*.clerk.accounts.dev https://challenges.cloudflare.com;
worker-src 'self' blob:;
style-src 'self' 'unsafe-inline';
img-src 'self' data: blob: https:;
font-src 'self' data:;
connect-src 'self' https://*.clerk.accounts.dev https://api.clerk.com https://clerk.ideagpt.com https://*.clerk.com https://clerk-telemetry.com https://*.clerk-telemetry.com wss://*.clerk.accounts.dev https://*.ideagpt.com https://*.ideagpt.dev https://*.vercel.app https://ideagpt-api-prod.onrender.com;
frame-src 'self' https://*.clerk.accounts.dev https://clerk.ideagpt.com https://*.clerk.com https://challenges.cloudflare.com;
object-src 'none';
base-uri 'self';
form-action 'self'
```

### B. Local CSP Configuration ([apps/web/next.config.mjs](file:///c:/Users/ASUS/Desktop/01_STUDY_AND_DEVELOPMENT/STUDY/DEVELOPMENT/PROJECTS/IdeaGPT/apps/web/next.config.mjs))
- Local `next.config.mjs` generates the **exact same CSP policy**, referencing:
  - `https://clerk.ideagpt.com` (intended Production custom Clerk domain)
  - `https://*.clerk.accounts.dev` (Clerk Frontend API domain for dev instances)
- It does **not** include `https://*.accounts.dev` (Clerk Account Portal domain for dev instances, without `.clerk.`).

### C. Clerk Key Mode (Redacted — No Values Printed)
- Local `apps/web/.env.local`:
  - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`: `mode=DEVELOPMENT (pk_test_)`, `prefix=pk_test_aGVh...`, `length=59`
  - `CLERK_SECRET_KEY`: `PRESENT (value redacted)`
  - Sign-in/sign-up URLs & fallback redirects: `PRESENT (value redacted)`
- Canonical Production browser (`https://idea-gpt-web.vercel.app/`):
  - Actively loaded Clerk JS from `https://healthy-sunbeam-68.clerk.accounts.dev` (same **Development** instance!).
  - On `/projects/zerophish-355ce50e/idea`, triggered CSP `connect-src` violation connecting to `https://healthy-sunbeam-68.accounts.dev/sign-in`.

### D. Root Cause Summary
1. **`clerk.ideagpt.com` is the intended Production Clerk domain** configured in `next.config.mjs` (**VERIFIED**).
2. **Production Vercel (`idea-gpt-web`) is currently using a Clerk Development instance** (`healthy-sunbeam-68.clerk.accounts.dev`, `pk_test_...`) rather than a dedicated Clerk Production instance (`pk_live_...` on `clerk.ideagpt.com`) (**VERIFIED**).
3. The CSP error fires specifically because `healthy-sunbeam-68.accounts.dev` (Account Portal domain) does not match `https://*.clerk.accounts.dev`.

---

## 2. Remediation Options

### Option 1 — Dedicated Clerk Production Instance (`RECOMMENDED` for real Production)
- Create/enable a Clerk **Production** instance bound to the owned custom domain (e.g. `clerk.ideagpt.com`).
- Configure `pk_live_...` / `sk_live_...` in Vercel Production (`idea-gpt-web`) and matching backend JWKS/issuer verification on Render Production (`ideagpt-api-prod`).
- **CSP impact:** Zero weakening required (`https://clerk.ideagpt.com` is already allowed).
- **Migration & session implications:**
  - **Existing dev-instance user sessions will be invalidated** (users must sign in again on Production).
  - Clerk **user IDs** (`user_...`) are distinct across Development and Production instances — any existing Production database row tied to a dev `clerk_user_id` (such as the current draft `Zerophish` project) must be explicitly mapped/migrated or recreated under the new Production user ID.
  - Requires owning/controlling DNS for `ideagpt.com` (CNAME records for Clerk custom domain).

### Option 2 — Correct CSP Only for the Approved Development Instance (Interim / If `healthy-sunbeam-68` Is Intentionally Approved)
- Only valid if the project owner explicitly approves continuing to run Production on Clerk's Development instance temporarily (not recommended for public launch due to Clerk dev-instance limits, branding, and security posture).
- Narrowly allow only the exact host `https://healthy-sunbeam-68.accounts.dev` (NOT wildcard `https://*.accounts.dev`) in `connect-src`.
- **Risk:** Does **not** fix the underlying fact that Production is running on a Clerk Development instance. Must be removed once migrated to `pk_live_`.

### Option 3 — Keep Using Custom Domain-Free Production Frontend on Clerk Dev Instance
- Same session/security caveats as Option 2; requires explicit risk acceptance and documenting that Clerk Production SSO/limits/custom domains are not active.

---

## 3. Explicit Non-Recommendation
- **Do NOT** add wildcard `https://*.accounts.dev` or `'unsafe-eval'` to Production CSP as a shortcut.
- **Do NOT** change Vercel or Clerk settings until the DNS/domain ownership (`ideagpt.com`) and user-ID migration plan are confirmed.
