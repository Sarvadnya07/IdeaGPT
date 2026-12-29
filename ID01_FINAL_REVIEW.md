# ID-01 FINAL REVIEW — Production Loopback URL Guard

Date: 2026-12-25
Scope: `apps/web/lib/api/base-url.ts`, `apps/web/tests/api-base-url.test.ts` (uncommitted working-tree change)
Method: source read, Git diff review, Node WHATWG URL probes, direct execution of the actual `base-url.ts` module (temp copy outside the repo), existing tests.

## 1. Current implementation (as approved)

- `apps/web/lib/api/base-url.ts`
  - `isLoopbackHostname(hostname)` (lines 14-48):
    - lowercases and strips trailing dot;
    - rejects `localhost` and `*.localhost`;
    - strips IPv6 brackets;
    - parses dotted-quad IPv4 and rejects `127.0.0.0/8` and `0.0.0.0`;
    - rejects `::1`, `::`, `0:0:0:0:0:0:0:1`, `0:0:0:0:0:0:0:0`;
    - handles `::ffff:` mapped form: exact `7f00:1`, else recurses.
  - `resolveConfiguredApiUrl(configured)` (lines 50-70):
    - non-production: returns configured value with trailing slash removed (unchanged behavior);
    - production: parses `new URL(configured)`; rejects non-`http:`/`https:`, missing hostname, loopback host, or parse failure by returning `""`.
  - `getApiBaseUrl()` (lines 72-83): configured value goes through `resolveConfiguredApiUrl`; non-production fallback to `http://localhost:8000/api/v1`; production fallback is `""`.
  - `getApiConfigErrorMessage()` (lines 85-87): "API endpoint is not configured correctly (missing or invalid NEXT_PUBLIC_API_URL). Please contact the administrator."

No source change was made in this review pass. Diff is unchanged from the approved ID-01 implementation (82 diff lines).

## 2. Direct behavior verification (actual module in production mode)

`NODE_ENV=production`, `NEXT_PUBLIC_API_URL` set per case. The actual `base-url.ts` was copied to a temp `.mts` file outside the repository and imported by Node v26.2.0. Temp file was deleted.

| Input host (scheme http, port 8000, path /api/v1) | `getApiBaseUrl()` | Result |
|---|---|---|
| `localhost` | `""` | rejected |
| `api.localhost` | `""` | rejected |
| `127.0.0.1` | `""` | rejected |
| `127.0.0.2` | `""` | rejected |
| `127.255.255.255` | `""` | rejected |
| `0.0.0.0` | `""` | rejected |
| `[::1]` | `""` | rejected |
| `[::]` | `""` | rejected |
| `[::ffff:127.0.0.1]` | `""` | rejected |
| `[::ffff:127.0.0.2]` | `"http://[::ffff:127.0.0.2]:8000/api/v1"` | **NOT REJECTED — defect ID-01B** |
| `127.1` | `""` | rejected (WHATWG normalizes to `127.0.0.1`) |
| `2130706433` | `""` | rejected (WHATWG normalizes to `127.0.0.1`) |
| `0x7f000001` | `""` | rejected (WHATWG normalizes to `127.0.0.1`) |
| `[::1%25lo0]` | `""` | rejected (WHATWG URL parser throws TypeError; caught) |

Other production inputs:

| Input | Result | Assessment |
|---|---|---|
| `https://api.example.com/api/v1` | returned unchanged | valid |
| `https://ideagpt-api-preview.onrender.com/api/v1` | returned unchanged | valid |
| `http://api.example.com/api/v1` | returned unchanged | allowed by current policy (see §5) |
| `https://user:pass@api.example.com/api/v1` | returned unchanged | **credentials accepted — hardening gap ID-01C** |
| `not a url` | `""` | malformed rejected safely |
| `ftp://api.example.com/api/v1` | `""` | unsupported protocol rejected |
| `//api.example.com/api/v1` | `""` | protocol-relative rejected |
| empty / whitespace-only | `""` | missing configuration handled |
| development localhost | `http://localhost:8000/api/v1` | dev behavior preserved |
| development empty | `http://localhost:8000/api/v1` | dev fallback preserved |

The WHATWG URL parser normalizes shorthand/integer/hex IPv4 (`127.1`, `2130706433`, `0x7f000001`) to `127.0.0.1`; the guard rejects those. Zone identifiers (`[::1%25lo0]`) are rejected by the URL parser itself. IPv6-mapped addresses normalize to compressed hex (`[::ffff:7f00:2]` for `127.0.0.2`), which the current check does not recognize.

## 3. Confirmed defect ID-01B (P2)

- **Issue:** IPv4-mapped IPv6 loopback addresses other than `127.0.0.1` are accepted in production, e.g. `http://[::ffff:127.0.0.2]:8000/api/v1` and `http://[::ffff:127.255.255.255]/api/v1`.
- **Cause:** `base-url.ts:40-46` only special-cases the normalized mapped value `7f00:1` and otherwise recurses with the hex string, which the dotted-quad branch cannot parse.
- **Impact:** an explicitly required loopback form (Phase 1 requirement) can still reach a loopback API address if production config uses it. Requires misconfigured env, but the guard is incomplete.
- **Minimal correction (not applied; needs approval):** for `::ffff:` mapped values, parse the last two hex groups as a 32-bit IPv4 address and reject first octet `127` and `0.0.0.0`; keep the dotted fallback. Add tests for `[::ffff:127.0.0.2]`, `[::ffff:127.255.255.255]`, `[::ffff:0.0.0.0]`.
- **Files:** `apps/web/lib/api/base-url.ts`, `apps/web/tests/api-base-url.test.ts`.
- **Regression risk:** low; only affects production validation. Rollback: revert the hunk.

## 4. Confirmed hardening gap ID-01C (P3)

- **Issue:** production accepts URLs with embedded credentials (`https://user:pass@api.example.com/api/v1`).
- **Impact:** a credential placed in `NEXT_PUBLIC_API_URL` is embedded in the browser bundle by design (public build var), and `apps/web/lib/api/errors.ts:144` prints the configured base URL in the browser error toast when a network error occurs. No evidence that this is currently configured, so it is a potential exposure, not a confirmed leak.
- **Minimal correction (not applied; needs approval):** in production, reject `parsed.username || parsed.password` and return `""`. Optionally redact userinfo in the error message for all environments. Add tests.

## 5. Policy decision recorded: HTTP in production

- Current production policy rejects: loopback, malformed URLs, non-`http(s)` schemes, missing hostname.
- Current production policy allows: any non-loopback `http://` or `https://` URL.
- Recommendation: keep current policy for this minimal change. Valid Preview/Production URLs are HTTPS. Enforcing `https:` only in production is a reasonable hardening option but would be a policy change; needs explicit approval and a test update. No code change made.

## 6. Configuration consistency and callers

Grep of callers (`apps/web`) on 2026-12-25:

| Caller | Use | Empty-base behavior |
|---|---|---|
| `lib/api/client.ts:18` | Axios `baseURL` for authenticated `useApiClient` | Request interceptor rejects when `!config.baseURL` and URL is not absolute (`client.ts:23-30`) with `getApiConfigErrorMessage()`; no request is sent to the frontend origin. |
| `lib/api/errors.ts:135-144` | Network error message | If base is `""`, returns config error message. Otherwise prints the resolved base URL (see ID-01C). |
| `hooks/useAITask.ts:73-76` | SSE fetch | Throws `getApiConfigErrorMessage()` when base is `""`; no fetch. |
| `lib/api/index.ts:23` | Unauthenticated Axios instance | No interceptor. If `baseURL` is `""` and a caller uses a relative URL, the browser resolves it against the frontend origin. No application imports of this instance were found; only `tests/api-client.test.ts` imports it to check defaults. Documented warning in file. Risk is low; do not use for protected calls. |
| `lib/api/base-url.ts:63` `isApiUrlConfigured()` | Exported helper | Returns **true when the variable is present**, even if the URL is invalid/rejected. It has no application call sites besides tests. Semantics are "present", not "valid". No callers assume validity. No change required, but keep this in mind if used in UI later. |

## 7. Security of rejected URLs

- Rejected production URLs return `""`; the client shows `API endpoint is not configured correctly (missing or invalid NEXT_PUBLIC_API_URL). Please contact the administrator.`
- A test confirms the rejected loopback URL (`http://localhost:8123/api/v1`) is not included in the error message.
- No server-side logging of the configured URL was found in the base URL path.
- Accepted URLs that contain credentials would be printed by `errors.ts:144`; covered by ID-01C.
- The local build still contains the literal localhost URL because Next.js inlines `NEXT_PUBLIC_API_URL` from `apps/web/.env.local` at build time. The runtime guard rejects it; this is expected and was observed in the built chunk.

## 8. Test status

- `apps/web/tests/api-base-url.test.ts`: 12 tests passed (targeted run).
- Existing tests that touch the base URL/errors: `api-client.test.ts` (2), `api-errors.test.ts` (10) passed in the full run.
- Current tests do **not** cover `[::ffff:127.0.0.2]`, `[::ffff:0.0.0.0]`, or credentials in URL. They must be added with the ID-01B/ID-01C fix.

## 9. Verdict

ID-01 is **partially complete**. The core guard works for localhost, subdomains, IPv4 loopback, `0.0.0.0`, `::1`, `::`, mapped `127.0.0.1`, shorthand/integer/hex IPv4, malformed URLs, unsupported protocols, and preserves valid HTTPS and development behavior. Two items remain before ID-01 is fully closed: **ID-01B (P2, required)** and **ID-01C (P3, recommended)**. No code was changed in this pass; awaiting approval.
