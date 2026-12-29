# IdeaGPT — Controlled Remediation Change Manifest

**Date:** 2026-12-26  
**Mode:** Local only — **NO staging, commits, pushes, merges, PRs, or deployments**.

---

## 1. Git Baseline vs Final State

| Metric | Baseline (Start of Task) | Final State (Before These 4 Reports) | Delta Explanation |
|---|---|---|---|
| Branch | `fix/ghcr-oci-label` | `fix/ghcr-oci-label` | Unchanged |
| HEAD SHA | `7c1c18841d064ebac648e035f3a366398f986468` | `7c1c18841d064ebac648e035f3a366398f986468` | Unchanged |
| Tracking | `origin/fix/ghcr-oci-label` | `origin/fix/ghcr-oci-label` | Unchanged |
| Staged files | `0` | `0` | Clean index |
| Modified tracked files | `80` | `81` | **+1:** `apps/web/lib/api/client.ts` |
| Untracked files | `181` | `183` | **+2:** `apps/web/lib/api/retry.ts`, `apps/web/tests/api-retry.test.ts` |
| `stash@{0}` | `Checkpoint C recovery Phase 1 snapshot: preserve working tree before repair` | Same | Untouched |

---

## 2. Exact Files Modified or Created by This Task

### Code & Tests
1. `apps/web/app/api-docs/page.tsx` *(untracked pre-existing; edited to remove hardcoded `http://localhost:8000/docs` link)*
2. `apps/web/app/docs/page.tsx` *(untracked pre-existing; edited to remove hardcoded `http://localhost:8000/docs` text)*
3. `apps/web/lib/api/errors.ts` *(tracked, already modified; extended with `ApiErrorKind`, `isIdempotentMethod`, `isRetryableNetworkFailure`, timeout/offline/mutation-safe messages)*
4. `apps/web/lib/api/client.ts` *(tracked; newly modified in this task to add `attachResponseInterceptor` with bounded idempotent retry and deduplicated wakeup/error toasts)*
5. `apps/web/lib/api/retry.ts` *(new untracked helper module)*
6. `apps/web/tests/api-retry.test.ts` *(new untracked test suite, 19 tests)*

### Reports Created by This Task
7. `IDEAGPT_BUG05_REMEDIATION_REPORT.md`
8. `IDEAGPT_DEF07_NETWORK_RECOVERY_REPORT.md`
9. `IDEAGPT_CONTROLLED_REMEDIATION_TEST_RESULTS.md`
10. `IDEAGPT_CONTROLLED_REMEDIATION_CHANGE_MANIFEST.md`

---

## 3. Explicitly Untouched
- All other pre-existing modified tracked files (`79` other files) and untracked files (`171+` other files).
- `apps/web/next.config.mjs` (CSP unchanged).
- Clerk configuration and keys (unchanged).
- `apps/web/components/landing/LandingHeader.tsx` and `apps/web/components/brand/IdeaGPTLogo.tsx` (unchanged in this task).
- Vercel, Render, Supabase, Upstash, and Production/Preview user data (zero changes).
