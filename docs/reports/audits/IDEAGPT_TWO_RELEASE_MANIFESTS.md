# IdeaGPT — Two Independent Release Manifests (`Release A` & `Release B`)

**Date:** 2026-12-26  
**Status:** **`READY FOR REVIEW`** (`DEPLOYED — NO`)  
**Base Commit (`origin/main`):** `b27a68d5c9d4b7988e2872d90150103e1cb011af`  
**Final Complete Test Run:** **`29/29` test files, `248/248` tests passed** (`FULL_VITEST_EXIT: 0`, 12.27s)  
**Isolated Footer Patch Check:** `git apply --check` against `origin/main:apps/web/app/page.tsx` → **`PATCH_CHECK_EXIT: 0`**

---

## Release A — `BUG-05` Public Routes + Isolated `/guides` Footer Fix

**Scope:** 10 untracked files + 1 isolated 3-line→8-line footer patch on `origin/main:apps/web/app/page.tsx`

### Files
1. `apps/web/app/about/page.tsx` *(untracked; metadata + semantic `<h1>`)*
2. `apps/web/app/docs/page.tsx` *(untracked; metadata + semantic `<h1>`, no localhost URL)*
3. `apps/web/app/pricing/page.tsx` *(untracked; metadata + semantic `<h1>`)*
4. `apps/web/app/privacy/page.tsx` *(untracked; metadata + semantic `<h1>`)*
5. `apps/web/app/security/page.tsx` *(untracked; metadata + semantic `<h1>`)*
6. `apps/web/app/terms/page.tsx` *(untracked; metadata + semantic `<h1>`)*
7. `apps/web/app/faq/page.tsx` *(untracked; metadata + semantic `<h1>`)*
8. `apps/web/app/changelog/page.tsx` *(untracked; metadata + semantic `<h1>`)*
9. `apps/web/app/api-docs/page.tsx` *(untracked; metadata + semantic `<h1>`, no localhost URL)*
10. `apps/web/lib/pricing-config.ts` *(untracked; required by `pricing/page.tsx`)*
11. **Isolated patch (NOT whole `page.tsx`):** [IDEAGPT_RELEASE_A_FOOTER_GUIDES.patch](file:///c:/Users/ASUS/Desktop/01_STUDY_AND_DEVELOPMENT/STUDY/DEVELOPMENT/PROJECTS/IdeaGPT/IDEAGPT_RELEASE_A_FOOTER_GUIDES.patch) — replaces only `<Link href="/guides">Guides</Link>` at `origin/main:apps/web/app/page.tsx:557-559` with the `Setup & Self-Hosting` README link.

### Explicitly Excluded from Release A
- The remaining `150+` lines of local modifications in `apps/web/app/page.tsx`
- `apps/web/components/landing/LandingHeader.tsx` & `apps/web/components/brand/IdeaGPTLogo.tsx` (tracked versions already exist in `origin/main`)
- Clerk/CSP, Mermaid (`BUG-06`), `DEF-07`, other Phase 2 fixes, and all markdown reports

---

## Release B — `DEF-07` Network Recovery & Cancellation-Aware Retry

**Scope:** 5 files (completely independent of Release A)

### Files
1. `apps/web/lib/api/client.ts` *(tracked & modified)*
2. `apps/web/lib/api/errors.ts` *(tracked & modified)*
3. `apps/web/lib/api/retry.ts` *(new untracked)*
4. `apps/web/tests/api-retry.test.ts` *(new untracked — 25 tests)*
5. `apps/web/tests/api-errors.test.ts` *(tracked & modified — updated `500` vs `503` assertions)*

### Explicitly Excluded from Release B
- All `BUG-05` routes & `pricing-config.ts`
- Clerk/CSP, Mermaid (`BUG-06`), other Phase 2 fixes, and all markdown reports
