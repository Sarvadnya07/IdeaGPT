# IdeaGPT — Security Audit Report

**Date:** 2026-12-25
**Audit type:** read-only, source-based and locally verified where possible.
**Scope:** authentication, authorization, secrets handling, CORS, security headers, dependency exposure, error leakage, logging, and deployment config separation.
**Limitations:** live provider keys, live deployed environment, and authenticated browser sessions were not accessible.

---

## 1. Authentication

### 1.1 Verified strengths

- Backend verifies Clerk JWT with RS256/JWKS.
- Algorithms enforced; test mode isolated to `APP_ENV=test` + `CLERK_JWT_TEST_SECRET`.
- `sub` required.
- `azp` validated when `CLERK_AUTHORIZED_PARTY` configured.
- Fail-closed production config validation at startup.

### 1.2 Verified concerns

- Production issuer/JWKS config depends on deployment environment.
- `CLERK_SECRET_KEY` appears in `apps/web/.env.local`.

### 1.3 Findings

- AUTH-01: production auth correctness depends on env config that is not verified here.
- AUTH-02: committed `.env.local` contains a server-side secret.

---

## 2. Authorization and tenant isolation

### 2.1 Verified strengths

- Project/idea services scope by `user_id`.
- Routes inject `current_user.id` from auth.
- 404 used for not-found/access-denied in many paths.

### 2.2 Verified concerns

- Tenant isolation is enforced in code; live multi-tenant abuse testing was not performed here.

### 2.3 Findings

- AUTHZ-01: isolation looks correct in source, but full live multi-tenant verification is BLOCKED.

---

## 3. Secrets handling

### 3.1 Findings

- SECRET-01: `apps/web/.env.local` contains `CLERK_SECRET_KEY`.
- SECRET-02: `.env.local` also contains `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`.

### 3.2 Impact

- If `.env.local` leaves the local environment, secrets may be exposed.
- The severity depends on key scope and reuse.

### 3.3 Recommended action

- Remove `CLERK_SECRET_KEY` from committed `.env.local`.
- Store it only in the proper server-side secret channel per environment.

---

## 4. CORS and security headers

### 4.1 Backend CORS

- Config forbids wildcard `*` in production.
- `cors_origins_list` parsed from `CORS_ORIGINS`.

### 4.2 Frontend security headers

- `next.config.mjs` sets:
  - `X-Frame-Options: DENY`
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Strict-Transport-Security`
  - `Permissions-Policy`
  - `Content-Security-Policy` with Clerk domains and API origin

### 4.3 Findings

- HEADER-01: headers are configured in code and were verified in a production build response in prior work.
- HEADER-02: exact live header behavior on the deployed frontend is BLOCKED from this environment.

---

## 5. Dependency exposure

### 5.1 Findings

- DEP-01: frontend builds can embed `NEXT_PUBLIC_*` values at build time.
- DEP-02: `NEXT_PUBLIC_API_URL` is the key variable for backend reachability.
- DEP-03: `pnpm audit` locally shows 0 critical/0 high, with remaining advisories in dev/tooling.

### 5.2 AI provider keys

- Backend provider keys are optional in config.
- Frontend does not directly call AI providers. Good.
- Production provider key correctness is BLOCKED.

---

## 6. Error response leakage

### 6.1 Findings

- ERR-01: `normalizeApiError()` distinguishes 401, 403, 429, 404, 422, 5xx.
- ERR-02: server-side logging redacts sensitive URL parameters.
- ERR-03: health endpoints do not expose credentials.

### 6.2 Recommended action

- Keep error contract distinctions.
- Continue to avoid leaking internal details to clients.

---

## 7. Logging

### 7.1 Findings

- LOG-01: structured JSON logging with URL sanitization.
- LOG-02: `METRICS_SCRAPE_TOKEN` comparison uses `hmac.compare_digest` in auth.py.
- LOG-03: local logs do not contain real credentials in this environment.

---

## 8. Security summary

- Strong code-level controls in auth, tenant isolation, fail-closed config, headers, logging redaction, and dependency separation.
- Real risks:
  - committed server-side secret in `.env.local`
  - production API URL misconfiguration
  - unverified production environment and auth/CORS/JWKS config
  - unverified authenticated user journeys

---

*End of security audit report.*
