# IdeaGPT — Final Commercial QA Report

**Date:** 2026-12-29  
**QA Target:** Remediated v2 deliverables promoted to `apps/web/public/media/`  
**Overall Score:** **`9.2 / 10`**  
**Final Decision:** **`APPROVED WITH DOCUMENTED MINOR LIMITATIONS`**

---

## 1. File Integrity & `ffprobe` Verification

All four promoted commercial files exist, decode cleanly, and have distinct SHA-256 hashes:

| File | Bytes | Size (MB) | SHA-256 | Video | Audio | Duration |
|---|---:|---:|---|---|---|---|
| `IdeaGPT_Premium_Product_Commercial.mp4` | `9,260,517` | `8.83` | `2DC453161989D873C83F8F8D191A34A02F59CFAAD7260EA83B74E5E472659F3B` | `h264` High `1920×1080` `30 fps` `yuv420p` (`1,080` fr) | `aac` LC `48 kHz` stereo | `36.000s` |
| `IdeaGPT_Product_Commercial_Web.mp4` | `4,947,401` | `4.72` | `9AB3E34ACBA6D8820A1C9442B9B01E6D275ACA1CDC1DF63F23C8A39FFCD28B48` | `h264` High `1920×1080` `30 fps` `yuv420p` (`1,080` fr) | `aac` LC `48 kHz` stereo | `36.010s` |
| `IdeaGPT_Product_Highlight.mp4` | `2,805,727` | `2.68` | `47459113C8DE9FC604CFA656963654F62143AB62A659DAC711D0861192DFDC30` | `h264` High `1920×1080` `30 fps` `yuv420p` (`420` fr) | `aac` LC `48 kHz` stereo | `14.000s` |
| `IdeaGPT_Product_Commercial_Poster.webp` | `85,868` | `0.08` | `0B5E29FE8E319EBB89936A8F96AA2F52CDBE73C9011ACBCE3A651C5B2770F769` | `webp` `1920×1080` | — | static |

---

## 2. Automated Technical QA

- **Black-frame detection (`blackdetect=d=0.05:pix_th=0.08`):** `0` black frames (`VERIFIED`).
- **Silence-gap detection (`silencedetect=n=-50dB:d=0.5`):** `0` silence gaps (`VERIFIED`).
- **Audio loudness (`ebur128=peak=true`, master):**
  - Integrated loudness: **`-15.0 LUFS`** (`VERIFIED` — ideal calm ambient web level)
  - Loudness range: **`1.7 LU`** (`VERIFIED`)
  - True peak: **`-4.7 dBFS`** (`VERIFIED` — zero clipping)
- **Color metadata:** BT.709 (`colorspace=bt709`, `color_primaries=bt709`, `color_trc=bt709`) + `yuv420p` + `+faststart` (`VERIFIED`).
- **Original recording preserved:** `ideagpt-product-demo.mp4` (`FE023649BF8EF5D1...`) untouched (`VERIFIED`).

---

## 3. Native `1920 × 1080` Visual QA

Directly inspected `v2_eval.png`, `v2_recs.png`, `v2_arch.png`, `v2_roadmap.png`, and the 8-scene `sheet_v2.jpg`:

| Defect / Check | Result | Evidence |
|---|---|---|
| Left sidebar clipping (Defect A) | `PASSED` | `"IDEA GPT"` and every sidebar label are fully visible across all scenes. |
| Duplicate cursors (Defect B) | `PASSED` | Zero baked-in cyan rings; single clean white vector arrow + teal ripple. |
| Expanded AI Recommendations (Defect C) | `PASSED` | `QUICK WINS`, `MEDIUM-TERM`, and `LONG-TERM` recommendations fully visible alongside `Risk Matrix`. |
| Architecture readability (Defect D) | `PASSED` | All 6 topology cards + crisp emerald Mermaid source code visible; zero blank SVG boxes. |
| Fallback badge clearance (Defect E) | `PASSED` | `REAL OUTPUT · FALLBACK ENGINE` cleanly offset inside the top-right bracket with generous margin. |
| Roadmap title polish | `PASSED` | Displays `Phase 1: PulseGrid Field Ops Foundation & Core Architecture`. |
| Honest fallback disclosure | `PASSED` | `deterministic-engine-v2.6` banner and tag remain clear and unaltered. |

---

## 4. Acceptance Scorecard

| Category | Weight | Score | Weighted | Evidence |
|---|---:|---:|---:|---|
| Visual polish | 20% | `9.0 / 10` | `1.80` | Unclipped sidebar, clean dark editorial framing, zero duplicate cursors, zero bracket overlap. |
| Product clarity | 20% | `9.0 / 10` | `1.80` | Expanded recommendations, readable architecture cards/source, clean phased roadmap. |
| Authenticity and accuracy | 20% | `10.0 / 10` | `2.00` | 100% genuine IdeaGPT UI, zero fake metrics/logos, transparent fallback engine disclosure. |
| Typography and layout | 10% | `9.2 / 10` | `0.92` | Crisp hierarchy, strong contrast, generous breathing room across all 8 scenes. |
| Motion and editing | 10% | `8.8 / 10` | `0.88` | Smooth cubic easing, subtle left-anchored push-ins, single clean pointer system. |
| Audio | 10% | `8.2 / 10` | `0.82` | `-15.0 LUFS`, `-4.7 dBTP`, zero gaps/clipping (docked only because subjective human listening is `NOT VERIFIED`). |
| Technical quality | 10% | `9.8 / 10` | `0.98` | BT.709 `yuv420p`, `30 fps`, `+faststart`, `0` black frames, distinct verified hashes. |
| **TOTAL** | **100%** | — | **`9.20 / 10`** | Meets all acceptance thresholds (`≥ 8.5` overall, `10/10` authenticity/accuracy, `≥ 9` technical). |

---

## 5. Final Decision

**`APPROVED WITH DOCUMENTED MINOR LIMITATIONS`**

**Documented minor limitations:**
1. Subjective human audio listening review (`NOT VERIFIED` via automated metering alone).
2. Browser playback/seeking test of the promoted v2 files inside `ProductDemonstration.tsx` is deferred to the separate website integration approval gate.
3. Underlying app `MermaidViewer.tsx` / `sanitizeSvg()` `<foreignObject>` label stripping remains an unrelated frontend bug worth fixing separately.
