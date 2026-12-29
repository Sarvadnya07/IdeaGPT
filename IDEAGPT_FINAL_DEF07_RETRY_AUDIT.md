# IdeaGPT — Final `DEF-07` Retry Audit

**Date:** 2026-12-26  
**Decision:** **`READY FOR REVIEW`**  
**Deployment Status:** **`DEPLOYED — NO`**  
**Canonical Production Target:** `https://idea-gpt-web.vercel.app/`

---

## 1. Hardening Applied in This Audit (`FIXED LOCALLY` / `TESTED LOCALLY`)

| Area | Weakness Found | Fix Applied |
|---|---|---|
| **Explicit cancellation** | `isRetryableNetworkFailure` did not explicitly reject `ERR_CANCELED` / `AbortSignal.aborted`. | Added `isCanceledError(error)` checking `__CANCEL__`, `ERR_CANCELED`, `CanceledError`, `AbortError`, and `config.signal.aborted`. Never retried, no misleading error toast. |
| **Abort during backoff** | Plain `setTimeout` sleep could keep waiting and fire a retry after caller aborted. | Replaced with `sleepWithSignal(ms, signal)` which clears timer, removes listener, dismisses wakeup toast, and rejects immediately on abort. |
| **Remaining elapsed budget** | `shouldRetryRequest` checked elapsed time before backoff, not clamping delay itself. | Added `maxRemainingMs` clamping to `computeRetryDelayMs` so total elapsed time (including backoff + jitter) never exceeds `MAX_RETRY_ELAPSED_MS` (12s). |
| **Invalid/negative delays** | Negative `baseDelayMs` / `maxJitterMs` / `random` were not clamped. | Clamped base, jitter, random `[0, 1]`, and returned delay `>= 0`. |

---

## 2. Verified Invariants (`VERIFIED` via 25 unit tests in `tests/api-retry.test.ts`)

1. **Idempotent-only retry:** `GET`, `HEAD`, `OPTIONS` only. Missing/unknown methods (`undefined`, `TRACE`) are **not** retried.
2. **Non-idempotent protection:** `POST`, `PATCH`, `PUT`, `DELETE` are **never** auto-retried; error copy warns the user to verify outcome before retrying.
3. **Failure classification:** `502`/`503`/`504` (`gateway_cold_start`), opaque `ERR_NETWORK` (`network`), `ECONNABORTED`/`ETIMEDOUT` (`timeout`), `ERR_CANCELED`/`AbortSignal` (`canceled`), `navigator.onLine === false` (`offline`), `401` (`auth`), `403` (`forbidden`), `422` (`validation`), `404` (`not_found`), `429` (`rate_limit`), `>=500` (`server`).
4. **Interceptor lifecycle:** Registered once per Axios instance in `useMemo`; per-request `_retryCount` / `_retryStartedAt` never leak across concurrent requests; `Authorization` header survives retries.
5. **Toast deduplication:** Stable `ideagpt-backend-wakeup` loading toast dismissed on recovery, cancellation, or exhaustion; single terminal error toast keyed by `ideagpt-api-error-<kind>`.

---

## 3. Infrastructure Limitation (Unchanged)
- Frontend JS **cannot** inspect or repair missing `Access-Control-Allow-Origin` headers on Render Free proxy-generated `502` responses during cold starts.
- Bounded retries recover safe read requests once the backend starts listening.
- `DEF-07` can be reviewed and released **independently** of `BUG-05`.
