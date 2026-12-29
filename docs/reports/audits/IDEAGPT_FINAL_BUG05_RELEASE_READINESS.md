# IdeaGPT — Final `BUG-05` Release Readiness

**Date:** 2026-12-26  
**Decision:** **`READY FOR REVIEW`** *(with explicit note on `/guides` in `origin/main:apps/web/app/page.tsx:557`)*  
**Deployment Status:** **`DEPLOYED — NO`**  
**Canonical Production Target:** `https://idea-gpt-web.vercel.app/`

---

## 1. Nine Public Routes Audit (`VERIFIED` / `FIXED LOCALLY` / `TESTED LOCALLY`)

| Route | File | Metadata | Semantic `<h1>` | Localhost / Preview URLs | In `.next/prerender-manifest.json`? | Status |
|---|---|---:|---:|---:|---:|---|
| `/about` | `apps/web/app/about/page.tsx` | `True` | `True` *(promoted `h3` → `h1`)* | `0` | `True` | **FIXED LOCALLY** |
| `/docs` | `apps/web/app/docs/page.tsx` | `True` | `True` *(added `h1`)* | `0` *(localhost removed)* | `True` | **FIXED LOCALLY** |
| `/pricing` | `apps/web/app/pricing/page.tsx` | `True` | `True` | `0` | `True` | **VERIFIED** |
| `/privacy` | `apps/web/app/privacy/page.tsx` | `True` | `True` *(promoted `h3` → `h1`)* | `0` | `True` | **FIXED LOCALLY** |
| `/security` | `apps/web/app/security/page.tsx` | `True` | `True` *(promoted `h3` → `h1`)* | `0` | `True` | **FIXED LOCALLY** |
| `/terms` | `apps/web/app/terms/page.tsx` | `True` | `True` *(promoted `h3` → `h1`)* | `0` | `True` | **FIXED LOCALLY** |
| `/faq` | `apps/web/app/faq/page.tsx` | `True` | `True` | `0` | `True` | **VERIFIED** |
| `/changelog` | `apps/web/app/changelog/page.tsx` | `True` | `True` | `0` | `True` | **VERIFIED** |
| `/api-docs` | `apps/web/app/api-docs/page.tsx` | `True` | `True` | `0` *(localhost removed)* | `True` | **FIXED LOCALLY** |

---

## 2. `/guides` Dangling Link (`VERIFIED`)
- **Local `apps/web` search:** `0` references to `/guides` remain anywhere in `apps/web`.
- **Production `origin/main`:** `origin/main:apps/web/app/page.tsx:557` still links to `/guides`.
- **Isolation note:** `apps/web/app/page.tsx` has `153` changed lines vs `origin/main` (pre-existing landing-page modifications). Removing `/guides` for release requires isolating that single footer link change rather than bundling unrelated `page.tsx` edits.

---

## 3. Blockers & Production Caveat
- **Not deployed (`DEPLOYED — NO`):** Canonical Production (`https://idea-gpt-web.vercel.app/`) will continue returning `404` on these routes until a separately approved release is deployed and re-verified in the browser.
- **Independent release:** `BUG-05` can be reviewed and released **independently** of `DEF-07`.
