# IdeaGPT Phase 2 — Defect Remediation Report

**Date:** 2026-12-26  
**Repository:** `Sarvadnya07/IdeaGPT`  
**Branch:** `fix/ghcr-oci-label`  
**HEAD:** `7c1c18841d064ebac648e035f3a366398f986468` (unchanged; 0 staged files; `stash@{0}` preserved)  
**Source Audit:** [audit/IDEAGPT-ZEROPHISH-ACCEPTANCE-REPORT.md](file:///c:/Users/ASUS/Desktop/01_STUDY_AND_DEVELOPMENT/STUDY/DEVELOPMENT/PROJECTS/IdeaGPT/audit/IDEAGPT-ZEROPHISH-ACCEPTANCE-REPORT.md)

> **Deployment Status Notice:** All code fixes below are **`FIXED LOCALLY` / `NOT DEPLOYED`**. No commit, push, PR, merge, Production change, or Render/Vercel deployment was performed during this phase.

---

## 1. Defect Remediation Matrix (`DEF-01` – `DEF-10`)

| ID | Severity | Area | Status | Root Cause | Files Changed | Fix Summary |
|---|---|---|---|---|---|---|
| `DEF-01` | **P1** | `/projects/[slug]/analysis` | **FIXED LOCALLY / NOT DEPLOYED** (Real Groq: **NOT VERIFIED**) | `GROQ_API_KEY` is unset on Render Preview (`DEFAULT_PROVIDER=mock`), causing silent fallback to `deterministic-engine-v2.6` / `rule-based-v2.6` (`HEURISTIC_ESTIMATE`) with no UI warning. | `apps/web/app/(dashboard)/projects/[slug]/analysis/page.tsx` | Added an explicit amber `role="status"` **"Heuristic Fallback Active"** banner under `Evaluation Complete` whenever provider contains `deterministic`, model contains `rule-based`, or `metadata.fallback_used` is true. Real Groq execution remains `NOT VERIFIED` until credentials are configured. |
| `DEF-02` | **P1** | `/projects/[slug]/idea` | **FIXED LOCALLY / NOT DEPLOYED** | `IdeaSubmissionPage` called `useIdeaSubmission(projectId)` with `ideaId = null` (disabling `ideaQuery`) and ignored `ideasListQuery.data?.[0]`, so saved ideas never hydrated the 7 form fields and edits created duplicates. | `apps/web/app/(dashboard)/projects/[slug]/idea/page.tsx` | Reads `existingIdea = ideasListQuery.data?.[0]`, passes `existingIdeaId` so edits `PATCH` instead of duplicating, maps `target_users` → `target_audience`, parses `notes` JSON (`usp`, `tech_stack`, `budget`, `timeline`), and guards hydration with `hydratedIdeaIdRef` so background refetches do not overwrite active edits. |
| `DEF-03` | **P2** | `POST /ideas` title derivation | **FIXED LOCALLY / NOT DEPLOYED** | Title derivation sliced the elevator pitch mid-word at 50 chars (`"ZeroPhish is an AI-powered cybersecurity and phish"`). | `apps/web/hooks/useIdea.ts` | Added exported top-level helper `deriveIdeaTitle(text, maxLength = 80)` that truncates cleanly on word boundaries. |
| `DEF-04` | **P2** | `/projects/[slug]` overview | **FIXED LOCALLY / NOT DEPLOYED** | Project overview rendered hardcoded onboarding text (*"Complete your startup profile..."*, *"Workspace initialized."*) regardless of persisted idea/evaluation state. | `apps/web/app/(dashboard)/projects/[slug]/page.tsx` | Derived Pending Actions and Recent Activity cards from real `useIdea(project?.id || null)` and `useIdeaEvaluations(latestIdea?.id || null)` state (shows evaluation score/status, saved idea prompt, or onboarding prompt accurately). |
| `DEF-05` | **P2** | `/projects/[slug]/analysis` model card | **FIXED LOCALLY / NOT DEPLOYED** | Copy mismatch on `Llama 3.3 70B Versatile (Groq)` card read `"120B parameter flagship reasoning & analysis"`. | `apps/web/app/(dashboard)/projects/[slug]/analysis/page.tsx` | Corrected subtitle to `"70B parameter flagship reasoning & analysis"`. |
| `DEF-06` | **P2** | Deterministic evaluation engine | **FIXED LOCALLY / NOT DEPLOYED** | Generic template recommended `Pyodide / Docker` and `framework documentation` for cybersecurity ideas and emitted double periods (`".."`). | `apps/api/app/evaluation/engine.py` | Added domain detection (`is_cybersecurity`) returning relevant phishing/false-positive/SSRF/privacy recommendations and summary, plus `_clean_sentence()` normalization to eliminate double periods. |
| `DEF-07` | **P2** | API cold-start error handling | **FIXED LOCALLY / NOT DEPLOYED** | HTTP `502`/`503`/`504` gateway/cold-start responses fell back to generic `Internal Server Error` copy instead of indicating Render Free wake-up. | `apps/web/lib/api/errors.ts` | Mapped `502`/`503`/`504` to `isNetworkError: true` with message `"The backend service is waking up or temporarily unavailable. Please wait a few seconds and retry."` |
| `DEF-08` | **P3** | `/projects/[slug]/history` | **FIXED LOCALLY / NOT DEPLOYED** | `No Evaluation History` could flash briefly while upstream `projectsQuery` or `ideasQuery` were still loading. | `apps/web/app/(dashboard)/projects/[slug]/history/page.tsx` | Combined `projectsQuery.isLoading || ideasQuery.isLoading || isHistoryLoading` before rendering the empty state. |
| `DEF-09` | **P3** | Risk Matrix UI | **FIXED LOCALLY / NOT DEPLOYED** | Rendering `Object.entries(insights.risk_analysis)` displayed the raw metadata key `provenance` as a risk row with an empty/red indicator. | `apps/web/app/(dashboard)/projects/[slug]/analysis/page.tsx` | Filtered out `key !== "provenance"` and non-object entries before rendering risk rows. |
| `DEF-10` | **P3** | Preview CSP (`vercel.live`) | **DOCUMENTED / DEFERRED** | Vercel Preview injects its optional toolbar script (`https://vercel.live/_next-live/feedback/feedback.js`), which is blocked by Production-strict CSP. | None (intentional) | Intentionally did **not** weaken Production CSP `script-src` solely for Vercel's optional feedback widget. |

---

## 2. Regression Tests Added & Updated

- **New:** `apps/api/tests/test_domain_aware_evaluation.py` — validates `DEF-06` (cybersecurity recommendations, no `Pyodide`, no `framework documentation`, no `".."` double periods). Fixed synchronous call (`DeterministicEvaluationEngine.evaluate(idea)` returns a `dict`, not a coroutine).
- **New:** `apps/web/tests/phase2-defect-regressions.test.ts` — validates `DEF-03` (`deriveIdeaTitle`) and `DEF-07` (`502`/`503`/`504` cold-start error mapping).
- **Updated:** `apps/web/tests/api-errors.test.ts` — verifies `500` returns `"Internal Server Error"` and `503` returns the retryable `"waking up"` message with `isNetworkError: true`.
- **Updated:** `apps/web/tests/project-workspace.test.tsx` — added `useIdeaEvaluations` mock export and `ideasListQuery` mock property matching the updated `ProjectOverviewPage` and `IdeaSubmissionPage` contracts.

---

## 3. Repository & Safety Verification

- **Branch:** `fix/ghcr-oci-label`
- **HEAD:** `7c1c18841d064ebac648e035f3a366398f986468`
- **Staged files:** `0`
- **Existing modified tracked files:** `80` (all pre-existing unrelated changes preserved)
- **Untracked files:** `173` (all pre-existing untracked files preserved)
- **Stash:** `stash@{0}: On fix/ghcr-oci-label: Checkpoint C recovery Phase 1 snapshot: preserve working tree before repair` (untouched)
- **Production changes:** None
- **Database / Redis / Clerk / Env changes:** None
