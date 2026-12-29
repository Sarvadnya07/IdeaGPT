# IdeaGPT — Phase 1 Defect Triage Report

**Date:** 2026-12-26  
**Git State:** `fix/ghcr-oci-label` @ `7c1c18841d064ebac648e035f3a366398f986468` (`origin/main` @ `b27a68d5c9d4b7988e2872d90150103e1cb011af`, `stash@{0}` intact).

## P0 / P1 / P2 Defect Triage

| ID | Priority | Verified Against Source? | Actual Root Cause & Impact | Status |
|---|---|---|---|---|
| `BUG-01` | P1 | Yes | SQLAlchemy 2.0 implicit autobegin vs Alembic `autocommit_block()` | **Already fixed & deployed** (`aa2ecad` → `3096164` → `b27a68d`) |
| `BUG-02` | P1 | Yes | CodeQL incomplete URL substring check in `apps/api/app/core/database.py` | **Already fixed & deployed** (`f380fc5` → `3096164` → `b27a68d`) |
| `BUG-03` | P2 | Yes | 5 × `py/stack-trace-exposure` + hardcoded `'public'` in `apps/api/app/main.py` | **Already fixed & deployed** (`7c1c188` → `b27a68d`) |
| `BUG-04` | P2 | Yes | Production & Preview share Clerk dev instance (`healthy-sunbeam-68.accounts.dev`) | **Deferred to Gate B** (explicitly excluded from Phase 1) |
| **`BUG-05`** | **P2** | **Yes (`HTTP 404` live on Prod)** | All 9 public pages exist locally as complete Server Components with `export const metadata`, compile cleanly in `next build` (`30/30`), and are **untracked (`??`) in the local working tree** — never committed to `main`. | **Triaged — ready for separately approved commit/PR release** |
| **`BUG-06`** | **P3** | **Yes (confirmed in source)** | Untracked `mermaid-diagrams.tsx` (0 external callers) lacked `securityLevel: "strict"`, lacked SVG sanitization before `dangerouslySetInnerHTML`, imported missing `mermaid/dist/mermaid.css` (`False` in `mermaid@12`), and lacked `isMounted`/`try-catch`. | **`FIXED LOCALLY` + defense-in-depth added to `MermaidViewer.tsx`** |

## BUG-05 — Complete 9-Page Audit (`apps/web/app/<route>/page.tsx`)

| Route | Lines | Server Component | `metadata` | `next build` | Imports | Safe to Release? |
|---|---:|---|---|---|---|---|
| `/about` | `73` | Yes | Yes | Static `○` | `next/link` | Yes (pending commit approval) |
| `/api-docs` | `321` | Yes | Yes | Static `○` | `IdeaGPTLogo`, `LandingHeader`, `next/link` | Yes (pending commit approval; depends on tracked `LandingHeader`/`IdeaGPTLogo`) |
| `/changelog` | `218` | Yes | Yes | Static `○` | `IdeaGPTLogo`, `LandingHeader`, `next/link` | Yes (same as above) |
| `/docs` | `148` | Yes | Yes | Static `○` | `lucide-react`, `next/link` | Yes |
| `/faq` | `261` | Yes | Yes | Static `○` | `IdeaGPTLogo`, `LandingHeader`, `next/link` | Yes (same as above) |
| `/pricing` | `389` | Yes | Yes | Static `○` | `IdeaGPTLogo`, `LandingHeader`, `@/lib/pricing-config`, `lucide-react`, `next/link` | Yes (requires untracked `apps/web/lib/pricing-config.ts`; states billing not live) |
| `/privacy` | `90` | Yes | Yes | Static `○` | `next/link` | Yes |
| `/security` | `95` | Yes | Yes | Static `○` | `lucide-react`, `next/link` | Yes |
| `/terms` | `76` | Yes | Yes | Static `○` | `next/link` | Yes |

### Exact File List Required to Release `BUG-05`
1. `apps/web/app/about/page.tsx`
2. `apps/web/app/api-docs/page.tsx`
3. `apps/web/app/changelog/page.tsx`
4. `apps/web/app/docs/page.tsx`
5. `apps/web/app/faq/page.tsx`
6. `apps/web/app/pricing/page.tsx`
7. `apps/web/app/privacy/page.tsx`
8. `apps/web/app/security/page.tsx`
9. `apps/web/app/terms/page.tsx`
10. `apps/web/lib/pricing-config.ts`
*(Review diffs on modified tracked `apps/web/components/landing/LandingHeader.tsx` & `apps/web/components/brand/IdeaGPTLogo.tsx` before releasing.)*
