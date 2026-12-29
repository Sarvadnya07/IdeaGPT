# IdeaGPT — Phase 1 Final Release Readiness Audit (BUG-05 & BUG-06)

**Date:** 2026-12-26  
**Mode:** Strictly **READ-ONLY** inspection. Zero source-code edits, zero Git mutations, zero deployments, zero DB/Redis/Clerk/env changes.

---

## 1. Executive Summary

Independent read-only inspection revealed **concrete release blockers** that were missed by the earlier Phase 1 triage:
- **`BUG-05` (9 Public Info Pages):** **`NOT READY — REQUIRED WORK REMAINS`**  
  All 9 pages currently return **`HTTP 404`** on live Production (`2026-12-25T23:48:44Z`). While all 9 compile cleanly locally, `apps/web/app/api-docs/page.tsx:48,53` has a **hardcoded clickable link to `http://localhost:8000/docs`**, `apps/web/app/docs/page.tsx:134` cites `http://localhost:8000/docs`, and 5 pages (`/about`, `/docs`, `/privacy`, `/security`, `/terms`) omit a semantic `<h1>`.
- **`BUG-06` (Mermaid SVG Sanitization):** **`NOT READY — REQUIRED WORK REMAINS`**  
  `apps/web/components/execution/MermaidViewer.tsx` mixes the 2-line `sanitizeSvg` security patch with **unrelated Tailwind theme refactors (`+38 / -26`)** requiring manual hunk separation before release. Additionally, `apps/web/lib/sanitize-svg.ts` uses safe `DOMParser` parsing/serialization, **but does not yet strip `<style>`, SMIL `<animate>`/`<set>`, CSS `style` `url(...)`, or external `<image>`/`<use>` URLs**.

---

## 2. Git Baseline & Preservation Verification

| Item | Status | Observed Value |
|---|---|---|
| Repository root | `VERIFIED` | `C:/Users/ASUS/Desktop/01_STUDY_AND_DEVELOPMENT/STUDY/DEVELOPMENT/PROJECTS/IdeaGPT` |
| Current branch | `VERIFIED` | `fix/ghcr-oci-label` |
| Local `HEAD` | `VERIFIED` | `7c1c18841d064ebac648e035f3a366398f986468` |
| Upstream `origin/main` | `VERIFIED` | `b27a68d5c9d4b7988e2872d90150103e1cb011af` |
| Stash | `VERIFIED` | `stash@{0}: On fix/ghcr-oci-label: Checkpoint C recovery Phase 1 snapshot: preserve working tree before repair` |
| Tracked modified files | `VERIFIED` | `75` (matches prior baseline) |
| Staged files | `VERIFIED` | `0` |
| Untracked files | `VERIFIED` | `167` (increased from `144` due to Phase 0 `18` + Phase 1 `3` reports + `sanitize-svg.ts` + `sanitize-svg.test.ts`) |
| Mutations performed in this audit | `VERIFIED` | **NONE** (report creation only) |

---

## 3. Phase 1 Report Reconciliation

- **Correction to `IDEAGPT_PHASE_1_DEFECT_TRIAGE_REPORT.md`:** Marked all 9 `BUG-05` pages as "Safe to release" without flagging the **hardcoded `http://localhost:8000/docs` link** in `api-docs/page.tsx:48` and `docs/page.tsx:134`, nor the missing `<h1>` tags in 5 pages.
- **Correction to `IDEAGPT_PHASE_1_REMEDIATION_REPORT.md`:** Did not note that `MermaidViewer.tsx` contains unrelated pre-existing theme-token edits (`+38 / -26`) in the working tree that must be hunk-separated before committing `BUG-06`.
- **Correction to `IDEAGPT_PHASE_1_TEST_RESULTS.md`:** Build/test passes (`26/26` files, `214/214` tests, `next build` `30/30`) are valid **locally**, **NOT deployed** (`NOT DEPLOYED`).

---

## 4. BUG-05 Source, Dependency & Live Production Audit

### Live Production HTTP Check (`2026-12-25T23:48:44Z`)
All 9 routes returned **`HTTP 404`**: `/about`, `/api-docs`, `/changelog`, `/docs`, `/faq`, `/pricing`, `/privacy`, `/security`, `/terms`.

### Source Inspection Findings
| Route | Size | `TODO`/Placeholder | `localhost:8000` | API Calls | Semantic `<h1>` | Imports |
|---|---:|---|---|---|---|---|
| `/about` | `3,108 B` | No | No | No | **No** (no `layout.tsx`) | `next/link` |
| `/api-docs` | `15,423 B` | No | **Yes (`L48, L53`)** | **Yes** (doc ref) | Yes | `IdeaGPTLogo`, `LandingHeader`, `next/link` |
| `/changelog` | `8,897 B` | No | No | No | Yes | `IdeaGPTLogo`, `LandingHeader`, `next/link` |
| `/docs` | `5,964 B` | No | **Yes (`L134`)** | No | **No** (no `layout.tsx`) | `lucide-react`, `next/link` |
| `/faq` | `9,853 B` | No | No | No | Yes | `IdeaGPTLogo`, `LandingHeader`, `next/link` |
| `/pricing` | `14,599 B` | No | No | No | Yes | `IdeaGPTLogo`, `LandingHeader`, `@/lib/pricing-config`, `lucide-react`, `next/link` |
| `/privacy` | `3,874 B` | No | No | No | **No** (no `layout.tsx`) | `next/link` |
| `/security` | `4,191 B` | No | No | No | **No** (no `layout.tsx`) | `lucide-react`, `next/link` |
| `/terms` | `3,352 B` | No | No | No | **No** (no `layout.tsx`) | `next/link` |

### Note on `apps/web/lib/pricing-config.ts`
- **Required for `BUG-05`:** **Yes** — directly imported by `apps/web/app/pricing/page.tsx` via `@/lib/pricing-config`.

---

## 5. Manifest A — `BUG-05` Exact Proposed Release Manifest (NOT Staged)

| File | Required? | Reason | Git Status | Unrelated Changes? |
|---|---|---|---|---|
| `apps/web/app/about/page.tsx` | **Yes** | `/about` route | `??` (untracked) | No |
| `apps/web/app/api-docs/page.tsx` | **Yes** | `/api-docs` route *(fix `L48, L53` first)* | `??` (untracked) | No |
| `apps/web/app/changelog/page.tsx` | **Yes** | `/changelog` route | `??` (untracked) | No |
| `apps/web/app/docs/page.tsx` | **Yes** | `/docs` route *(fix `L134` first)* | `??` (untracked) | No |
| `apps/web/app/faq/page.tsx` | **Yes** | `/faq` route | `??` (untracked) | No |
| `apps/web/app/pricing/page.tsx` | **Yes** | `/pricing` route | `??` (untracked) | No |
| `apps/web/app/privacy/page.tsx` | **Yes** | `/privacy` route | `??` (untracked) | No |
| `apps/web/app/security/page.tsx` | **Yes** | `/security` route | `??` (untracked) | No |
| `apps/web/app/terms/page.tsx` | **Yes** | `/terms` route | `??` (untracked) | No |
| `apps/web/lib/pricing-config.ts` | **Yes** | Imported by `/pricing` | `??` (untracked) | No |
| `apps/web/components/landing/LandingHeader.tsx` | No (already on `main`) | Shared header (`51`-line local UI diff) | `M` (modified) | **Yes — exclude** |
| `apps/web/components/brand/IdeaGPTLogo.tsx` | No (already on `main`) | Shared logo (`8`-line local UI diff) | `M` (modified) | **Yes — exclude** |

---

## 6. BUG-06 — Mermaid Sanitizer Security Review

### Threat Coverage Matrix (`apps/web/lib/sanitize-svg.ts`)
| Attack Class | Status | Notes |
|---|---|---|
| `<script>` elements | `VERIFIED BLOCKED` | Removed by `FORBIDDEN_TAGS` + tested in `sanitize-svg.test.ts` |
| `<foreignObject>` | `VERIFIED BLOCKED` | Removed by `FORBIDDEN_TAGS` + tested |
| `<iframe>`, `<object>`, `<embed>`, `<applet>`, `<meta>`, `<link>`, `<base>` | `VERIFIED BLOCKED` | Removed by `FORBIDDEN_TAGS` (not individually unit-tested) |
| Inline `on*` event handlers (`onload`, `onclick`, `onmouseover`) | `VERIFIED BLOCKED` | Stripped on root & descendants + tested |
| `javascript:`, `vbscript:`, `data:` on `href`/`xlink:href`/`src`/`action`/`formaction` | `VERIFIED BLOCKED` | Normalized whitespace/control chars + tested |
| Empty, non-SVG, malformed XML (`parsererror`) | `VERIFIED BLOCKED` | Returns `""` + tested |
| **`<style>` with `@import` / CSS `url(...)`** | **`NOT MITIGATED`** | `<style>` not in `FORBIDDEN_TAGS`; `style` attr not scrubbed |
| **SMIL `<animate>` / `<set>` mutating `href`** | **`NOT MITIGATED`** | `<animate>`, `<set>`, `<animateTransform>` not stripped |
| **External `<image>` / `<use>` `https://` resource loads** | **`NOT MITIGATED`** | `isSafeUrl()` permits `https://` URLs on all `URL_ATTRIBUTES` |

### All Mermaid Rendering Paths Inspected
1. `apps/web/components/execution/MermaidViewer.tsx` (active, used by `/architecture` `page.tsx:309`) — `securityLevel: "strict"`, `htmlLabels: false`, `sanitizeSvg(svg)` applied. **Mixed with unrelated theme refactor (`+38 / -26`) → requires manual hunk separation.**
2. `apps/web/components/execution/mermaid-diagrams/mermaid-diagrams.tsx` (untracked draft, **`0` external callers**) — `securityLevel: "strict"`, `htmlLabels: false`, missing `mermaid/dist/mermaid.css` removed, `sanitizeSvg(rendered)`, `isMounted`, `try/catch`.

---

## 7. Manifest B — `BUG-06` Exact Proposed Release Manifest (NOT Staged)

| File | Required? | Git Status | Unrelated Changes? | Action |
|---|---|---|---|---|
| `apps/web/lib/sanitize-svg.ts` | **Yes** | `??` | No | Safe after hardening `<style>`/`<animate>`/`<set>` if desired |
| `apps/web/tests/sanitize-svg.test.ts` | **Yes** | `??` | No | Expand tests for `<style>`, SMIL, and `<iframe>`/`<object>`/`<embed>` |
| `apps/web/components/execution/MermaidViewer.tsx` | **Yes** | `M` | **Yes (`+38 / -26` theme refactor)** | **Manual hunk separation required** (stage only `import { sanitizeSvg }` + `setSvgContent(sanitizeSvg(svg))`) |
| `apps/web/components/execution/mermaid-diagrams/mermaid-diagrams.tsx` | Optional (`0` callers) | `??` | No | Keep untracked or include only if intended to ship |

---

## 8. Independent Test Validation

| Check | Status | Source |
|---|---|---|
| `pnpm run typecheck` (`tsc --noEmit`) | `VERIFIED` (exit `0`) | Phase 1 run in this conversation (`task-1311`) |
| `pnpm run lint` (`eslint .`) | `VERIFIED` (exit `0`) | Phase 1 run in this conversation (`task-1311`) |
| `pnpm run test` (`vitest run`) | `VERIFIED` (`26/26` files, `214/214` tests) | Phase 1 run in this conversation (`task-1311`) |
| `pnpm run build` (`next build`) | `VERIFIED` (`30/30` static pages, `585ms`) | Phase 1 run in this conversation (`task-1311`) |
| Live Prod 9 routes check | `VERIFIED` (`9/9` returned **`HTTP 404`**) | Executed `2026-12-25T23:48:44Z` |

*(Not repeated redundantly since zero source files changed since `task-1311`.)*

---

## 9. Separate Release Readiness Verdicts

- **`BUG-05`:** **`NOT READY — REQUIRED WORK REMAINS`**  
  1. Fix hardcoded `http://localhost:8000/docs` in `apps/web/app/api-docs/page.tsx:48,53` and `apps/web/app/docs/page.tsx:134`.  
  2. Add semantic `<h1>` heading to `/about`, `/docs`, `/privacy`, `/security`, `/terms` (optional for parity).
- **`BUG-06`:** **`NOT READY — REQUIRED WORK REMAINS`**  
  1. Manually hunk-separate the 2-line `sanitizeSvg` security patch in `apps/web/components/execution/MermaidViewer.tsx` from unrelated Tailwind theme token edits.  
  2. Optionally add `<style>`, `<animate>`, `<set>`/`style` `url(...)` stripping & unit tests in `sanitize-svg.ts` / `sanitize-svg.test.ts`.

---

## 10. Exact Next Actions Requiring Approval

1. Approve fixing `http://localhost:8000/docs` in `api-docs/page.tsx` & `docs/page.tsx` (and optionally adding `<h1>` tags) for **`BUG-05`**.
2. Approve hardening `sanitize-svg.ts` (blocking `<style>`/`<animate>`/`<set>`/`style` `url(...)`) and separating the 2-line `MermaidViewer.tsx` patch for **`BUG-06`**.
3. No staging, committing, PR, merging, deploying, or Gate B actions performed — waiting for explicit approval.
