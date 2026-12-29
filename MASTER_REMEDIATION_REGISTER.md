# IDEAGPT — Master Issue Register (Reconciled, Updated 2026-12-25)

This register keeps the historical `IDEA-*` findings and the newer `ID-*` findings
in one place. It does not delete older findings. It records only what is verified
from the current working tree and the latest read-only cloud audits.

Sources used for this update:
- Current working tree on branch `fix/ghcr-oci-label`, HEAD `0c31f92`
- Latest read-only cloud audit reports in repository root
- Latest local frontend validation run (`typecheck`, `lint`, `test`, `build`)

Severity:
- P0 critical
- P1 major production / security blocker
- P2 reliability / integration / operational
- P3 minor / hardening / documentation
- INFO observation

Status:
- VERIFIED
- PARTIAL
- OPEN
- BLOCKED
- DEFERRED
- RESOLVED
- NOT AN ISSUE

---

## 0. Audit context

Latest read-only cloud audits:
- Vercel project comparison
- Canonical project decision
- Production environment audit
- Preview SSO access audit
- Render environment relationship
- Cloud remediation plan
- Production backend discovery
- Environment isolation report
- Database/Redis environment audit
- Production API compatibility report
- Production backend decision

No Vercel, Render, Supabase, Upstash, or Clerk changes were made in those audits.
No Git mutation was made.

Latest local validation on `fix/ghcr-oci-label`:
- `cd apps/web && pnpm run typecheck` → exit 0
- `cd apps/web && pnpm run lint` → exit 0
- `cd apps/web && pnpm run test -- --run` → exit 0; 25 files, 209 tests passed
- `cd apps/web && pnpm run build` → exit 0; 30 routes generated
- `apps/web/lib/api/base-url.ts` modified (uncommitted)
- `apps/web/tests/api-base-url.test.ts` added (untracked)

---

## 1. ID-01 series (API base URL hardening)

### ID-01 — Production API URL validation

| Field | Value |
|---|---|
| Severity | P1 |
| Status | PARTIAL (working-tree change, not committed, not deployed) |
| Affected files | `apps/web/lib/api/base-url.ts`, `apps/web/lib/api/errors.ts`, `apps/web/lib/api/client.ts`, `apps/web/lib/api/index.ts` |
| Evidence | Code now returns `""` for invalid production URLs instead of passing localhost through in production; error path uses `getApiBaseUrl()` and a fixed config message instead of echoing the raw configured URL |
| Root cause | Production builds could resolve API base URL to localhost or to an empty URL when `NEXT_PUBLIC_API_URL` was missing or invalid |
| Current status | Guard implemented; needs commit, deploy, and runtime verification |
| Dependencies | ID-06 (Production `NEXT_PUBLIC_API_URL`), ID-07, cloud verification of Production backend |
| Verification | Focused tests, full test suite, typecheck, lint, build, then authenticated Preview/runtime check of effective base URL and error messages |
| Rollback | Revert the two-file change and redeploy prior known state |

### ID-01B — IPv4-mapped IPv6 loopback bypass

| Field | Value |
|---|---|
| Severity | P2 (confirmed defect in prior guard) |
| Status | OPEN — fix implemented in working tree, approval needed before commit |
| Affected files | `apps/web/lib/api/base-url.ts` |
| Evidence | Prior guard only checked `7f00:1`; current code parses mapped IPv4 in both dotted-decimal and hex forms and rejects `127/8` and all-zero octets |
| Root cause | Mapped IPv6 loopback addresses were not fully normalized before the loopback check |
| Dependencies | ID-01 |
| Verification | Focused tests for `::ffff:127.0.0.2`, `::ffff:7f00:2`, `::ffff:0:0`, and valid mapped public addresses |
| Rollback | Revert the mapping parse + loopback check |

### ID-01C — Credentials in production API URLs

| Field | Value |
|---|---|
| Severity | P3 (hardening) |
| Status | OPEN — fix implemented in working tree, approval needed before commit |
| Affected files | `apps/web/lib/api/base-url.ts` |
| Evidence | Production path now rejects URLs where `parsed.username` or `parsed.password` is present |
| Root cause | Credentials could be accepted into a `NEXT_PUBLIC_API_URL` value and would then be embedded in the client bundle and possible error text |
| Dependencies | ID-01 |
| Verification | Focused tests for username-only, password-only, and user:password URLs in production |
| Rollback | Revert the credential check |

### ID-01D — Production HTTP policy

| Field | Value |
|---|---|
| Severity | P3 (policy decision) |
| Status | DEFERRED |
| Affected files | `apps/web/lib/api/base-url.ts` |
| Evidence | Production resolver currently allows `http:` and `https:` for non-loopback hosts |
| Root cause | No explicit production-only HTTPS requirement yet |
| Dependencies | Product/security decision |
| Verification | Decision record, then optional code change if HTTPS-only is desired |
| Rollback | Revert if policy changes |

---

## 2. ID-02 series (frontend/backend AI route contract)

### ID-02 — SSE event mismatch

| Field | Value |
|---|---|
| Severity | P3 |
| Status | OPEN — not approved |
| Affected files | `apps/web/hooks/useAITask.ts` (likely), `apps/api/.../tasks.py` (likely) |
| Evidence | Frontend hook reportedly handles `task_update`; backend reportedly emits `progress`/`done`; hook reportedly has no current call sites |
| Root cause | Event naming mismatch between frontend SSE consumer and backend emitter |
| Dependencies | Actual usage or integration requirement must be established before change |
| Verification | Confirm whether the hook is used; if used, align event names and consume the `done` payload; if unused, document that |
| Rollback | Revert alignment or restore prior hook behavior |

### IDEA-02 — Frontend AI calls use `/ai/v1/...` but backend mounts AI routes at `/ai/...`

| Field | Value |
|---|---|
| Severity | HIGH (P1) |
| Status | VERIFIED (historical) |
| Affected files | `apps/web/hooks/*`, `apps/web/app/(dashboard)/*`, `apps/api/app/api/routes/ai/__init__.py` |
| Evidence | Frontend strings include `/ai/v1/...`; backend mounts AI routes at `/ai` |
| Root cause | Frontend and backend route conventions diverged |
| Dependencies | ID-01 series for base URL; route alignment needed before live AI workflow verification |
| Verification | Compare frontend endpoint strings to backend route tree; call mismatched paths in a controlled test environment |
| Rollback | Revert route alignment if it proves wrong |

---

## 3. ID-03 (public marketing pages)

### ID-03 — Public marketing page access decision

| Field | Value |
|---|---|
| Severity | P3 (likely) |
| Status | OPEN — requires product decision |
| Affected files | `apps/web/proxy.ts`, marketing page routes in working tree |
| Evidence | Marketing pages exist in working tree; middleware public matcher may not include them |
| Root cause | Product/trust decision about which pages are public |
| Dependencies | Product decision |
| Verification | Confirm intended public pages; add middleware matchers only if required |
| Rollback | Revert matcher changes if decision changes |

---

## 4. ID-04 / IDEA-04 (environment separation verification)

### ID-04 — Production/preview environment variable separation not independently verified

| Field | Value |
|---|---|
| Severity | HIGH (P1) in historical register; currently BLOCKED |
| Status | BLOCKED |
| Affected systems | Vercel, Render |
| Evidence | Current environment cannot inspect live hosting env vars from this workspace |
| Root cause | Access limitation, not a code defect |
| Dependencies | Owner/authorized access to hosting dashboards |
| Verification | Inspect hosting env var scopes directly |
| Rollback | N/A (read-only verification) |

---

## 5. ID-05 / IDEA-05 (live DB schema vs migration head)

### ID-05 — Live deployed database schema vs migration head not verified

| Field | Value |
|---|---|
| Severity | MEDIUM (P2) |
| Status | BLOCKED |
| Affected systems | Production/preview PostgreSQL, Alembic |
| Evidence | Local head `e3f4a5b6c7d8`; no live DB access from this workspace |
| Root cause | Access limitation |
| Dependencies | Read-only non-prod DB access or owner confirmation |
| Verification | `alembic current` / schema comparison against non-prod clone |
| Rollback | N/A (read-only verification) |

---

## 6. ID-06 / IDEA-01-class production API URL configuration

### ID-06 — Vercel `idea-gpt-web` Production scope lacks `NEXT_PUBLIC_API_URL`

| Field | Value |
|---|---|
| Severity | P1 |
| Status | CONFIRMED (read-only cloud audit); cloud approval needed |
| Affected system | Vercel Production environment on `idea-gpt-web` |
| Evidence | Production env metadata showed Clerk vars only; `NEXT_PUBLIC_API_URL` present only in Preview scope in prior verification |
| Root cause | Production frontend builds may resolve API base URL to `""` and all API calls fail with config error |
| Dependencies | Verified Production backend endpoint; verified HTTPS, `/api/v1` compatibility, CORS, auth compatibility, environment separation |
| Verification | Add Production value only after backend is verified; redeploy from `main`; verify Production API calls resolve |
| Rollback | Remove/replace Production value and redeploy |

### IDEA-01 — Deployed frontend shows localhost API error

| Field | Value |
|---|---|
| Severity | HIGH (P1) |
| Status | VERIFIED (historical); overlapped by ID-01/ID-06 now |
| Affected files | `apps/web/.env.local`, `apps/web/lib/api/base-url.ts`, Vercel env config |
| Evidence | `.env.local` contains localhost API URL; resolver used configured value or localhost fallback |
| Root cause | Production config missing or relying on local env file |
| Dependencies | ID-01, ID-06 |
| Verification | Same as ID-01 + ID-06 |
| Rollback | Same as ID-01 + ID-06 |

---

## 7. ID-07 (duplicate Vercel project)

### ID-07 — Two Vercel projects on the same repo

| Field | Value |
|---|---|
| Severity | P2 |
| Status | CONFIRMED (read-only cloud audit); product/cloud decision needed |
| Affected projects | `idea-gpt-web`, `ideagpt` |
| Evidence | Both projects connected to `Sarvadnya07/IdeaGPT` on `main`; `idea-gpt-web` root `apps/web`; `ideagpt` root repo root; `ideagpt` env shape backend-like; `ideagpt` public domain previously returned 500 |
| Root cause | Duplicate/misconfigured project alongside canonical frontend project |
| Dependencies | Product/cloud decision on whether `ideagpt` stays untouched or is retired |
| Verification | Compare root directory, environment shape, domain, deployment history before any cloud action |
| Rollback | Revert specific setting or reconnect/recreate intended config from prior known state |

---

## 8. ID-08 / IDEA-08 (Preview SSO access / authenticated E2E)

### ID-08 — Preview SSO blocks inspection

| Field | Value |
|---|---|
| Severity | P2 (verification blocker) |
| Status | BLOCKED |
| Affected system | Vercel Preview deployment on `idea-gpt-web` |
| Evidence | Preview branch URL previously returned 302 to Vercel SSO login |
| Root cause | Vercel SSO protection blocks unauthenticated CLI/browser inspection |
| Dependencies | Authorized browser session or explicitly approved temporary access method |
| Verification | Inspect built bundle and run authenticated E2E with authorized session |
| Rollback | N/A (do not weaken SSO) |

### IDEA-08 — Authenticated dashboard journeys cannot be verified end to end here

| Field | Value |
|---|---|
| Severity | MEDIUM (P2) |
| Status | BLOCKED |
| Affected flows | Clerk-authenticated dashboard journeys |
| Evidence | No authorized non-interactive Clerk session available in this environment |
| Root cause | Access limitation |
| Dependencies | Authorized test account / authorized browser session |
| Verification | Run manual authenticated checklist with authorized accounts |
| Rollback | N/A |

---

## 9. ID-09 / IDEA-14 (Render git_sha)

### ID-09 — Render Git SHA unknown

| Field | Value |
|---|---|
| Severity | P3 |
| Status | CONFIRMED (Preview observation); cloud action needed |
| Affected system | Render backend health endpoint |
| Evidence | `/health/live` previously returned `git_sha: "unknown"` |
| Root cause | Backend did not have a usable deployment commit variable exposed through health at time of inspection; Render service config not inspectable here |
| Dependencies | Render read-only access or owner confirmation; possible commit traceability change |
| Verification | Confirm commit visibility in Render or equivalent; verify after redeploy |
| Rollback | Revert specific config if it proves wrong |

### IDEA-14 — `git_sha` is `"unknown"` locally

| Field | Value |
|---|---|
| Severity | LOW (P3) |
| Status | VERIFIED locally (historical) |
| Affected system | Local health endpoint |
| Evidence | Local health response shows `git_sha: "unknown"` |
| Root cause | No SHA env var set locally |
| Dependencies | Production inject of SHA |
| Verification | Confirm production health shows real SHA |
| Rollback | N/A locally |

---

## 10. ID-10 / IDEA-09 / IDEA-10 (API client duality and error wording)

### ID-10 — Two API clients exist; public client is unauthenticated

| Field | Value |
|---|---|
| Severity | LOW (P3) |
| Status | VERIFIED (historical) |
| Affected files | `apps/web/lib/api/index.ts`, `apps/web/lib/api/client.ts` |
| Evidence | Code has both `api` and `useApiClient()`; comments warn about misuse |
| Root cause | Design choice with misuse risk |
| Dependencies | Code review, protected-flow usage audit |
| Verification | Confirm protected flows use authenticated client |
| Rollback | Revert if misused |

### IDEA-09 — Same as above (historical duplicate register entry)

| Field | Value |
|---|---|
| Severity | LOW (P3) |
| Status | VERIFIED (historical) |
| Note | Merged into ID-10 for the reconciled register |

### IDEA-10 — Error message wording could confuse 401 and 403

| Field | Value |
|---|---|
| Severity | LOW (P3) |
| Status | VERIFIED (historical) |
| Affected files | `apps/web/lib/api/errors.ts` |
| Evidence | `normalizeApiError()` distinguishes 401 and 403 |
| Root cause | UX clarity risk |
| Dependencies | Keep current distinction |
| Verification | Confirm 401/403 messages remain distinct |
| Rollback | Revert if wording changes |

---

## 11. ID-11 (Preview `NEXT_PUBLIC_API_URL`)

### ID-11 — Preview `NEXT_PUBLIC_API_URL` verified valid

| Field | Value |
|---|---|
| Severity | INFO |
| Status | RESOLVED / verified |
| Evidence | Prior `vercel env pull --environment=preview` showed HTTPS, host `ideagpt-api-preview.onrender.com`, path `/api/v1`, no creds |
| Note | Reference only; not assumed to be Production |

---

## 12. ID-12 / IDEA-12-family (backend reliability / background tasks / cold start)

### ID-12 — Background AI tasks run in-process; Render spin-down can interrupt

| Field | Value |
|---|---|
| Severity | P2 (potential) |
| Status | POTENTIAL RISK |
| Affected files | `apps/api/.../tasks.py`, backend lifespan/startup cleanup |
| Evidence | Background tasks run in-process; startup cleanup exists; cold start previously observed on Preview |
| Root cause | Free-tier/serverless-style instance behavior can interrupt in-process work |
| Dependencies | Preview testing; possible keep-alive/worker decision |
| Verification | Test under Preview; evaluate keep-alive/worker if needed |
| Rollback | Revert infra change if unwanted |

### IDEA-06 — Local dev uses SQLite and empty Redis

| Field | Value |
|---|---|
| Severity | MEDIUM (P2) |
| Status | VERIFIED locally; PRODUCTION IMPACT UNKNOWN |
| Affected files | `apps/api/app/core/database.py`, `apps/api/app/core/redis.py`, `.env` |
| Evidence | Local `REDIS_URL` empty; local health shows Redis unconfigured |
| Root cause | Local environment does not match production topology |
| Dependencies | Production-like test env |
| Verification | Confirm Redis/PostgreSQL-dependent features behave correctly in production-like config |
| Rollback | N/A |

### IDEA-15 — Redis unavailability behavior depends on which features rely on it

| Field | Value |
|---|---|
| Severity | MEDIUM (P2) |
| Status | BLOCKED |
| Affected files | `apps/api/app/core/redis.py`, rate limiter, task/caching paths |
| Evidence | Local Redis unconfigured; production dependency scope not fully verified |
| Root cause | Dependency scope not fully verified |
| Dependencies | Production-like failure testing or owner confirmation |
| Verification | Confirm graceful degradation or explicit failure when Redis is unavailable |
| Rollback | N/A |

---

## 13. ID-13 / IDEA-13 (docs / deployment guidance)

### ID-13 — Production API URL contract not enforced strongly enough in docs

| Field | Value |
|---|---|
| Severity | MEDIUM (P2) |
| Status | VERIFIED (historical) |
| Affected files | `docs/DEPLOYMENT.md`, `docs/API.md`, `apps/web/.env.example` |
| Evidence | Localhost default in `.env.local` and example docs |
| Root cause | Documentation/process gap |
| Dependencies | Documentation update decision |
| Verification | Confirm fresh deployer cannot accidentally ship localhost |
| Rollback | Revert doc changes if unnecessary |

---

## 14. ID-14 / IDEA-14-series (Render service inspection)

### ID-14 — Render service config/logs/start command/branch/env not inspectable

| Field | Value |
|---|---|
| Severity | P2 |
| Status | BLOCKED by access |
| Affected system | Render |
| Evidence | No `RENDER_API_KEY`; only public health probes available; Production backend not verified |
| Root cause | Access limitation |
| Dependencies | Render read-only access or owner confirmation |
| Verification | Inspect Render service metadata and health endpoints where read-only access allows |
| Rollback | N/A |

---

## 15. ID-15 / IDEA-16 (security config verification)

### ID-15 — `pip-audit` not installed; Python dependency audit not run

| Field | Value |
|---|---|
| Severity | P3 |
| Status | OPEN |
| Affected system | Python dependency audit |
| Evidence | `No module named pip_audit` locally |
| Root cause | Tool not installed locally |
| Dependencies | Environment with pip-audit/CI |
| Verification | Run `pip-audit -r apps/api/requirements.txt` in suitable environment |
| Rollback | N/A |

### ID-16 / IDEA-16 — JS audit advisories / production CORS, JWKS, Clerk party behavior

| Field | Value |
|---|---|
| Severity | P3 for JS advisories; P2 for production auth/CORS/JWKS verification |
| Status | TRACKED for JS advisories; BLOCKED for production config verification |
| Affected systems | `pnpm audit`, backend config, Clerk dashboard |
| Evidence | `pnpm audit --audit-level=high` previously showed 2 low and 7 moderate advisories; production auth/CORS/JWKS config not independently verified |
| Root cause | Supply-chain advisories present; production config cannot be inspected from this workspace |
| Dependencies | Advisory review decision; owner/authorized access for production config |
| Verification | Review advisories; verify production auth/CORS/JWKS settings |
| Rollback | Revert dependency upgrades if unwanted |

---

## 16. ID-17 / IDEA-17 / IDEA-20 (local env hygiene)

### ID-17 — Local production build embeds `.env.local` localhost literal

| Field | Value |
|---|---|
| Severity | INFO |
| Status | Expected / by design |
| Evidence | Built chunk contains literal localhost; guard string present; unit test + probes reject loopback |
| Note | Local builds show config error; deployed Preview/Prod envs are HTTPS |

### IDEA-17 — Local SQLite test DB files present

| Field | Value |
|---|---|
| Severity | LOW (P4) |
| Status | VERIFIED (historical) |
| Affected files | `apps/api/test.db`, `apps/api/test_alembic.db` |
| Note | Local artifacts; not a production issue |

### IDEA-20 — `.env.local` also contains test publishable key

| Field | Value |
|---|---|
| Severity | LOW (P4) |
| Status | VERIFIED (historical) |
| Note | Treat `.env.local` as environment-only, not a deployment artifact |

---

## 17. ID-INFO / INFO-* items

### INFO-AI — `/ai/v1` prefix mismatch claim

| Field | Value |
|---|---|
| Severity | INFO |
| Status | REFUTED in favor of direct route-tree comparison |
| Note | Frontend AI paths should be compared to actual backend route tree; do not assume catalog correctness |

### INFO-SEC — Clerk secret local exposure claim

| Field | Value |
|---|---|
| Severity | INFO |
| Status | Safe local server-side configuration (historical) |
| Evidence | `.env.local` ignored/untracked in examined state; value not in tracked files or `.next` |
| Note | Do not commit the file |

### INFO-CORS — Preview CORS

| Field | Value |
|---|---|
| Severity | INFO |
| Status | VERIFIED for Preview origins (historical) |
| Note | Review localhost origin for Production if desired (cloud env) |

---

## 18. Reconciled summary

### By current ID-* register

- P0: 0
- P1: ID-06, ID-01 (partial, working-tree)
- P2: ID-01B, ID-07, ID-08, ID-09, ID-12 (potential), ID-14, plus blockers ID-04, ID-05, ID-16 (config verification)
- P3: ID-01C, ID-01D, ID-02, ID-03, ID-13, ID-15, ID-16 (JS advisories)
- RESOLVED/INFO: ID-11, INFO-AI handling, INFO-SEC handling, INFO-CORS, ID-17

### Historical IDEA-* items kept for traceability

- VERIFIED: IDEA-09, IDEA-10, IDEA-11, IDEA-14, IDEA-17, IDEA-18, IDEA-19, IDEA-20
- VERIFIED with production uncertainty: IDEA-06
- VERIFIED historical and overlapped by ID series: IDEA-01, IDEA-03
- BLOCKED: IDEA-04, IDEA-05, IDEA-07, IDEA-08, IDEA-15, IDEA-16
- HIGH historical: IDEA-02 (route contract)

---

## 19. Approval needed next

1. Gate A local validation complete for `apps/web` on `fix/ghcr-oci-label`.
2. Gate B commit approval for the two-file ID-01B/ID-01C change.
3. Gate C push and Preview deployment approval.
4. Cloud approvals for Production `NEXT_PUBLIC_API_URL`, duplicate project decision, Render commit visibility, and live verification access.
5. Product decision on ID-03.
6. Authorized Preview browser + Clerk test account for authenticated E2E.

No commit, push, deploy, or cloud change is made until the relevant gate is approved.
