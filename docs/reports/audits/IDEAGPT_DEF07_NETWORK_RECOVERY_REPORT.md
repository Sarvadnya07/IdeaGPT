# IdeaGPT — `DEF-07` Network Recovery Report

**Date:** 2026-12-26  
**Mode:** Local implementation & verification only (`DEPLOYED: NO`)

---

## 1. Root Cause (`VERIFIED`)
When Render Free sleeps, its edge proxy returns `HTTP 502` during `OPTIONS` preflight **before** FastAPI's `CORSMiddleware` runs. Without `Access-Control-Allow-Origin`, the browser blocks the response and passes Axios an opaque `ERR_NETWORK` with `response === undefined`. Frontend JavaScript **cannot** fix missing CORS headers on an infrastructure-generated `502` response.

---

## 2. Files Changed / Added
- **Modified:** [apps/web/lib/api/errors.ts](file:///c:/Users/ASUS/Desktop/01_STUDY_AND_DEVELOPMENT/STUDY/DEVELOPMENT/PROJECTS/IdeaGPT/apps/web/lib/api/errors.ts)
- **Modified:** [apps/web/lib/api/client.ts](file:///c:/Users/ASUS/Desktop/01_STUDY_AND_DEVELOPMENT/STUDY/DEVELOPMENT/PROJECTS/IdeaGPT/apps/web/lib/api/client.ts)
- **Added:** [apps/web/lib/api/retry.ts](file:///c:/Users/ASUS/Desktop/01_STUDY_AND_DEVELOPMENT/STUDY/DEVELOPMENT/PROJECTS/IdeaGPT/apps/web/lib/api/retry.ts)
- **Added:** [apps/web/tests/api-retry.test.ts](file:///c:/Users/ASUS/Desktop/01_STUDY_AND_DEVELOPMENT/STUDY/DEVELOPMENT/PROJECTS/IdeaGPT/apps/web/tests/api-retry.test.ts)

---

## 3. Retry Eligibility Rules & Backoff Strategy
- **Eligible methods ONLY:** `GET`, `HEAD`, `OPTIONS` (`isIdempotentMethod`).
- **Never auto-retried:** `POST`, `PATCH`, `PUT`, `DELETE` (protects against duplicate mutations when server-side outcome is unknown).
- **Eligible errors:** HTTP `502`, `503`, `504` and opaque `ERR_NETWORK` / no-response failures when `navigator.onLine !== false`.
- **Non-retryable errors:** `401`, `403`, `404`, `422`, `429`, ordinary `500`, `ECONNABORTED`, `ETIMEDOUT`, and `navigator.onLine === false`.
- **Limits:** `MAX_IDEMPOTENT_RETRIES = 2` (max 3 total attempts), `BASE_RETRY_DELAY_MS = 1000` (1s, 2s exponential backoff), `MAX_RETRY_JITTER_MS = 250`, `MAX_RETRY_ELAPSED_MS = 12000`.
- **Toast deduplication:** Single calm wakeup toast (`id: "ideagpt-backend-wakeup"`) during retry, dismissed on recovery or exhaustion; terminal error toast uses stable category ID (`ideagpt-api-error-<kind>`).

---

## 4. Non-Idempotent Failure Copy
For `POST`/`PATCH`/`PUT`/`DELETE` failures on `502`/`503`/`504`, `timeout`, or opaque `ERR_NETWORK`, `normalizeApiError(error, { method })` explicitly avoids claiming the request failed and instructs the user to **verify whether the change was saved before retrying**.

---

## 5. Error Classification (`ApiErrorKind`)
`auth` (`401`), `forbidden` (`403`), `not_found` (`404`), `validation` (`422`), `rate_limit` (`429`), `gateway_cold_start` (`502`/`503`/`504`), `server` (`>=500`), `timeout` (`ECONNABORTED`/`ETIMEDOUT`), `offline` (`navigator.onLine === false`), `network` (`ERR_NETWORK` / opaque preflight), `unknown`.

---

## 6. Remaining Infrastructure Limitations
- Render Free cold starts will still emit an initial infrastructure `502` and a browser DevTools CORS console entry before the backend wakes up.
- Bounded frontend retries recover automatically for safe read requests once the backend starts listening, without requiring a paid always-on plan.
