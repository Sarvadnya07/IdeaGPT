# IdeaGPT — Canonical Production Acceptance Report (Read-Only)

**Date / Timestamp (UTC):** `2026-12-26T07:36:00Z`  
**Canonical Frontend (Tested):** `https://idea-gpt-web.vercel.app/`  
**Canonical Backend (Observed):** `https://ideagpt-api-prod.onrender.com/api/v1`  
**Mode:** Strict Read-Only Browser Acceptance Test  
**Host-Verified Origin:** `https://idea-gpt-web.vercel.app` (`blocked_origins: none`)  
**Preview URL Used?** **NO** (`https://idea-gpt-ebujn88e0-sarvadnya07s-projects.vercel.app/` was NOT visited during this test.)

---

## 1. Production Environment Verification Report

| Check | Result | Observed Evidence |
|---|---|---|
| Canonical frontend reachable | **PASS** | `https://idea-gpt-web.vercel.app/` returned HTTP `200 OK`; title `IdeaGPT - AI-Powered Project Analysis & Roadmapping`; heading `Transform Ideas Into Structured Decisions.` |
| API base URL points to Production | **PASS** | All workspace/project/AI requests targeted `https://ideagpt-api-prod.onrender.com/api/v1`. Zero requests to `ideagpt-api-preview.onrender.com` were observed. |
| Production auth state | **Active (Clerk Dev Instance)** | `/dashboard` (`200 OK`) did not redirect to `/sign-in`; an existing session (`Sarvadnya sonkambale`) was active via `https://healthy-sunbeam-68.clerk.accounts.dev`. |
| Production database state (read-only) | **PASS** | `GET /api/v1/projects/?is_archived=false&sort_by=newest` returned 1 project: `Zerophish` (`c01c2d08-a755-4972-b535-fc2db9b857b4`, slug `zerophish-355ce50e`, category `E-commerce`, status `draft`, created `2026-12-26T07:07:47.961888Z`). `/analytics` confirmed `Total Projects: 1`, `Total Ideas: 0`, `Completed Evaluations: 0`. |
| Backend endpoints observed | **PASS (after cold start)** | `GET /projects/` (`200` after initial `OPTIONS 502` cold start), `GET /projects/c01c2d08-.../ideas` (`200`, `[]`), `GET /projects/c01c2d08-.../evaluations` (`200`), `GET /ai/providers` (`200`), `GET /ai/models` (`200`). |
| 9 public informational routes + `/guides` | **FAIL** | `/about`, `/docs`, `/pricing`, `/privacy`, `/security`, `/terms`, `/faq`, `/changelog`, `/api-docs`, and footer link `/guides` **all returned HTTP `404`** (`"404 The page you are looking for does not exist."`). |

---

## 2. Defect-by-Defect Production Acceptance Report

> Results strictly reflect **canonical Production browser observation only**. Local unit tests and prior Preview results are kept strictly separate and never counted as Production passes.

| ID | Area | Canonical Production Result | Local Test Status | Prior Preview Result | Production Evidence & Notes |
|---|---|---|---|---|---|
| `BUG-05` | 9 Public Info Pages (`/about`, `/docs`, `/pricing`, `/privacy`, `/security`, `/terms`, `/faq`, `/changelog`, `/api-docs`) + `/guides` | **FAIL** | Present in local uncommitted tree | Not re-tested | All 10 routes returned HTTP `404` on `https://idea-gpt-web.vercel.app/`. |
| `DEF-01` | `/analysis` Heuristic Fallback Active banner | **NOT TESTED** | `FIXED LOCALLY` / `NOT DEPLOYED` | Failed (silent fallback) | Production `Zerophish` has `0` ideas and `0` evaluations; no evaluation result exists to inspect read-only. |
| `DEF-02` | `/projects/[slug]/idea` form hydration | **NOT TESTED** | `FIXED LOCALLY` / `NOT DEPLOYED` | Failed (empty fields despite saved idea) | All 7 fields rendered empty, matching the actual Production payload (`GET .../ideas` returned `[]`). Hydration cannot be tested without a saved idea. |
| `DEF-03` | Derived idea title truncation | **NOT TESTED** | `FIXED LOCALLY` / `NOT DEPLOYED` | Failed (50-char mid-word slice) | Requires creating/submitting an idea (prohibited under strict read-only rules). |
| `DEF-04` | `/projects/[slug]` overview cards | **PASS (draft state only)** | `FIXED LOCALLY` / `NOT DEPLOYED` | Failed (stale onboarding cards with saved idea/eval) | Displayed *"Complete your startup profile..."* and *"Workspace initialized."*, which accurately matches Production `status: "draft"` with `0` ideas/evaluations. Populated state is `NOT TESTED`. |
| `DEF-05` | Groq Llama 3.3 70B subtitle (`120B` vs `70B`) | **NOT TESTED** (not observed on inspected pages) | `FIXED LOCALLY` / `NOT DEPLOYED` | Failed (`120B` on `/analysis` card) | `/settings`, `/ai-analysis`, `/compare`, `/tech-stack`, `/prd-generator`, `/pitch-deck`, `/architecture`, and `GET /api/v1/ai/models` showed `Llama 3.3 70B Versatile`, `Llama 3.3 70B (Groq Fast)`, and `GPT-OSS 120B (Groq LPU)`. The `/analysis` card was not triggered with an idea submission. |
| `DEF-06` | Deterministic engine copy (`Pyodide`, `framework docs`, `".."`) | **NOT TESTED** | `FIXED LOCALLY` / `NOT DEPLOYED` | Failed on ZeroPhish evaluation | No completed evaluation exists in Production (`0` evaluations). |
| `DEF-07` | Cold-start `502`/`503`/`504` messaging | **FAIL** | `FIXED LOCALLY` / `NOT DEPLOYED` *(note gap below)* | Failed (`502` on cold start) | Initial `OPTIONS https://ideagpt-api-prod.onrender.com/api/v1/projects/` returned `502` (no `Access-Control-Allow-Origin`), triggering a browser CORS error and generic `"Cannot connect to API server at https://ideagpt-api-prod.onrender.com/api/v1. Please check backend availability and try again."` toast. **Important:** When the browser blocks a `502` preflight without CORS headers, Axios receives a `Network Error` with no `response.status`, so status-only `502/503/504` handling alone may not catch preflight cold-start failures. |
| `DEF-08` | `/history` loading flash | **NOT TESTED** | `FIXED LOCALLY` / `NOT DEPLOYED` | Failed (brief flash) | Rendered `"No Evaluation History"` accurately for `0` evaluations; flash before populated rows could not be verified. |
| `DEF-09` | Risk Matrix raw `provenance` row | **NOT TESTED** | `FIXED LOCALLY` / `NOT DEPLOYED` | Failed on ZeroPhish evaluation | No completed evaluation exists in Production. |
| `DEF-10` | Console CSP messages | **FAIL (Clerk dev domain; no `vercel.live`)** | Deferred (`vercel.live` only) | Failed (`vercel.live` blocked) | No `vercel.live` CSP block occurred on Production. **New Production issue:** `/projects/zerophish-355ce50e/idea` logged a CSP `connect-src` violation for `https://healthy-sunbeam-68.accounts.dev/sign-in` because Production uses a Clerk dev instance while `connect-src` expects `https://clerk.ideagpt.com/`. |

---

## 3. Preview-versus-Production Differences

| Dimension | Preview (`ideagpt-api-preview`) | Canonical Production (`ideagpt-api-prod`) |
|---|---|---|
| Backend Host | `https://ideagpt-api-preview.onrender.com/api/v1` | `https://ideagpt-api-prod.onrender.com/api/v1` |
| Data Present | 2 projects (`HackTrack`, `ZeroPhish`), 1 idea, 1 evaluation (`85/100`) | 1 project (`Zerophish`, draft, category `E-commerce`), `0` ideas, `0` evaluations |
| CSP Console Error | `vercel.live` feedback script blocked | No `vercel.live` error; instead `https://healthy-sunbeam-68.accounts.dev/sign-in` blocked by `connect-src` |
| Clerk Instance | Dev instance (`healthy-sunbeam-68.clerk.accounts.dev`) | Dev instance (`healthy-sunbeam-68.clerk.accounts.dev`) — mismatch with Production CSP `https://clerk.ideagpt.com/` |
| Public Routes (9 pages) | Not re-tested in this pass | All 9 + `/guides` return HTTP `404` |

---

## 4. Exact Verbatim Console Errors Observed on Production

1. **On `/dashboard` (during `ideagpt-api-prod.onrender.com` cold start `OPTIONS 502`):**
   > `Access to XMLHttpRequest at 'https://ideagpt-api-prod.onrender.com/api/v1/projects/' from origin 'https://idea-gpt-web.vercel.app/' has been blocked by CORS policy: Response to preflight request doesn't pass access control check: No 'Access-Control-Allow-Origin' header is present on the requested resource.`

2. **On `/projects/zerophish-355ce50e/idea`:**
   > `Connecting to 'https://healthy-sunbeam-68.accounts.dev/sign-in' violates the following Content Security Policy directive: "connect-src 'self' [redacted-url] https://api.clerk.com/ https://clerk.ideagpt.com/ [redacted-url] https://clerk-telemetry.com/ [redacted-url] [redacted-url] [redacted-url] [redacted-url] [redacted-url] https://ideagp/…"`

---

## 5. Blocked & Untested Scenarios

The following scenarios could not be safely tested on canonical Production without creating/mutating data (explicitly prohibited without approval):

- `DEF-01` (Heuristic Fallback Active banner on a completed evaluation)
- `DEF-02` (Idea form hydration with an existing saved idea)
- `DEF-03` (Idea title truncation on `POST /ideas`)
- `DEF-04` (Overview cards when an idea or completed evaluation exists)
- `DEF-05` (`/projects/[slug]/analysis` Step 3 Groq model card copy with active evaluation flow)
- `DEF-06` (Deterministic evaluation copy on a completed cybersecurity evaluation)
- `DEF-08` (History loading flash with populated evaluation rows)
- `DEF-09` (Risk Matrix raw `provenance` row on a completed evaluation)
- Real Groq LLM execution (`GROQ_API_KEY` not verified on Production)
- End-to-end idea submission, evaluation, roadmap generation, reports export, and comparison write flows

---

## 6. No-Mutation Confirmation

- **ZERO write operations** were executed against Production (no sign-up, no login changes, no project/idea/evaluation creation, editing, or deletion, no `POST`/`PUT`/`PATCH`/`DELETE` requests).
- **NO** migrations, SQL mutations, Redis changes, Clerk changes, Render/Vercel setting changes, or environment variable changes were made.
- **NO** Git commits, pushes, merges, or deployments were performed.
- All pre-existing local modifications, untracked files, branch `fix/ghcr-oci-label`, `HEAD` `7c1c18841d064ebac648e035f3a366398f986468`, and `stash@{0}` remain preserved.

---

## 7. Recommended Next Actions (Awaiting Explicit Approval)

1. **Address Production Clerk CSP mismatch (`DEF-10`):** Either switch Production to the real Clerk Production instance (`clerk.ideagpt.com`) or explicitly align `connect-src` with the intended Production Clerk domain — do not weaken CSP blindly.
2. **Enhance `DEF-07` for CORS-blocked `502` preflights:** Handle Axios `Network Error` with a transient retry/wake-up banner when the backend is cold-starting on Render Free.
3. **Decide release scope:** Approve a scoped commit/PR/deploy for the Phase 2 fixes (`DEF-01` – `DEF-09`) and/or the 9 public routes (`BUG-05`).
4. **If full end-to-end write testing on Production is desired:** Explicitly authorize creating and later cleaning up a single dedicated test record in Production (or approve using Preview for write flows).
