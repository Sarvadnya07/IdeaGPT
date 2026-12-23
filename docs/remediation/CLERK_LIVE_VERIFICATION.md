# Clerk Live Verification Report (Phase 3)

**Date:** 2026-12-23
**Status:** **BLOCKED (live browser)** / **PASS (cryptographic JWT & API boundary verification)**

## 1. Executed & Verified (PASS)
- `apps/api/app/core/security.py` strictly enforces RS256, JWKS caching (`PyJWKClient`, 5-min TTL), `sub`/`exp`/`iat`/`nbf`/`iss` claims, `azp` (when configured), and fails closed in production if `CLERK_PUBLISHABLE_KEY` / `CLERK_JWT_ISSUER` is missing.
- `apps/api/app/api/dependencies/auth.py` isolates `APP_ENV=test` HS256 test mode behind both `APP_ENV == "test"` AND `CLERK_JWT_TEST_SECRET`.
- `tests/test_auth.py` (27 tests): **PASS** (missing header, empty token, malformed JWT, invalid signature, expired, `alg: none`, missing `sub`, forged secret, valid token create/fetch, DB failure != 401, issuer validation, production fail-closed 500, mass-assignment role escalation blocked).

## 2. Blocked Pending Staging Credentials
- Live browser sign-up, sign-in, callback, session refresh persistence, logout, expired session redirect, and live Clerk RS256 token exchange against a deployed staging URL require two authorized Clerk staging test accounts (`STAGING_CLERK_EMAIL_A/B`).
- Prepared unmocked Playwright test in [staging-real-acceptance.spec.ts](file:///c:/Users/ASUS/Desktop/01_STUDY_AND_DEVELOPMENT/STUDY/DEVELOPMENT/PROJECTS/IdeaGPT/apps/web/e2e/staging-real-acceptance.spec.ts).
