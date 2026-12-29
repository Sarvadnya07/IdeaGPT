# IdeaGPT Phase 2 — Preview Acceptance Report

**Date:** 2026-12-26  
**Preview Frontend:** `https://idea-gpt-ebujn88e0-sarvadnya07s-projects.vercel.app/`  
**Preview Backend:** `https://ideagpt-api-preview.onrender.com/api/v1`  
**Isolated Schema:** `preview` (`ideagpt_preview_role`)

---

## 1. Current Preview Deployment Status

- **Phase 2 Fixes Deployment Status:** **`NOT DEPLOYED`** (all code fixes are verified locally on branch `fix/ghcr-oci-label`, uncommitted, unpushed).
- Per strict safety rules, no commit, push, PR, merge, or deployment was triggered automatically.
- Therefore, live Preview **still runs the prior baseline** (`b27a68d` on Render Preview), and Phase 2 fixes are honestly classified as **`FIXED LOCALLY` / `NOT DEPLOYED`** rather than `PREVIEW VERIFIED`.

---

## 2. Preserved Preview Test Data

The following existing Preview records remain untouched and ready for immediate post-deploy re-testing:

- **Project:** `ZeroPhish` (`c2cdf6ff-e4af-48f5-94b5-7788b0d04843`, slug: `zerophish-b55a7b92`)
- **Idea ID:** `bcd98b46-8872-429f-b973-1e889566cf06`
- **Evaluation ID:** `b09356ac-8536-4141-9398-3ec87c617776` (`85/100`)
- **Existing Baseline Project:** `HackTrack` (`6464f168-488a-4992-ac7e-12a064fb4373`)

---

## 3. Post-Deploy Preview Acceptance Checklist (Pending Approval)

Once approved to commit, push, and deploy to Preview:

1. **`DEF-01`:** Open `/projects/zerophish-b55a7b92/analysis` → confirm amber **"Heuristic Fallback Active"** banner appears when `deterministic-engine-v2.6` / `rule-based-v2.6` is active.
2. **`DEF-02`:** Open `/projects/zerophish-b55a7b92/idea` → confirm all saved ZeroPhish fields hydrate (no empty fields) and saving issues a `PATCH` rather than duplicating the idea.
3. **`DEF-03`:** Verify newly submitted ideas truncate titles cleanly on word boundaries (up to 80 chars).
4. **`DEF-04`:** Open `/projects/zerophish-b55a7b92` → confirm Pending Actions and Recent Activity reflect the real saved idea and `85/100` evaluation.
5. **`DEF-05`:** Confirm the `Llama 3.3 70B Versatile (Groq)` model card reads `"70B parameter flagship reasoning & analysis"`.
6. **`DEF-06`:** Re-run deterministic evaluation for ZeroPhish → confirm cybersecurity-relevant recommendations (no `Pyodide / Docker`, no `framework documentation`, no `".."` double periods).
7. **`DEF-07`:** Observe cold-start `502`/`503`/`504` behavior (shows retryable waking-up message).
8. **`DEF-08`:** Open `/projects/zerophish-b55a7b92/history` → confirm loading state prevents `No Evaluation History` flash.
9. **`DEF-09`:** Confirm Risk Matrix omits raw `provenance` entry.
10. **Real Groq LLM (`NOT VERIFIED`):** Optional — requires configuring `GROQ_API_KEY` on Render Preview if real LLM evaluation is desired.

---

## 4. Safety Confirmation

- Production frontend (`https://idea-gpt-web.vercel.app/`), Production backend (`https://ideagpt-api-prod.onrender.com`), `production` PostgreSQL schema, `public` schema, Redis, Clerk, and environment variables were **not modified**.
- `stash@{0}` and all unrelated working-tree changes remain intact.
