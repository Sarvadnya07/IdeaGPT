# IdeaGPT — ZeroPhish Real-World Product Acceptance Report

**Date:** 2026-12-26  
**Environment Tested:** IdeaGPT **Preview Staging** (`https://idea-gpt-ebujn88e0-sarvadnya07s-projects.vercel.app/` → `https://ideagpt-api-preview.onrender.com/api/v1`, isolated `preview` schema). Production was **not** modified.  
**Test Project Created:** `ZeroPhish` (`c2cdf6ff-e4af-48f5-94b5-7788b0d04843`, slug: `zerophish-b55a7b92`, category: `Other`). Existing `HackTrack` (`6464f168-488a-4992-ac7e-12a064fb4373`) untouched.  
**Saved Idea ID:** `bcd98b46-8872-429f-b973-1e889566cf06`  
**Completed Evaluation ID:** `b09356ac-8536-4141-9398-3ec87c617776` (`85/100`, `1672ms`)

---

## 1. Feature Coverage Matrix

| Feature | Tested | Passed | Failed | Blocked | Evidence |
|---|---:|---:|---:|---:|---|
| Clerk Authentication & Session | Yes | Yes | No | No | Active authenticated session; API calls routed to `ideagpt-api-preview.onrender.com` |
| Project Creation (`/projects/new`) | Yes | Yes | No | No | Created `ZeroPhish` (`c2cdf6ff-e4af-48f5-94b5-7788b0d04843`), no `Cybersecurity` category (`Other` used) |
| Idea Submission Pipeline (`/analysis`, Steps 1–3) | Yes | Yes | Partial | No | `331/500` `target_users` accepted; `POST /ideas` `201`; `POST /evaluations` `201`; silent Groq fallback (`DEF-01`) |
| AI Evaluation — Real Groq LLM | Yes | No | No | Yes | `GROQ_API_KEY` unset on Preview → fell back to `deterministic-engine-v2.6` (`rule-based-v2.6`, `HEURISTIC_ESTIMATE`) |
| AI Evaluation Results UI (Scores, Radar, SWOT, Market, Risks, Recs) | Yes | Yes | Partial | No | All sections rendered (`85/100`); off-domain heuristic copy (`DEF-06`) & raw `provenance` label (`DEF-09`) |
| Project Overview (`/projects/[slug]`) | Yes | Partial | Yes | No | Title/desc render; stale onboarding cards remain (`DEF-04`) |
| Idea Definition Form (`/projects/[slug]/idea`) | Yes | No | Yes | No | **`GET /ideas` returns `200` with saved data, but all 7 form fields render empty (`DEF-02`)** |
| Evaluation History (`/projects/[slug]/history`) | Yes | Yes | Minor | No | Shows `b09356ac-8536-4141-9398-3ec87c617776` (`85`, `1672ms`); brief empty-state flash (`DEF-08`) |
| Roadmap (`/projects/[slug]/roadmap`) | Yes | Yes | No | No | Clean workspace & empty state (`No Milestones Planned Yet`, Groq model selector) |
| Reports & Export (`/projects/[slug]/reports`) | Yes | Yes | Minor | No | `Report #1` (`85/100`, `.MD` & `.JSON` buttons); truncated 50-char title (`DEF-03`) |
| Analytics (`/analytics`) | Yes | Yes | No | No | Real persisted data (`Total Projects: 2`, `Total Ideas: 1`, `Completed Evaluations: 1`, `Avg: 85/100`) |
| Compare (`/compare`) | Yes | Yes | Minor | No | Both `ZeroPhish` & `HackTrack` selectable (`0/5`); truncated 50-char title (`DEF-03`) |
| Architecture (`/architecture`) | Yes | Yes | No | No | `POST /api/v1/ai/architecture` `200`; 6 layer cards + rendered Mermaid SVG (`mermaidSvgCount: 1`) |

---

## 2. ZeroPhish Submitted Data Summary
- **Target Audience (`331 / 500` chars):** Accepted with zero validation errors or truncation.
- **Tech Stack (`352` chars), Monetization, Competitors, Technical Risks:** Accepted in full.
- **Selected Model:** `Llama 3.3 70B Versatile (Groq)` (`Top Pick`).

---

## 3. Defects Discovered (Prioritized)

| ID | Severity | Area | Finding & Evidence | Recommended Fix |
|---|---|---|---|---|
| `DEF-01` | **P1** | `/analysis` AI Engine | Selecting `Llama 3.3 70B Versatile (Groq)` silently fell back to `deterministic-engine-v2.6` / `rule-based-v2.6` (`HEURISTIC_ESTIMATE`) with zero UI notice. | Surface a clear badge/banner before & after submit when running in deterministic/fallback mode (and configure `GROQ_API_KEY` on Preview/Prod when ready for real LLM). |
| `DEF-02` | **P1** | `/projects/[slug]/idea` | `GET /projects/{id}/ideas` returned `200` with ZeroPhish's saved idea, **but all 7 form fields rendered empty (`""`)**. | Fix field hydration mapping between API response (`problem_statement`, `target_users`, etc.) and `formData` in `idea/page.tsx`. |
| `DEF-03` | **P2** | `POST /ideas` | Derived `title` sliced Elevator Pitch mid-word at 50 chars (`"ZeroPhish is an AI-powered cybersecurity and phish"`), surfacing in `/insights`, `/reports`, and `/compare`. | Default `title` to the project title or truncate on word boundary. |
| `DEF-04` | **P2** | `/projects/[slug]` | Overview displays stale onboarding cards (*"Complete your startup profile..."*, *"Workspace initialized."*) despite saved idea & completed evaluation. | Derive cards from actual idea/evaluation existence. |
| `DEF-05` | **P2** | `/analysis` Model Card | `Llama 3.3 70B Versatile (Groq)` card states `"120B parameter flagship reasoning & analysis"`. | Fix subtitle to `70B parameter`. |
| `DEF-06` | **P2** | Deterministic Engine Copy | Recommends `"Pyodide / Docker"` code sandbox, `"framework docs RAG"`, `"code reliability"`, and contains `".."` double periods on a cybersecurity idea. | Make heuristic templates domain-neutral or category-aware and fix double periods. |
| `DEF-07` | **P2** | Dashboard Cold-Start | Initial `/dashboard` load got `HTTP 502` on `OPTIONS` preflight during Render Free cold start, showing `"Cannot connect to API server..."`. | Show a transient "Waking up server…" retry state on `502`/`504` before displaying a hard connection error. |
| `DEF-08` | **P3** | `/history` | Briefly flashes `No Evaluation History` before API responds. | Show loading skeleton while `isLoading`. |
| `DEF-09` | **P3** | Risk Matrix UI | Displays raw lowercase `provenance` label with empty/red bar indicator. | Format label or hide when empty. |
| `DEF-10` | **P3** | Preview CSP | Console logs CSP block for `https://vercel.live/_next-live/feedback/feedback.js` on Preview pages. | Allow `vercel.live` only in Preview or ignore toolbar script. |

---

## 4. Overall Product Assessment
- **Core IdeaGPT Lifecycle Works End to End:** Creating a project, submitting a realistic multi-step idea (`ZeroPhish`), persisting across reload, computing deterministic evaluation scores (`85/100`), displaying radar/SWOT/market/competitor/risk breakdowns, generating an architecture blueprint with a live Mermaid SVG diagram, viewing evaluation history, viewing reports/export buttons, viewing live persisted analytics (`85/100`), and selecting ideas in Compare **all work against real PostgreSQL persistence**.
- **Top 2 Fixes for Next Sprint:** Fix `DEF-02` (empty form hydration on `/projects/[slug]/idea`) and `DEF-01` (transparent Groq-vs-heuristic fallback messaging + optional real `GROQ_API_KEY`).
