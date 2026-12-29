# IdeaGPT — Localhost API Connection Fix Report

**Date:** 2026-12-26  
**Repository:** `Sarvadnya07/IdeaGPT`  
**Branch:** `fix/ghcr-oci-label`  
**HEAD:** `6588523aebfe53eb0ac6dfb51eb4a72db6e8fb62` (`fix(web): reject invalid production API base URLs`)  
**Final Status:** **`FIXED_BUT_DEPLOYMENT_REQUIRED`**

---

## 1. Exact Root Cause

The error message:

> `"Cannot connect to API server at http://localhost:8000. Please ensure the backend is running."`

**originated from the pre-`1bca2b5` code still on `origin/main`:**

- `origin/main:apps/web/lib/api/errors.ts:136` still hardcodes:
  ```ts
  return {
    isNetworkError: true,
    message:
      "Cannot connect to API server at http://localhost:8000. Please ensure the backend is running.",
  };
  ```
- `origin/main:apps/web/lib/api/client.ts:19`, `index.ts:22`, and `hooks/useAITask.ts:73` still fall back to `"http://localhost:8000/api/v1"` when `NEXT_PUBLIC_API_URL` is unset.

In the **current branch (`fix/ghcr-oci-label`, `HEAD` = `6588523`)**, that hardcoded message **does not exist anywhere in `apps/web/`**. It was removed in commit `1bca2b5` and further hardened in `6588523`.

---

## 2. Environment Verification

| Environment | Status | Evidence |
|---|---|---|
| **Local codebase (`fix/ghcr-oci-label` @ `6588523`)** | **FIXED & VERIFIED** | Single resolver `getApiBaseUrl()` in `apps/web/lib/api/base-url.ts`. Rejects missing, loopback (`localhost`, `127.0.0.0/8`, `0.0.0.0`, `::1`, `::`, IPv4-mapped IPv6), credential-bearing, malformed, and non-HTTP(S) URLs in production builds. Allows `http://localhost:8000/api/v1` only when `NODE_ENV !== "production"`. |
| **Render Preview Backend (`ideagpt-api-preview.onrender.com`)** | **LIVE & VERIFIED** | `GET https://ideagpt-api-preview.onrender.com/health/ready` → **HTTP 200** `{"status":"ready","database":"connected","database_backend":"postgresql","redis":"connected"}`. |
| **Vercel Preview (`idea-gpt-g7xfik2og-sarvadnya07s-projects.vercel.app`)** | **OPERATIONAL** | Active Preview tab shows `/projects/zerophish-6c50d8fc/analysis` (real PostgreSQL project). Built with `NEXT_PUBLIC_API_URL=https://ideagpt-api-preview.onrender.com/api/v1` and CSP origin fix (`0c31f92`). |
| **Vercel Production (`origin/main`)** | **REQUIRES DEPLOYMENT & ENV** | `origin/main` does not yet contain `1bca2b5` / `0c31f92` / `6588523`. Still carries the hardcoded `localhost:8000` fallback and error message, and `NEXT_PUBLIC_API_URL` was previously scoped to `Preview` only (not `Production`). **Do not substitute the Preview backend URL for Production.** |

---

## 3. URL Resolution Chain (Verified Complete — No Alternate Resolvers)

All HTTP call sites in `apps/web/` resolve through one single function:

```text
Page / Hook
  → apps/web/lib/api/client.ts   (axios.create({ baseURL: getApiBaseUrl() }))
  → apps/web/lib/api/index.ts    (axios.create({ baseURL: getApiBaseUrl() }))
  → apps/web/hooks/useAITask.ts  (fetch(`${getApiBaseUrl()}/ai/tasks/${taskId}/stream`))
  → apps/web/lib/api/errors.ts   (normalizeApiError → getApiBaseUrl() / getApiConfigErrorMessage())
  → apps/web/lib/api/base-url.ts (reads process.env.NEXT_PUBLIC_API_URL)
```

Remaining `localhost:8000` occurrences in `apps/web/` are **all legitimate dev/test/docs only**:
- `apps/web/lib/api/base-url.ts:11` — `LOCAL_DEV_API_URL` (used **only** when `NODE_ENV !== "production"`).
- `apps/web/next.config.mjs:31-32` — CSP `devOrigins` (used **only** when `isDev`).
- `apps/web/app/docs/page.tsx:134`, `apps/web/app/api-docs/page.tsx:48,53` — documentation text.
- `apps/web/tests/api-base-url.test.ts` — regression test cases.

---

## 4. Files Modified During This Task

- **None in application source code** — the fix and 20 regression tests were already committed cleanly in `1bca2b5` + `6588523` on `fix/ghcr-oci-label`.
- **Report created:** `LOCALHOST_API_CONNECTION_FIX_REPORT.md` (untracked report only).

---

## 5. Verification Results (All Passing)

| Command | Result |
|---|---|
| `vitest run tests/api-base-url.test.ts tests/api-client.test.ts tests/api-errors.test.ts` | **PASS** (`3/3` files, `32/32` tests: `20` base-url, `10` errors, `2` client) |
| `pnpm --filter web typecheck` | **PASS** (`TYPECHECK=0`) |
| `pnpm --filter web lint` | **PASS** (`LINT=0`) |
| `pnpm --filter web test` | **PASS** (`25/25` files, `209/209` tests) |
| `pnpm --filter web build` | **PASS** (`BUILD=0`, `30/30` static pages prerendered) |
| `GET https://ideagpt-api-preview.onrender.com/health/ready` | **PASS** (`200`, `database_backend: "postgresql"`, `redis: "connected"`) |

---

## 6. Remaining Cloud Configuration Requirements

1. **Vercel Production (`idea-gpt-web`):**
   - Configure a dedicated, verified **Production** backend URL in `NEXT_PUBLIC_API_URL` (scope: **`Production`**). Do **not** point Production at `localhost:8000` or reuse the Preview Render URL.
   - Promote/merge `1bca2b5` + `0c31f92` + `6588523` to `main` via PR only when ready for release.
2. **Vercel Preview (`idea-gpt-web`):**
   - Already configured with `NEXT_PUBLIC_API_URL=https://ideagpt-api-preview.onrender.com/api/v1` (`Preview` scope).

---

## 7. Git Preservation Status

- **Branch:** `fix/ghcr-oci-label`
- **HEAD:** `6588523aebfe53eb0ac6dfb51eb4a72db6e8fb62`
- **Stash preserved:** `stash@{0}: On fix/ghcr-oci-label: Checkpoint C recovery Phase 1 snapshot: preserve working tree before repair`
- **All modified and untracked files preserved untouched.**
- **No reset, clean, checkout, restore, stash, stage, commit, push, deploy, or cloud setting changes were performed.**
