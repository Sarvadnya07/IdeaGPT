# IdeaGPT — Controlled Remediation Test Results

**Date:** 2026-12-26  
**Scope:** Local automated validation of `BUG-05` and `DEF-07` (`DEPLOYED: NO`).

---

## 1. Frontend Validation Results (`apps/web`)

| Check | Command | Result | Exit Code | Notes |
|---|---|---|---:|---|
| TypeScript (`tsc`) | `pnpm run typecheck` | **PASS** | `0` | After fixing `RetryableAxiosConfig` (`Omit<RetryConfigMeta, "method">`) and Vitest mock typing in `api-retry.test.ts` |
| ESLint | `pnpm run lint` | **PASS** | `0` | Clean |
| Vitest (full suite) | `pnpm run test` | **PASS (`29/29` files, `242/242` tests)** | `0` | Includes **19 new tests** in `tests/api-retry.test.ts` + 11 in `tests/api-errors.test.ts` + 4 in `tests/pricing.test.tsx` |
| Next.js production build | `pnpm run build` | **PASS (`30/30` routes generated)** | `0` | Clean Next.js 16.5.3 Turbopack build |
| Prerender manifest check | `.next/prerender-manifest.json` | **PASS (`9/9` existing routes `True`, `/guides` `False`)** | `0` | `/about`, `/docs`, `/pricing`, `/privacy`, `/security`, `/terms`, `/faq`, `/changelog`, `/api-docs` all present |

---

## 2. `DEF-07` Regression Test Coverage (`tests/api-retry.test.ts`, 19/19 PASS)

- GET `502` → recovers on retry (`calls === 2`, wakeup toast shown & dismissed, zero error toast).
- GET repeated `503` → exhausts after 2 retries (`calls === 3`, single terminal error toast, wakeup toast dismissed).
- OPTIONS opaque `ERR_NETWORK` → recovers on retry (`calls === 2`).
- OPTIONS repeated opaque `ERR_NETWORK` → exhausts after 2 retries (`calls === 3`).
- `POST`, `PATCH`, `PUT`, `DELETE` on `ERR_NETWORK` → **never retried** (`calls === 1`, copy warns to verify before retrying).
- `ECONNABORTED` / `ETIMEDOUT` → classified as `timeout`, **never retried**.
- HTTP `401`, `403`, `404`, `422`, `500` → **never retried** (`calls === 1`).
- `maxElapsedMs` duration cap enforced.
- Exponential backoff with jitter verified.
- Offline (`navigator.onLine === false`) classified as `offline`, **never retried**.
- `isIdempotentMethod` strictly allows only `GET`, `HEAD`, `OPTIONS`.

---

## 3. Not Tested / Excluded
- Live Production deployment verification (`DEPLOYED: NO`).
- Clerk/CSP mismatch (explicitly excluded from this task).
- Backend infrastructure / Render settings (explicitly excluded from this task).
- Production/Preview write tests (prohibited).
