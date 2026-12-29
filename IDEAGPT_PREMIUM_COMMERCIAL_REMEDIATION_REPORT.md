# IdeaGPT — Premium Commercial Remediation Report

**Date:** 2026-12-29  
**Scope:** Targeted remediation of all five mandatory defects identified in `IDEAGPT_FINAL_COMMERCIAL_ACCEPTANCE_REPORT.md` plus audio loudness leveling.  
**Website / Git Changes:** None (`ProductDemonstration.tsx`, routes, API, DB, and Git state untouched).  
**Original Assets Preserved:** `ideagpt-product-demo.mp4` (`SHA-256: FE023649BF8EF5D1BF86CC59279718FE767CBCF95863B5A19CF18C3B2F75A7DE`) and `ideagpt-product-highlight.mp4` (`SHA-256: 916D321552A34B04702DDB16D937C78E533BF34D725FA656087F7C3476F0A607`) remain completely untouched.

---

## 1. Original Audit Findings & Root Causes

| Defect | Affected Scene(s) | Root Cause | Fix Applied | Status |
|---|---|---|---|---|
| **A — Sidebar Clipping** | Scenes 03–07 | `crop_zoom()` centered at `center_x = 0.52–0.53`, clipping the left ~35–80px of the sidebar (`"IDEA GPT"` → `"DEA GPT"`, `"Workspace"` → `"ORKSPACE"`). | Replaced with `crop_zoom_left_anchored()` locking `x0 = 0` and limiting push-in to `1.00–1.03×`. Every sidebar label is 100% intact. | **FIXED LOCALLY** |
| **B — Duplicate Cursors** | Scenes 02–07 | Original recording script injected a DOM cyan circle (`#__demo_cursor`), then post-production layered a white arrow pointer on top. | Re-captured all 7 authentic `1920 × 1080` PNG stills **with zero DOM cursor** in an isolated local environment. The single crisp white/teal post-production pointer is now the only cursor. | **FIXED LOCALLY** |
| **C — Collapsed AI Recommendations** | Scene 05 | Accordion was clicked during original capture but not scrolled into view; only Risk Matrix appeared. | Explicitly expanded `AI Recommendations` and scrolled it cleanly into frame (`recommendations.png`), showing real `QUICK WINS`, `MEDIUM-TERM`, and `LONG-TERM` items alongside `Risk Matrix`. | **FIXED LOCALLY** |
| **D — Blank Mermaid Diagram** | Scene 06 | `MermaidViewer.tsx` emits Mermaid `<foreignObject>` text labels, and `sanitizeSvg()` strips `foreignobject` as a forbidden tag — leaving dark empty boxes. | Captured the authentic Blueprint Studio view showing all 6 crisp System Topology cards **plus** the readable emerald-green Mermaid architecture source tab (`architecture_apis.png`). No fake diagram invented; website code not modified. | **FIXED LOCALLY** |
| **E — Fallback Badge Overlap** | Scene 03 | `REAL OUTPUT · FALLBACK ENGINE` tag (`tx = FRAME_X + FRAME_W - 318, ty = FRAME_Y + 22`) intersected the top-right teal corner bracket (`y0 = FRAME_Y + 18`). | Repositioned badge cleanly inward (`tx = FRAME_X + FRAME_W - bw - 48, ty = FRAME_Y + 46`) with `≥ 28px` clearance on both bracket legs. | **FIXED LOCALLY** |
| **Audio Loudness** | All | Soundtrack measured `-11.8 LUFS` integrated (`~2–4 dB` louder than calm ambient web playback). | Attenuated a copy (`commercial_audio_remed.wav`) by `-3.2 dB` (preserving original WAV untouched). Final master measures **`-15.0 LUFS`**, **`-4.7 dBTP`**. | **FIXED LOCALLY** |
| **Bonus — Roadmap Title** | Scene 07 | Original `/idea` form saved without a separate title field, causing `Untitled Idea` in Phase 1 heading. | Created the disposable idea via the real API with explicit title `PulseGrid Field Ops`, producing clean `Phase 1: PulseGrid Field Ops Foundation & Core Architecture`. | **FIXED LOCALLY** |

---

## 2. Isolated Capture Environment & Cleanup

- Temporary FastAPI (`127.0.0.1:8000`, `APP_ENV=test` with ephemeral random `CLERK_JWT_TEST_SECRET`).
- Temporary Next.js dev server (`next dev -p 3001`).
- Disposable isolated user `user_demo_commercial_remed` in local PostgreSQL (`localhost:5432/ideagpt`).
- Zero production/preview databases, keys, or customer data accessed.
- **Cleanup verified:** Disposable user and all associated records deleted from local PostgreSQL, both temporary servers stopped, and ephemeral JWT secret file deleted.

---

## 3. Scene-by-Scene Changes (v1 → v2)

| Scene | Time | v2 Source | Key Change |
|---|---:|---|---|
| 01 — Opening | `0.0–3.0s` | Branded canvas | Unchanged calm dark editorial opening |
| 02 — Workspace | `3.0–7.0s` | `workspace.png` (clean) | Cursor-free source + single vector pointer + unclipped sidebar |
| 03 — Evaluation | `7.0–12.0s` | `evaluation.png` (clean) | Unclipped sidebar + badge cleanly offset inside bracket |
| 04 — SWOT & Risk | `12.0–17.0s` | `swot.png` → `risk.png` (clean) | Unclipped sidebar + cursor-free + pill strip |
| 05 — Strategic Recs | `17.0–21.0s` | `recommendations.png` (clean) | **Expanded `AI Recommendations` + `Risk Matrix` fully visible** |
| 06 — Architecture | `21.0–26.5s` | `architecture_apis.png` (clean) | **6 topology cards + readable Mermaid source** (no blank boxes) |
| 07 — Roadmap | `26.5–32.0s` | `roadmap.png` (clean) | **`PulseGrid Field Ops` title + single vector pointer + no toast** |
| 08 — Closing | `32.0–36.0s` | Branded canvas | Unchanged closing CTA + smooth fade-out |

---

## 4. Remaining Limitations

- **Mermaid visual rendering in app:** The underlying `MermaidViewer.tsx` + `sanitizeSvg()` `<foreignObject>` mismatch still exists in the website codebase (out of scope for this video-only remediation; should be tracked as a separate frontend bug fix).
- **Deterministic fallback engine:** Scene 03 honestly displays IdeaGPT's `deterministic-engine-v2.6` fallback banner and `REAL OUTPUT · FALLBACK ENGINE` tag.
- **Still-frame animation:** Scenes 02–07 animate native `1920 × 1080` authentic screenshots to preserve razor-sharp UI typography without compression smear.
- **Subjective audio listening:** `NOT VERIFIED` by a human ear; automated loudness metering (`ebur128`) verified.
