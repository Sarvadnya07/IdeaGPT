# ID-01B / ID-01C REMEDIATION REPORT — IdeaGPT

Date: 2026-12-25
Scope: narrow approved code correction (ID-01B IPv4-mapped IPv6 loopback; ID-01C credentials in production API URL).
Authorized files: `apps/web/lib/api/base-url.ts`, `apps/web/tests/api-base-url.test.ts`.
No other source, test, config, env, deployment, or database file was modified.

## 1. Root cause

### ID-01B — IPv4-mapped IPv6 loopback bypass
- `apps/web/lib/api/base-url.ts` (before this fix) stripped the IPv6 brackets and then handled `::ffff:` mapped addresses by checking only the exact normalized string `7f00:1`, followed by recursion with the mapped suffix.
- WHATWG `URL` normalizes all IPv4-mapped addresses to two hex groups, for example:
  - `::ffff:127.0.0.2` → `[::ffff:7f00:2]`
  - `::ffff:127.255.255.255` → `[::ffff:7fff:ffff]`
  - `::ffff:0.0.0.0` → `[::ffff:0:0]`
- The recursion could not parse the hex groups as a dotted IPv4 address, so only `::ffff:127.0.0.1` was rejected. `::ffff:127.0.0.2` and the rest of `127.0.0.0/104` mapped space were accepted in production.

### ID-01C — credentials accepted in production URL
- `new URL(...)` accepts `https://user:pass@host/...` and exposes `username` / `password`.
- The old guard checked only protocol, hostname, and loopback; it never checked `parsed.username || parsed.password`.
- A credential in `NEXT_PUBLIC_API_URL` would be embedded in the public browser bundle by design, and `apps/web/lib/api/errors.ts:144` prints the configured base URL in network-error messages.

## 2. Implementation changes

### `apps/web/lib/api/base-url.ts`
Added two small helpers and updated the resolver:

```ts
function parseMappedIpv4(suffix: string): number[] | null {
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(suffix)) {
    const octets = suffix.split(".").map(Number);
    return octets.every((octet) => octet <= 255) ? octets : null;
  }

  const groups = suffix.split(":");
  if (
    groups.length === 2 &&
    groups.every((group) => /^[0-9a-f]{1,4}$/i.test(group))
  ) {
    const high = parseInt(groups[0], 16);
    const low = parseInt(groups[1], 16);
    return [(high >> 8) & 0xff, high & 0xff, (low >> 8) & 0xff, low & 0xff];
  }

  return null;
}

function isLoopbackIpv4(octets: number[]): boolean {
  return octets[0] === 127 || octets.every((octet) => octet === 0);
}
```

- Dotted IPv4 branch now uses `isLoopbackIpv4(octets.map(Number))` (same 127/8 + 0.0.0.0 rule).
- Mapped IPv6 branch now parses the suffix (both dotted and normalized two-group hex form) into four octets and rejects when the embedded IPv4 is in 127.0.0.0/8 or is 0.0.0.0. Unrelated mapped public IPv4 addresses are allowed.
- Production resolver now rejects credentials:

```ts
if (parsed.username || parsed.password) {
  return "";
}
```

- Rejected URLs return `""` (invalid/empty result). `getApiConfigErrorMessage()` is unchanged, generic, and does not include the URL. No diagnostic, toast, or log can echo the rejected credentials.
- No new dependency was added. `isApiUrlConfigured()` semantics were not changed.
- Development behavior (configured localhost, trailing slash trimming, empty-variable fallback) is unchanged.
- No frontend-origin fallback was introduced: empty base URL still causes the client interceptor and SSE hook to reject with the configuration error.

## 3. Tests added (`apps/web/tests/api-base-url.test.ts`)

New focused tests (8 new tests, 20 total in this file):
1. Dotted-decimal IPv4-mapped loopback: `[::ffff:127.0.0.1]`, `[::ffff:127.0.0.2]`, `[::ffff:127.255.255.255]` → rejected.
2. Hexadecimal IPv4-mapped loopback: `[::ffff:7f00:1]`, `[::ffff:7f00:2]`, `[::ffff:7fff:ffff]` → rejected.
3. Upper boundary of 127/8 included in tests 1 and 2 (`127.255.255.255` / `7fff:ffff`).
4. Mapped `0.0.0.0`: `[::ffff:0.0.0.0]`, `[::ffff:0:0]` → rejected.
5. Valid mapped public IPv4: `https://[::ffff:8.8.8.8]/api/v1`, `https://[::ffff:808:808]/api/v1` → preserved.
6. Production URL with username only (`https://user@example.com/api/v1`) → rejected.
7. Production URL with password only (`https://:pass@example.com/api/v1`) → rejected.
8. Production URL with both username and password → rejected.
9. Existing test: valid HTTPS production URL without credentials preserved.
10. Existing tests: development localhost, development fallback, preview URL, IPv4/IPv6 loopback, malformed URLs, empty production config, network-error message in development.
11. Credential diagnostic test: rejected `https://leakuser:leakpass@example.com/api/v1` yields the generic configuration error; message does not contain `leakuser`, `leakpass`, or `example.com`.

## 4. Test and gate results (current run)

| Command | Exit | Result |
|---|---:|---|
| `pnpm --filter web exec vitest run tests/api-base-url.test.ts` | 0 | 1 file, **20 tests passed** |
| `pnpm --filter web run typecheck` | 0 | pass |
| `pnpm --filter web run lint` | 0 | pass |
| `pnpm --filter web run test` | 0 | 25 files, **209 tests passed** |
| `pnpm --filter web run build` | 0 | Next.js 16.5.3 (Turbopack), build success, 30 routes |

Previous full-suite baseline was 201 tests; +8 new tests → 209. No existing test failed. Build warning from Vite config loader and expected test error-path stderr logs are unchanged and non-failing.

## 5. Git baseline comparison

Baseline before edits (recorded at the start of this task):

| Item | Before | After code edit (before report) | After report |
|---|---|---|---|
| Branch | `fix/ghcr-oci-label` | same | same |
| HEAD | `0c31f926171126124913701a5692d30afb2136e0` | same | same |
| Modified tracked | 75 | 75 | 75 |
| Untracked | 90 | 90 | 91 (this report) |
| Staged | 0 | 0 | 0 |
| Deleted | 0 | 0 | 0 |
| Status lines | 165 | 165 | 166 (this report) |
| Diff stat | 75 files, +4143 / -2711 | 75 files, +4166 / -2711 | unchanged |
| Stash | `stash@{0}` intact | intact | intact |

- Only the two authorized files changed: `apps/web/lib/api/base-url.ts` (M) and `apps/web/tests/api-base-url.test.ts` (??).
- The other 74 pre-existing modified tracked files were not changed.
- No staging, commit, push, checkout, reset, clean, restore, stash, or deploy was performed.
- No `.env` file, Vercel/Render/Supabase/Upstash/Clerk setting, or database was changed.

## 6. Remaining edge cases / notes

1. **ID-01D (policy, deferred):** production still allows `http://` for non-loopback hosts. Valid Preview/Production URLs are HTTPS. Enforcing HTTPS-only is a policy decision requiring separate approval.
2. **IPv4-compatible IPv6 (not IPv4-mapped):** forms like `[::127.0.0.1]` normalize to `[::7f00:1]` and are not rejected because the code handles only `::ffff:` mapped addresses. This was outside the approved scope. HTTP clients generally do not route deprecated IPv4-compatible IPv6 to IPv4 loopback, but a future hardening decision can cover it.
3. **Dotted vs hex:** WHATWG URL parsing normalizes all dotted-decimal mapped input to hex groups. The helper handles both forms for robustness, including if a different URL implementation keeps dotted form.
4. **0.0.0.0/8 other than 0.0.0.0:** only exact `0.0.0.0` (and mapped equivalent) is rejected, matching the approved requirement. Addresses like `0.0.0.1` are not rejected.
5. **Dev credentials:** credential rejection applies only in production, preserving existing development behavior.
6. `isApiUrlConfigured()` remains presence-only (`true` for a rejected URL), unchanged per instruction.
7. Literal `NEXT_PUBLIC_API_URL` from `.env.local` is still inlined by Next.js in a local production build; the runtime guard rejects it (verified by tests and earlier bundle inspection).

## 7. Cloud and deployment confirmation

- No Vercel, Render, Supabase, Upstash, or Clerk action was taken.
- No deployment, redeploy, environment change, or rollback was executed.
- No ID-06, ID-07, or other remediation was started.
- No commit or push was made.
- Changes remain uncommitted in the working tree, awaiting separate approval and separate Preview validation.
