# IdeaGPT — `DEF-07` Network & Cold-Start Failure Analysis (Read-Only)

**Date:** 2026-12-26  
**Inspected Files:**
- [apps/web/lib/api/client.ts](file:///c:/Users/ASUS/Desktop/01_STUDY_AND_DEVELOPMENT/STUDY/DEVELOPMENT/PROJECTS/IdeaGPT/apps/web/lib/api/client.ts)
- [apps/web/lib/api/errors.ts](file:///c:/Users/ASUS/Desktop/01_STUDY_AND_DEVELOPMENT/STUDY/DEVELOPMENT/PROJECTS/IdeaGPT/apps/web/lib/api/errors.ts)

---

## 1. Current Frontend API Client Behavior (`VERIFIED`)

In `apps/web/lib/api/client.ts`:
- `timeout: 45000` (45s).
- **Zero automatic retries** in the Axios instance (`interceptors.response.use` immediately shows `toast.error(normalizeApiError(error).message)` and rejects).
- Calls `getToken()` on every request and attaches `Authorization: Bearer <token>`.

In `apps/web/lib/api/errors.ts` (current local working tree — **`NOT DEPLOYED`**):
- Maps `401`, `403`, `404`, `422`, `429`, `502`/`503`/`504`, `>=500`.
- For `502`/`503`/`504`, returns `isNetworkError: true` with `"The backend service is waking up or temporarily unavailable. Please wait a few seconds and retry."`
- When `error.response` is **undefined**, falls through to:
  `"Cannot connect to API server at ${configuredBaseUrl}. Please check backend availability and try again."`

---

## 2. How Axios Classifies Each Failure Mode

| Failure Mode | `error.response` | `error.code` | Reliably Distinguishable in Browser JS? | Notes |
|---|---|---|---|---|
| **HTTP `502` / `503` / `504` (with CORS headers)** | Present (`status: 502/503/504`) | `ERR_BAD_RESPONSE` | **Yes** | Caught cleanly by the local `DEF-07` status check. |
| **CORS-blocked `OPTIONS` preflight `502` (Render Free cold start)** | **`undefined`** | `ERR_NETWORK` | **No** (opaque by browser Same-Origin Policy) | Browser suppresses HTTP status and headers from JS when `Access-Control-Allow-Origin` is missing. Indistinguishable from DNS failure or server down using Axios alone. |
| **Offline browser** | `undefined` | `ERR_NETWORK` | **Partially** (`navigator.onLine === false`) | Reliable when offline; unreliable as proof of online reachability. |
| **Request timeout (45s)** | `undefined` | `ECONNABORTED` / `ETIMEDOUT` | **Yes** | Check `error.code === "ECONNABORTED"` or `"ETIMEDOUT"`. |

---

## 3. Why Render Returns a CORS-Blocked `502`

When a Render Free web service is spun down (idle) or restarting:
1. The browser sends an `OPTIONS` preflight request to `https://ideagpt-api-prod.onrender.com/api/v1/projects/` (because of the `Authorization: Bearer ...` and `Content-Type: application/json` headers).
2. Render's **edge proxy infrastructure** returns `HTTP 502 Bad Gateway` **before** FastAPI starts — therefore FastAPI's `CORSMiddleware` never runs and no `Access-Control-Allow-Origin` header is attached.
3. The browser enforces CORS, blocks the response from JS, logs a CORS error in DevTools, and passes Axios an opaque `ERR_NETWORK` with `response === undefined`.

> **Critical constraint:** Frontend JavaScript **cannot** fix missing CORS headers on an infrastructure-generated `502` response.

---

## 4. Recommended Remediation (`RECOMMENDED` — Not Yet Implemented)

1. **Bounded retry ONLY for safe/idempotent methods (`GET`, `HEAD`, `OPTIONS`):**
   - Retry on `ERR_NETWORK` (when `navigator.onLine !== false`), `502`, `503`, `504` up to **2–3 attempts** with exponential backoff + jitter (e.g., `1.5s`, `3s`, `6s`), capped within a reasonable wake-up window.
   - Do **not** fire `toast.error(...)` on intermediate retry attempts; show a calm non-destructive status (e.g., *"Backend is waking up, retrying…"*).
   - Only surface a terminal error toast after retries are exhausted (or immediately if `navigator.onLine === false`).
2. **Never auto-retry non-idempotent requests (`POST`, `PATCH`, `PUT`, `DELETE`) without idempotency keys:**
   - Prevents duplicate project/idea/evaluation creation or conflicting mutations if the server accepted a request before a proxy dropped the connection.
3. **Timeout differentiation:**
   - Detect `error.code === "ECONNABORTED"` / `"ETIMEDOUT"` and report a clear timeout message instead of *"Cannot connect to API server"*.
4. **Infrastructure note (separate from frontend code):**
   - Eliminating cold-start `502`s entirely requires either an always-on backend plan (paid — outside the ₹0 budget) or accepting bounded cold-start retries on Render Free.
