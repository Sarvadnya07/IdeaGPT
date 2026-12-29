# SECURITY REVIEW UPDATE — IdeaGPT

Date: 2026-12-25
Scope: update after ID-01 implementation and Preview read-only checks. No security settings were changed.

## 1. Secret handling — unchanged, safe local configuration

- `apps/web/.env.local` is ignored (`.gitignore:48 *.env.*`) and untracked; no commits in history. Not re-printed. Same conclusion as `SECRET_EXPOSURE_ASSESSMENT.md`: **SAFE LOCAL SERVER-SIDE CONFIGURATION.**
- Preview Vercel env values were inspected read-only by name/scope only. `NEXT_PUBLIC_API_URL` value was parsed from a temp file (deleted): `https://ideagpt-api-preview.onrender.com/api/v1`, no credentials, no query. Secret values were written only into a temp file that was deleted; no secret value was printed.
- No new secret exposure evidence.

## 2. ID-01 guard security review

**Confirmed defect ID-01B (P2): IPv4-mapped IPv6 loopback bypass.**
- Evidence: direct module run in production mode, `http://[::ffff:127.0.0.2]:8000/api/v1` is returned unchanged; only `[::ffff:127.0.0.1]` is rejected.
- Cause: `apps/web/lib/api/base-url.ts:40-46` checks `7f00:1` only.
- Exploitability: requires the production build env to be set to a mapped IPv6 address; not present in verified Preview env. Incomplete guard against misconfiguration.
- Minimal remediation: parse the mapped IPv4 hex value and reject 127.0.0.0/8 + 0.0.0.0; add tests. Needs approval.

**Hardening ID-01C (P3): credentials in accepted production URL.**
- Evidence: `https://user:pass@api.example.com/api/v1` is returned unchanged; `apps/web/lib/api/errors.ts:144` prints the base URL in network-error toasts.
- Impact: if a credential were placed in `NEXT_PUBLIC_API_URL`, it is public in the browser bundle anyway, and would be shown in error text. No current evidence of such value.
- Minimal remediation: reject URLs with username/password in production; add tests. Needs approval.

**Invalid base URL handling:** rejected production URLs return `""`; client interceptor blocks requests; error message is generic and does not echo the rejected URL (tested with `localhost:8123`). No silent frontend-origin fallback in the authenticated client. The unused unauthenticated axios instance `lib/api/index.ts` has no interceptor; no app imports found.

## 3. Live Preview security checks (read-only)

| Check | Result | Assessment |
|---|---|---|
| CORS preflight with `Origin: https://evil.example` | 400 `Disallowed CORS origin`; no ACAO header | Pass |
| CORS preflight with Preview branch/deployment origins | 200; ACAO echoed; credentials true | Pass for Preview |
| CORS preflight with `https://idea-gpt-web.vercel.app` | 200; ACAO echoed | Pass for production web domain |
| CORS preflight with `http://localhost:3000` | 200; ACAO echoed | Dev origin allowed on Preview; review for Production |
| Unauthenticated `GET /api/v1/projects/` | 401 | Pass |
| Unauthenticated `GET /api/v1/ai/providers` | 401 | Pass |
| Unauthenticated `GET /api/v1/ai/tasks/nonexistent` | 401 | Pass |
| Invalid Bearer token | 401 `Invalid authentication token` | Pass |
| Unauthenticated `GET /health/config` | 401 | Pass |
| Vercel Preview browser access | 302 redirect to Vercel SSO login | Good (deployment protection); blocks bundle inspection |

CORS allowlist on Preview is configured with explicit origins; wildcard not observed. Actual Render env value not read.

## 4. Authentication and authorization controls (re-verified statically)

- Backend Clerk JWT verification: RS256 only, JWKS from issuer, signature/exp/nbf/iat/iss/sub checks; optional `azp`; test HS256 path gated by `APP_ENV=test` + secret; production config fails closed on missing issuer, test secret, wildcard CORS, SQLite, missing `CREDENTIAL_ENCRYPTION_KEY`, wildcard `FORWARDED_ALLOW_IPS`.
- All inspected data/AI/credential routes depend on `get_current_user`; user ownership passed to services.
- Metrics/config/diagnostics endpoints require `verify_metrics_auth`.
- `RequestLoggingMiddleware` uses JSON logs, sanitizes request IDs (regex, UUID fallback) and redacts sensitive query parameters; does not log Authorization headers.
- `get_client_ip` honors trusted proxy config, rejects spoofed X-Forwarded-For from untrusted peers.
- Error handlers return generic 500 without stack traces; request IDs included.
- Frontend security headers in `apps/web/next.config.mjs`: CSP, HSTS, `X-Frame-Options: DENY`, `nosniff`, Referrer-Policy, Permissions-Policy; CSP `connect-src` built from `NEXT_PUBLIC_API_URL` origin plus Clerk/domain allowlist; dev origins excluded in production config.

## 5. Previously open findings status

| ID | Status |
|---|---|
| ID-01 (localhost guard) | Partially resolved; ID-01B confirmed defect; ID-01C hardening gap |
| ID-02 (SSE event names) | Open, latent, P3; not approved for change |
| ID-03 (public pages behind Clerk) | Open, requires product decision |
| ID-04 (full flake8 style debt) | Open/deferred, no security impact |
| ID-05 (live authenticated E2E gap) | Open; live E2E still not run |
| ID-06 (Production `NEXT_PUBLIC_API_URL` missing) | New, P1 for Production, cloud approval needed |
| ID-07 (duplicate Vercel projects) | New, P2 operational, cloud/product decision |
| ID-09 (Preview backend `git_sha` unknown) | New, P3 operational |
| ID-10 (cold start) | New, P2 operational |

## 6. Dependency and code review results

- `pnpm audit --audit-level=high`: 9 vulnerabilities found (2 low, 7 moderate); exit 0 (no high/critical). No dependency change made.
- `pip-audit`: not installed (`No module named pip_audit`); Python dependency audit NOT run.
- Backend mypy 158 files pass; CI flake8 gate (`E9,F63,F7,F82`) passes; pytest 322 passed / 4 skipped.
- Full-style flake8 still reports 961 style findings (not a security issue; not fixed).
- Not re-audited in depth this pass: every frontend rendering path for XSS, all SSRF paths (provider URLs / custom providers), file upload/download handling. These remain review gaps, not confirmed defects.

## 7. Confirmed security issues summary

1. **ID-01B (P2)** — mapped IPv6 loopback bypass of the new guard.
2. **ID-06 (P1, Production only)** — missing `NEXT_PUBLIC_API_URL` in Vercel Production; functional failure, not a security leak.
3. No confirmed credential exposure, auth bypass, IDOR, or open CORS wildcard was found in this pass.

No security settings or secrets were changed.
