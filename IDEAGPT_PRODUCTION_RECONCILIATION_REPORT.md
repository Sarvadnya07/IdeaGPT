# IdeaGPT — Canonical Production Post-Acceptance Reconciliation Report

**Date:** 2026-12-26  
**Mode:** Strictly Read-Only (zero source edits, zero Git mutations, zero cloud/DB/Redis/Clerk mutations)  
**Canonical Frontend:** `https://idea-gpt-web.vercel.app/`  
**Canonical Backend:** `https://ideagpt-api-prod.onrender.com`  
**Deployed Production Branch / Commit:** `main` (`b27a68d5c9d4b7988e2872d90150103e1cb011af`)

---

## 1. Executive Summary

Three concrete Production defects were reconciled with direct repository and HTTP evidence:

1. **`BUG-05` (10 Public Routes Return 404):** **VERIFIED.** Nine routes (`/about`, `/docs`, `/pricing`, `/privacy`, `/security`, `/terms`, `/faq`, `/changelog`, `/api-docs`) exist locally as **untracked** files, are included in the local `.next/prerender-manifest.json` build, and are **absent from `origin/main`**. The tenth route (`/guides`) **does not exist locally or in `origin/main`** — it is a dangling link at `origin/main:apps/web/app/page.tsx:557`. See [IDEAGPT_BUG05_MINIMAL_DEPLOYMENT_MANIFEST.md](file:///c:/Users/ASUS/Desktop/01_STUDY_AND_DEVELOPMENT/STUDY/DEVELOPMENT/PROJECTS/IdeaGPT/IDEAGPT_BUG05_MINIMAL_DEPLOYMENT_MANIFEST.md).
2. **Clerk / CSP Mismatch (`DEF-10`):** **VERIFIED.** Production serves a live `Content-Security-Policy` allowing `https://*.clerk.accounts.dev` and `https://clerk.ideagpt.com`, **not** `https://*.accounts.dev`. Because Production is running a Clerk **Development** instance (`healthy-sunbeam-68.clerk.accounts.dev`, matching local `pk_test_` prefix `pk_test_aGVh...`), Clerk's Account Portal redirect/request to `https://healthy-sunbeam-68.accounts.dev/sign-in` is blocked by `connect-src`. See [IDEAGPT_CLERK_CSP_REMEDIATION_OPTIONS.md](file:///c:/Users/ASUS/Desktop/01_STUDY_AND_DEVELOPMENT/STUDY/DEVELOPMENT/PROJECTS/IdeaGPT/IDEAGPT_CLERK_CSP_REMEDIATION_OPTIONS.md).
3. **`DEF-07` (Cold-Start CORS-Blocked `502`):** **VERIFIED.** `apps/web/lib/api/client.ts` has no retry logic and displays a toast on every error via `normalizeApiError(error)`. When Render Free returns an infrastructure `502` on an `OPTIONS` preflight without `Access-Control-Allow-Origin`, the browser blocks the response and Axios receives `ERR_NETWORK` with **no `response.status`**. The local `502`/`503`/`504` status-code fix does **not** catch that preflight case. See [IDEAGPT_DEF07_NETWORK_FAILURE_ANALYSIS.md](file:///c:/Users/ASUS/Desktop/01_STUDY_AND_DEVELOPMENT/STUDY/DEVELOPMENT/PROJECTS/IdeaGPT/IDEAGPT_DEF07_NETWORK_FAILURE_ANALYSIS.md).

---

## 2. Phase 2 Defect Status Matrix (`DEF-01` – `DEF-10` + `BUG-05`)

> Preview results are **never** promoted to Production passes.

| ID | Area | Verified on Preview? | Verified on Production? | Locally Fixed? | Deployed to Production? | Production Regression Status | Remaining Blockers |
|---|---|---|---|---|---|---|---|
| `BUG-05` | 9 public routes + `/guides` | Not re-tested | **FAIL (VERIFIED)** — all 10 return `404` | **9/10 exist locally (untracked)**; `/guides` missing | **No** | Open in Production | Scoped commit/PR/deploy approval for 9 routes + `pricing-config.ts`; decide whether to create `/guides` or remove link in `app/page.tsx:557` |
| `DEF-01` | `/analysis` Heuristic Fallback Active banner | Prior FAIL (silent fallback) | **NOT VERIFIED** | **FIXED LOCALLY** | **No** | Unknown (0 ideas/evals in Prod) | Needs deployment + authorized Prod evaluation or test data |
| `DEF-02` | `/projects/[slug]/idea` form hydration | Prior FAIL (empty form) | **NOT VERIFIED** | **FIXED LOCALLY** | **No** | Unknown (0 saved ideas in Prod) | Needs deployment + saved idea to test hydration |
| `DEF-03` | Derived idea title word-boundary truncation | Prior FAIL (50-char slice) | **NOT VERIFIED** | **FIXED LOCALLY** | **No** | Unknown (read-only rule) | Needs deployment + authorized write test |
| `DEF-04` | `/projects/[slug]` overview cards | Prior FAIL (stale cards) | **PASS (draft state only)** | **FIXED LOCALLY** | **No** | Populated state **NOT VERIFIED** | Needs deployment + project with saved idea/eval |
| `DEF-05` | Groq Llama 3.3 70B subtitle (`120B` → `70B`) | Prior FAIL (`120B` copy) | **NOT VERIFIED** | **FIXED LOCALLY** | **No** | Not observed on inspected pages | Needs deployment + active `/analysis` Step 3 inspection |
| `DEF-06` | Deterministic engine domain-aware copy | Prior FAIL (`Pyodide`, `".."`) | **NOT VERIFIED** | **FIXED LOCALLY** | **No** | Unknown (0 evals in Prod) | Needs deployment + cybersecurity evaluation run |
| `DEF-07` | Cold-start `502`/`503`/`504` / preflight handling | Prior FAIL (`502` cold start) | **FAIL (VERIFIED)** | **PARTIAL (`FIXED LOCALLY` for HTTP status only)** | **No** | Open in Production | CORS-blocked `OPTIONS 502` yields `ERR_NETWORK` with no status; needs bounded idempotent retry / cold-start UX |
| `DEF-08` | `/history` loading flash | Prior FAIL (flash) | **NOT VERIFIED** | **FIXED LOCALLY** | **No** | Unknown (0 evals in Prod) | Needs deployment + populated evaluation history |
| `DEF-09` | Risk Matrix raw `provenance` row | Prior FAIL (raw row) | **NOT VERIFIED** | **FIXED LOCALLY** | **No** | Unknown (0 evals in Prod) | Needs deployment + completed evaluation |
| `DEF-10` | Console CSP (`vercel.live` on Preview; `healthy-sunbeam-68.accounts.dev` on Prod) | Prior FAIL (`vercel.live`) | **FAIL (VERIFIED — Clerk dev domain)** | **NOT FIXED** (`vercel.live` deferred) | **No** | Open in Production | Production uses Clerk **dev** instance while CSP expects `clerk.ideagpt.com` |

---

## 3. Git Safety Snapshot (`TASK E`)

| Metric | Current Value | Previous Baseline | Notes |
|---|---|---|---|
| Branch | `fix/ghcr-oci-label` | `fix/ghcr-oci-label` | Unchanged |
| HEAD SHA | `7c1c18841d064ebac648e035f3a366398f986468` | `7c1c18841d064ebac648e035f3a366398f986468` | Unchanged |
| Origin tracking | `fix/ghcr-oci-label...origin/fix/ghcr-oci-label` | Same | In sync (no ahead/behind) |
| Staged file count | **`0`** | `0` | Clean index |
| Modified tracked file count | **`80`** | `80` | Unchanged |
| Untracked file count | **`177`** *(before writing these 4 reports)* | `173` | +4 from prior reports (`IDEAGPT_PHASE_2_*.md` + `IDEAGPT_CANONICAL_PRODUCTION_ACCEPTANCE_REPORT.md`) |
| Stash list | `stash@{0}: On fix/ghcr-oci-label: Checkpoint C recovery Phase 1 snapshot: preserve working tree before repair` | Same | Untouched |

---

## 4. Safety Confirmation

- Zero source files edited.
- Zero Git staging, commits, pushes, merges, or branch switches.
- Zero Vercel, Render, Supabase, Redis, or Clerk mutations.
- Zero secrets or complete environment values printed.
- Stopped after generating the 4 requested reports (no deployment approval requested within this execution).
