# IdeaGPT — Final Commercial Acceptance Audit Report

**Date:** 2026-12-29  
**Audit Type:** Read-Only Independent Acceptance Audit  
**Changes Made to Deliverables / Website / Git:** None (audit report only)

---

## 1. File Verification

**Status:** `VERIFIED`

All five expected files exist, are readable, and have distinct SHA-256 hashes (confirming master, web export, and highlight are genuinely separate encodes):

| Deliverable | Bytes | Size (MB) | SHA-256 (prefix) | Status |
|---|---:|---:|---|---|
| `apps/web/public/media/IdeaGPT_Premium_Product_Commercial.mp4` | `10,266,173` | `9.79` | `E6DBEBD5290B374E` | `VERIFIED` |
| `apps/web/public/media/IdeaGPT_Product_Commercial_Web.mp4` | `5,090,412` | `4.85` | `D2740140913381DD` | `VERIFIED` |
| `apps/web/public/media/IdeaGPT_Product_Highlight.mp4` | `3,051,350` | `2.91` | `97E889A283795E5E` | `VERIFIED` |
| `apps/web/public/media/IdeaGPT_Product_Commercial_Poster.webp` | `86,172` | `0.08` | `A6125BCDC19D1528` | `VERIFIED` |
| `IDEAGPT_PREMIUM_VIDEO_PRODUCTION_REPORT.md` | `8,329` | `0.01` | `1DDA6CC42F15A428` | `VERIFIED` |

### Technical Metadata (`ffprobe`)

| Metric | Master Commercial | Web Export | Highlight | Poster |
|---|---|---|---|---|
| Container | `isom` / `mp4` | `isom` / `mp4` | `isom` / `mp4` | `webp_pipe` |
| Video Codec / Profile | `h264` (`High`) | `h264` (`High`) | `h264` (`High`) | `webp` |
| Resolution | `1920 × 1080` | `1920 × 1080` | `1920 × 1080` | `1920 × 1080` |
| Frame Rate | `30/1` (`30 fps`) | `30/1` (`30 fps`) | `30/1` (`30 fps`) | static |
| Duration | `36.000s` | `36.010s` | `14.000s` | — |
| Video Frames | `1,080` | `1,080` | `420` | `1` |
| Pixel Format | `yuv420p` | `yuv420p` | `yuv420p` | `yuv420p` |
| Total Bitrate | `2,281 kbps` | `1,131 kbps` | `1,744 kbps` | — |
| Audio Codec | `aac` (`LC`) | `aac` (`LC`) | `aac` (`LC`) | — |
| Audio Sample Rate | `48,000 Hz` | `48,000 Hz` | `48,000 Hz` | — |
| Audio Channels | `2` (`stereo`) | `2` (`stereo`) | `2` (`stereo`) | — |
| Audio Bitrate | `254 kbps` | `131 kbps` | `130 kbps` | — |
| Encoder Tag | `Lavf61.7.100` | `Lavf61.7.100` | `Lavf61.7.100` | — |

---

## 2. Investigation of Previous Exit-Code-1 Failures

**Status:** `VERIFIED`

### A. Initial 36-Second Commercial Render
- **Failing Command:** `python render_commercial.py`
- **Exit Code:** `1`
- **Exact Error:** `ValueError: non-broadcastable output operand with shape (1080,1) doesn't match the broadcast shape (1080,1920)` at line 106 (`g += glow1 * 38 + glow2 * 22`).
- **Output Incomplete?** Yes — aborted during background canvas initialization before any frames were piped to FFmpeg.
- **Resolved by Rerun?** Yes — replaced in-place `+=` with explicit `r = r + ...`, `g = g + ...`, `b = b + ...`. Rerun (`task-267`) exited `0`, rendered `1,080 / 1,080` frames, and produced the verified `10,266,173`-byte master MP4.

### B. Multi-Deliverable Encoding & Technical QA (`task-273`)
- **Failing Command:** Inline PowerShell FFmpeg batch encoding Web + Highlight + Poster + `ffprobe` + QA.
- **Exit Code:** `1`
- **Exact Error:** In step `2) Encoding 14.0s Highlight MP4`, FFmpeg printed: `[out#0/mp4] Nothing was written into output file, because at least one of its streams received no packets.` Because `xfade` lacked uniform `fps=30,format=yuv420p` normalization on each trimmed segment, `IdeaGPT_Product_Highlight.mp4` was written as `0 bytes`, causing the subsequent `ffprobe` inside the same script to emit `moov atom not found`.
- **Output Incomplete?** Yes *during `task-273`* for `IdeaGPT_Product_Highlight.mp4` only. Master, Web, and Poster succeeded inside `task-273`.
- **Resolved by Rerun?** Yes — `IdeaGPT_Product_Highlight.mp4` was re-encoded separately with `fps=30,format=yuv420p` on every trimmed input. That command exited `0`, and this independent audit confirms `3,051,350 bytes`, `420` frames, `14.000s`, valid `h264` + `aac` streams, and distinct SHA-256 `97E889A283795E5E`.

---

## 3. Full-Video Visual Inspection (Native `1920 × 1080` Stills + Highlight Sheet)

**Status:** `FAILED` (minor/medium visual polish defects found at native resolution)

| Check | Status | Evidence |
|---|---|---|
| Scene order matches narrative | `PASSED` | Verified across master (`8` scenes) and highlight (`6` scenes): Opening → Workspace → Evaluation → SWOT/Risk → Strategic Recs → Architecture → Roadmap → Closing. |
| Header labels match underlying screens | `PASSED` | All 8 scene headers match the actual UI (unlike the uploaded video's misaligned labels). |
| No black frames (`blackdetect`) | `PASSED` | `0` black frames (`d=0.05, pix_th=0.08`) in both master and highlight. |
| No clipped/overlapping header typography | `PASSED` | Eyebrow, headline, subline, and pill strip sit cleanly in the top editorial band with generous margin. |
| Sidebar framing / zoom crop | `FAILED` | Setting `center_x = 0.52–0.53` during zoom crops the left edge of the app sidebar in Scenes 03–07 (`"IDEA GPT"` clipped to `"DEA GPT"`, `"Workspace"` clipped to `"ORKSPACE"` / `"PACE"`, `"Blueprint Studio"` clipped to `"ueprint Studio"`). |
| Single clean cursor | `FAILED` | The source recording already contains a baked-in cyan circle recording indicator. Adding the post-production white arrow pointer in Scenes 02 and 07 produces **two visible cursors simultaneously** (seen in `m_roadmap.png`). The static cyan ring also remains visible in Scenes 03–06. |
| Strategic Recommendations content visibility | `FAILED` | In Scene 05 (`m_risk_rec.png`), the `Risk Matrix` is clearly visible and expanded, but the `AI Recommendations` accordion at the bottom edge of the frame is **collapsed**, so the actual recommendation text is not shown. |
| Corner badge / bracket clearance | `FAILED` | In Scene 03 (`m_eval.png`), the `REAL OUTPUT · FALLBACK ENGINE` pill slightly overlaps the top-right teal corner bracket. |
| Mermaid diagram legibility in Blueprint Studio | `FAILED` | In Scene 06 (`m_arch.png`), the inner rectangles of the Mermaid diagram appear dark/empty without visible labels (inherited from the original recording). |
| Roadmap heading wording | `PASSED` (source-faithful) | Shows `Phase 1: Untitled Idea Foundation & Core Architecture` truthfully matching the original recorded screen, though less polished for marketing. |
| No frozen frames from corruption | `NOT VERIFIED` (intentional still-frame animation) | By design, Scenes 02–07 animate high-resolution source stills rather than continuous raw video; there is no unintended decode freeze. |

---

## 4. Motion & Typography

**Status:** `PASSED` (with polish recommendations)

- Consistent `Segoe UI` + `Consolas` hierarchy, crisp contrast (`#F8FAFC` on `#070A10`–`#0B0E15`), restrained teal `#00C29A` / cyan `#00E5FF` accents.
- Smooth cubic ease-out typography entrances, subtle ambient grid and low-opacity drifting motes, hairline progress rail, and calm `0.45s` transitions.
- Custom vector pointer styling itself looks crisp and modern; it only loses polish because the original recording's cyan circle cursor is still visible underneath.

---

## 5. Audio Inspection (`ebur128` + `silencedetect`)

**Status:** `PASSED` (with loudness caveat)

| File | Integrated Loudness (`I`) | Loudness Range (`LRA`) | True Peak | Silence Gaps (`≥0.5s, <-50dB`) |
|---|---:|---:|---:|---:|
| Master (`36.0s`) | **`-11.8 LUFS`** | `1.7 LU` (`-12.6` to `-10.9`) | **`-1.5 dBFS`** | `0` |
| Web (`36.01s`) | **`-11.8 LUFS`** | `1.7 LU` | **`-1.5 dBFS`** | — |
| Highlight (`14.0s`) | **`-11.9 LUFS`** | `2.2 LU` | **`-1.6 dBFS`** | `0` |

- **No clipping:** True peak safely below `0 dBFS` (`-1.5 dBTP`).
- **No abrupt silence gaps or dropouts.**
- **Caveat:** `-11.8 LUFS` is **~2.2 to 4.2 dB louder** than typical web streaming (`-14 LUFS`) or restrained ambient product-demo beds (`-16 LUFS`). Consider lowering overall mix gain by `3–4 dB` during remediation.
- **Subjective listening:** `NOT VERIFIED` directly (automated acoustic metering only; human listening review recommended before final publish).

---

## 6. Authenticity & Product Accuracy

**Status:** `VERIFIED`

- Every application interface shown originates strictly from the authentic local IdeaGPT recording (`apps/web/public/media/ideagpt-product-demo.mp4`).
- The `deterministic-engine-v2.6` fallback banner inside IdeaGPT remains clearly visible in Scene 03, reinforced by the `REAL OUTPUT · FALLBACK ENGINE` tag.
- No fake LLM claims, invented scores, customer logos, awards, or testimonials were added.

---

## 7. Independent Commercial Scores

| Dimension | Score | Evidence |
|---|---:|---|
| 1. Visual quality | **7.5 / 10** | Crisp `1920 × 1080` studio canvas, sharp UI cards, great palette; docked for left-sidebar zoom cropping and dual cursors. |
| 2. Typography | **8.5 / 10** | Clean hierarchy, legible headlines, zero overlap in header band; minor intersection between Scene 03 badge and corner bracket. |
| 3. Motion design | **8.0 / 10** | Smooth easing, restrained camera push-ins, clean pill sequence in Scene 04; docked for dual-cursor artifact in Scenes 02 & 07. |
| 4. Product clarity | **7.0 / 10** | Clear progression from idea to roadmap; docked because Scene 05's `AI Recommendations` accordion is collapsed and Scene 06's Mermaid diagram nodes look blank. |
| 5. Audio | **7.5 / 10** | Clean synthesized ambient music, zero clipping, zero gaps, balanced fade-in/out; `-11.8 LUFS` is slightly hot for background music and subjective listening is `NOT VERIFIED`. |
| 6. Commercial effectiveness | **7.5 / 10** | Strong opening and closing, immediate dark editorial SaaS polish; fixing the 4 visual items above will push it clearly above 9/10. |
| 7. Technical quality | **9.0 / 10** | Valid H.264/AAC specs, distinct verified exports, `+faststart`, `0` black frames, `0` clipping, clean `14.0s` highlight rerun. |

---

## 8. Defects & Recommended Remediation (for a future pass)

1. **Medium — Sidebar clipping (`center_x`):** Shift `center_x` from `0.52–0.53` back to `0.50` (or keep zoom at `1.00–1.03×`) so `"IDEA GPT"` and left sidebar labels remain completely unclipped.
2. **Medium — Dual cursors:** Either omit the post-production white arrow pointer on frames that already show the baked-in cyan ring, or re-record the source stills without the virtual cursor overlay.
3. **Medium — Collapsed `AI Recommendations` in Scene 05:** Capture a clean source frame with `AI Recommendations` expanded so Scene 05 actually displays recommendations rather than only the Risk Matrix.
4. **Low — Audio loudness (`-11.8 LUFS`):** Reduce soundtrack gain by ~`3–4 dB` (target `-14` to `-16 LUFS` integrated) for calmer web playback.
5. **Low — Scene 03 badge overlap:** Offset `REAL OUTPUT · FALLBACK ENGINE` tag `16–20px` inside the top-right corner bracket.
6. **Low — Source polish (optional):** Re-record Blueprint Studio after Mermaid text renders cleanly and provide an explicit idea title so the roadmap doesn't display `"Untitled Idea"`.

---

## 9. Remaining Risks

- Subjective audio listening review has not been performed by a human ear (`NOT VERIFIED`).
- Landing-page integration (`ProductDemonstration.tsx`) was intentionally **not** modified pending remediation or explicit acceptance of the limitations above.

---

## Final Acceptance Decision

**NOT APPROVED — REMEDIATION REQUIRED**

*Rationale:* While the technical exports, encoding integrity, authenticity, and overall creative direction are strong (`VERIFIED`/`PASSED`), native `1920 × 1080` inspection uncovered concrete visual polish defects — clipped left-sidebar text, dual visible cursors in Scenes 02 and 07, a collapsed `AI Recommendations` panel in Scene 05, minor badge/bracket overlap in Scene 03, and slightly hot `-11.8 LUFS` loudness — that should be resolved before promoting this commercial as the flagship video on the IdeaGPT landing page.
