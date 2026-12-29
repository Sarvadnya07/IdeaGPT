# IdeaGPT — Final Release File Manifest (Independent Lists)

**Date:** 2026-12-26  
**Mode:** Read-only manifest — **NO files staged or committed**.  
**Baseline:** Branch `fix/ghcr-oci-label`, `HEAD` `7c1c18841d064ebac648e035f3a366398f986468`

---

## List A — Minimal `BUG-05` Release Files (10 files)

| File | Current Git Status | Exists in `origin/main`? | Unrelated Local Changes? | Safe to Include? | Notes |
|---|---|---|---|---|---|
| `apps/web/app/about/page.tsx` | Existing untracked *(modified `h3`→`h1`)* | `No` | `No` | **YES** | Static route, verified in prerender manifest |
| `apps/web/app/docs/page.tsx` | Existing untracked *(removed localhost + added `h1`)* | `No` | `No` | **YES** | Static route, verified in prerender manifest |
| `apps/web/app/pricing/page.tsx` | Existing untracked | `No` | `No` | **YES** | Requires `pricing-config.ts` |
| `apps/web/app/privacy/page.tsx` | Existing untracked *(modified `h3`→`h1`)* | `No` | `No` | **YES** | Static route, verified in prerender manifest |
| `apps/web/app/security/page.tsx` | Existing untracked *(modified `h3`→`h1`)* | `No` | `No` | **YES** | Static route, verified in prerender manifest |
| `apps/web/app/terms/page.tsx` | Existing untracked *(modified `h3`→`h1`)* | `No` | `No` | **YES** | Static route, verified in prerender manifest |
| `apps/web/app/faq/page.tsx` | Existing untracked | `No` | `No` | **YES** | Static route, verified in prerender manifest |
| `apps/web/app/changelog/page.tsx` | Existing untracked | `No` | `No` | **YES** | Static route, verified in prerender manifest |
| `apps/web/app/api-docs/page.tsx` | Existing untracked *(removed localhost link)* | `No` | `No` | **YES** | Static route, verified in prerender manifest |
| `apps/web/lib/pricing-config.ts` | Existing untracked | `No` | `No` | **YES** | Required by `pricing/page.tsx` |

### Files Flagged for Isolation (NOT blindly bundled in List A)
| File | Current Git Status | Exists in `origin/main`? | Unrelated Local Changes? | Status |
|---|---|---|---|---|
| `apps/web/app/page.tsx` | Tracked & modified (`153` lines vs `origin/main`) | `Yes` | **YES** | **BLOCKED for whole-file inclusion** — isolate only the footer `/guides` link fix (`origin/main:line 557`) before commit |
| `apps/web/components/landing/LandingHeader.tsx` | Tracked & modified (`51` lines vs `origin/main`) | `Yes` | **YES** | **Excluded** — `origin/main` version already exists |
| `apps/web/components/brand/IdeaGPTLogo.tsx` | Tracked & modified (`8` lines vs `origin/main`) | `Yes` | **YES** | **Excluded** — `origin/main` version already exists |

---

## List B — Minimal `DEF-07` Release Files (4 files + 1 test update)

| File | Current Git Status | Exists in `origin/main`? | Unrelated Local Changes? | Safe to Include? | Notes |
|---|---|---|---|---|---|
| `apps/web/lib/api/client.ts` | Tracked & modified | `Yes` | `No` | **YES** | Bounded idempotent retry interceptor & `sleepWithSignal` |
| `apps/web/lib/api/errors.ts` | Tracked & modified | `Yes` | `No` | **YES** | Error kinds, `isCanceledError`, `isIdempotentMethod`, mutation-safe messages |
| `apps/web/lib/api/retry.ts` | Newly created untracked | `No` | `No` | **YES** | Retry policy, backoff clamping, `sleepWithSignal` |
| `apps/web/tests/api-retry.test.ts` | Newly created untracked | `No` | `No` | **YES** | 25 regression tests |
| `apps/web/tests/api-errors.test.ts` | Tracked & modified (prior Phase 2 update) | `Yes` | `No` | **YES** | Updated `500` vs `503` assertions |

---

## Explicitly Excluded from Application Release Manifests
- All markdown audit/remediation reports.
- `apps/web/next.config.mjs` (CSP unchanged).
- Clerk configuration / keys.
- Mermaid / `sanitize-svg` (`BUG-06`).
- Other Phase 2 files (`DEF-01`–`DEF-06`, `DEF-08`–`DEF-09`).
