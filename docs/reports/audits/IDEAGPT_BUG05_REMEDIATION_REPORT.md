# IdeaGPT — `BUG-05` Remediation Report

**Date:** 2026-12-26  
**Mode:** Local implementation & verification only (`DEPLOYED: NO`)  
**Canonical Production Reference:** `https://idea-gpt-web.vercel.app/`

---

## 1. Root Cause (`VERIFIED`)
All nine public informational routes (`/about`, `/docs`, `/pricing`, `/privacy`, `/security`, `/terms`, `/faq`, `/changelog`, `/api-docs`) existed locally as **untracked** files absent from `origin/main` (`b27a68d`), so canonical Production returned HTTP `404`. The tenth route (`/guides`) does not exist locally or in `origin/main`; it is a dangling footer link at `origin/main:apps/web/app/page.tsx:557`.

---

## 2. Nine Route Implementation Status

| Route | File | Status | Build / Prerender Manifest | Localhost URLs Removed? |
|---|---|---|---|---|
| `/about` | `apps/web/app/about/page.tsx` | **VERIFIED / FIXED LOCALLY** | Static (`○`), in manifest: `True` | None present |
| `/docs` | `apps/web/app/docs/page.tsx` | **FIXED LOCALLY** | Static (`○`), in manifest: `True` | Yes — replaced `http://localhost:8000/docs` with `/docs` on configured backend host |
| `/pricing` | `apps/web/app/pricing/page.tsx` | **VERIFIED / FIXED LOCALLY** | Static (`○`), in manifest: `True` | None present |
| `/privacy` | `apps/web/app/privacy/page.tsx` | **VERIFIED / FIXED LOCALLY** | Static (`○`), in manifest: `True` | None present |
| `/security` | `apps/web/app/security/page.tsx` | **VERIFIED / FIXED LOCALLY** | Static (`○`), in manifest: `True` | None present |
| `/terms` | `apps/web/app/terms/page.tsx` | **VERIFIED / FIXED LOCALLY** | Static (`○`), in manifest: `True` | None present |
| `/faq` | `apps/web/app/faq/page.tsx` | **VERIFIED / FIXED LOCALLY** | Static (`○`), in manifest: `True` | None present |
| `/changelog` | `apps/web/app/changelog/page.tsx` | **VERIFIED / FIXED LOCALLY** | Static (`○`), in manifest: `True` | None present |
| `/api-docs` | `apps/web/app/api-docs/page.tsx` | **FIXED LOCALLY** | Static (`○`), in manifest: `True` | Yes — replaced `href="http://localhost:8000/docs"` with neutral `/docs` prose |

---

## 3. `/guides` Dangling Link Correction
- **Status:** **`VERIFIED` in local `apps/web/app/page.tsx`** (`DEPLOYED: NO`).
- Local `apps/web/app/page.tsx` (already modified prior to this task) **does not contain `/guides`**; its Resources footer column points to `/docs`, `/api-docs`, and `https://github.com/Sarvadnya07/IdeaGPT/blob/main/README.md` (`Setup & Self-Hosting`).
- **`origin/main:apps/web/app/page.tsx:557`** still contains `<Link href="/guides">`, so `/guides` will remain a dangling link in Production until that footer update is released.
- No fabricated `/guides` page was created.

---

## 4. Exact Minimal File Manifest & Dependency Audit

**Required untracked files (10):**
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

**Shared tracked components imported by 4 pages (`/pricing`, `/faq`, `/changelog`, `/api-docs`):**
- `apps/web/components/landing/LandingHeader.tsx` (present in `origin/main`; modified locally — not bundled blindly)
- `apps/web/components/brand/IdeaGPTLogo.tsx` (present in `origin/main`; modified locally — not bundled blindly)

**Dangling footer link fix (tracked file modified locally):**
- `apps/web/app/page.tsx` (already replaced `/guides` in local working tree)

---

## 5. Remaining Blockers
- **Not deployed (`DEPLOYED: NO`):** Production continues returning `404` for all 10 routes until a scoped commit/PR/deploy is explicitly approved.
- **Public auth check:** All 9 routes compiled as static (`○`) routes in Next.js without requiring server-side auth.
