# IdeaGPT — `BUG-05` Minimal Deployment Manifest (Read-Only)

**Date:** 2026-12-26  
**Source Verification:** `git ls-files`, `git cat-file -e origin/main:<path>`, `apps/web/.next/prerender-manifest.json`, and import inspection of all route files.

---

## 1. Ten Affected Route Reconciliation

| Route | Local File | Git Status | In `origin/main` (`b27a68d`)? | In Local `.next/prerender-manifest.json`? | Internal Imports (beyond `next/link`, `lucide-react`) | Classification |
|---|---|---|---|---|---|---|
| `/about` | `apps/web/app/about/page.tsx` | UNTRACKED | `False` | `True` | None | **VERIFIED** (ready for scoped release) |
| `/docs` | `apps/web/app/docs/page.tsx` | UNTRACKED | `False` | `True` | None | **VERIFIED** (ready for scoped release) |
| `/pricing` | `apps/web/app/pricing/page.tsx` | UNTRACKED | `False` | `True` | `LandingHeader`, `IdeaGPTLogo`, `@/lib/pricing-config` | **VERIFIED** (requires `pricing-config.ts`) |
| `/privacy` | `apps/web/app/privacy/page.tsx` | UNTRACKED | `False` | `True` | None | **VERIFIED** (ready for scoped release) |
| `/security` | `apps/web/app/security/page.tsx` | UNTRACKED | `False` | `True` | None | **VERIFIED** (ready for scoped release) |
| `/terms` | `apps/web/app/terms/page.tsx` | UNTRACKED | `False` | `True` | None | **VERIFIED** (ready for scoped release) |
| `/faq` | `apps/web/app/faq/page.tsx` | UNTRACKED | `False` | `True` | `LandingHeader`, `IdeaGPTLogo` | **VERIFIED** (ready for scoped release) |
| `/changelog` | `apps/web/app/changelog/page.tsx` | UNTRACKED | `False` | `True` | `LandingHeader`, `IdeaGPTLogo` | **VERIFIED** (ready for scoped release) |
| `/api-docs` | `apps/web/app/api-docs/page.tsx` | UNTRACKED | `False` | `True` | `LandingHeader`, `IdeaGPTLogo` | **VERIFIED** (ready for scoped release) |
| `/guides` | **NOT FOUND locally** | N/A | `False` | `False` | Linked at `origin/main:apps/web/app/page.tsx:557` | **BLOCKED (missing route)** |

---

## 2. Internal Dependencies Status

| File | Exists Locally? | Tracked? | In `origin/main`? | Modified vs `origin/main`? | Include in Minimal `BUG-05` Manifest? |
|---|---|---|---|---|---|
| `apps/web/lib/pricing-config.ts` | `True` | `False` (UNTRACKED) | `False` | N/A | **YES — REQUIRED** by `apps/web/app/pricing/page.tsx` |
| `apps/web/components/landing/LandingHeader.tsx` | `True` | `True` | `True` | `True` (`51` lines changed: `+30/-21`) | **DO NOT ASSUME** — inspect before including; verify whether `origin/main` version satisfies the 4 importing pages |
| `apps/web/components/brand/IdeaGPTLogo.tsx` | `True` | `True` | `True` | `True` (`8` lines changed: `+4/-4`) | **DO NOT ASSUME** — inspect before including; verify whether `origin/main` version satisfies the 4 importing pages |

---

## 3. Exact Minimal File Manifest (`BUG-05` — 9 Existing Routes + 1 Required Config)

```text
apps/web/app/about/page.tsx
apps/web/app/docs/page.tsx
apps/web/app/pricing/page.tsx
apps/web/app/privacy/page.tsx
apps/web/app/security/page.tsx
apps/web/app/terms/page.tsx
apps/web/app/faq/page.tsx
apps/web/app/changelog/page.tsx
apps/web/app/api-docs/page.tsx
apps/web/lib/pricing-config.ts
```

*(Total: **10 untracked files** for the 9 existing routes. Optional unit test: `apps/web/tests/pricing.test.tsx`.)*

---

## 4. What Must NOT Be Included

- Do **not** stage all `80` modified tracked files or all `177` untracked files.
- Do **not** bundle `LandingHeader.tsx` or `IdeaGPTLogo.tsx` modifications without checking whether their diffs are strictly needed for `BUG-05` (both already exist in `origin/main`).
- Do **not** silently ignore `/guides`: either create a dedicated `apps/web/app/guides/page.tsx` route or remove/retarget the footer link at `origin/main:apps/web/app/page.tsx:557` in a separate explicitly approved change.
- Do **not** bundle Phase 2 defect fixes (`DEF-01`–`DEF-09`), `BUG-06` SVG sanitization, or `target_users` validation unless explicitly approved together.
