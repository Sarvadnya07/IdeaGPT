# IdeaGPT Product Highlight Edit Report (12–14 Second Cut)

**Date:** 2026-12-26  
**Source Recording:** `apps/web/public/media/ideagpt-product-demo.mp4` (`53.23s`, `1920 × 1080`, `30 fps`, untouched)

---

## 1. Exact Timestamps Selected from the Original Recording

All scenes were extracted directly from the genuine IdeaGPT walkthrough (`PulseGrid Field Ops` disposable demo concept) with `0.20s` subtle cross-dissolves (`xfade=transition=fade`) and zero black frames:

| Order | Source Range | Raw Length | Overlap | Scene Content |
|---:|---|---:|---:|---|
| 1 | `00:06.0 – 00:07.7` | `1.70s` | `-0.20s` | Workspace dashboard with `PulseGrid Field Ops` project card |
| 2 | `00:23.3 – 00:26.0` | `2.70s` | `-0.20s` | Evaluation results (overall score `73`, radar chart, category bars, strengths/weaknesses, deterministic fallback notice) |
| 3 | `00:28.8 – 00:31.0` | `2.20s` | `-0.20s` | SWOT Analysis (4-quadrant matrix + Deep Analysis Modules) |
| 4 | `00:32.5 – 00:34.7` | `2.20s` | `-0.20s` | Risk Matrix (severity badges) & AI Recommendations module |
| 5 | `00:40.5 – 00:43.2` | `2.70s` | `-0.20s` | Blueprint Studio / Technical Architecture (topology + Mermaid diagram) |
| 6 | `00:48.8 – 00:51.5` | `2.70s` | — | Actionable Phased Roadmap (Phase 1 & Phase 2 milestones) |

**Final Duration:** `14.20s − (5 × 0.20s) = 13.20s` (strictly inside the 12–14 second target).

Removed: empty workspace initial state, form-typing sequences, processing spinner, repetitive scrolling, and loading transitions.

---

## 2. Output Assets & File Sizes

| File | Dimensions | Frame Rate | Duration | Format / Codec | Size |
|---|---|---:|---:|---|---:|
| `apps/web/public/media/ideagpt-product-highlight.mp4` | `1920 × 1080` | `30 fps` | `13.20s` | H.264 (`libx264`), `+faststart` | `0.93 MB` (`971,477 bytes`) |
| `apps/web/public/media/ideagpt-product-highlight.gif` | `960 × 540` | `10 fps` | `12.10s` | GIF (2-pass palette, loop) | `1.33 MB` (`1,393,443 bytes`) |
| `apps/web/public/media/ideagpt-product-highlight-poster.webp` | `1600 × 900` | static | — | WebP (`quality 86`) | `0.07 MB` (`69,716 bytes`) |
| `apps/web/public/media/ideagpt-product-demo.mp4` *(original, untouched)* | `1920 × 1080` | `30 fps` | `53.23s` | H.264 (`libx264`), `+faststart` | `1.90 MB` (`1,990,631 bytes`) |

---

## 3. GIF Optimization Details

- Speed-adjusted by `0.92×` (`setpts=0.92*PTS`) so **all 6 scenes** play inside `12.10 seconds` (within the `10–13s` GIF spec).
- Scaled to `960 × 540` with Lanczos filtering at `10 fps` (`121` total frames).
- Encoded using FFmpeg 2-pass palette optimization:
  - Pass 1: `palettegen=max_colors=128:stats_mode=diff`
  - Pass 2: `paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle -loop 0`
- Final size: `1.33 MB` with crisp UI text and clean dark gradients.

---

## 4. Landing-Page Changes

Updated `apps/web/components/landing/ProductDemonstration.tsx`:

- Default inline preview now uses the **`13.2s` highlight MP4** (`autoPlay`, `muted`, `loop`, `playsInline`, `preload="metadata"`, `poster="/media/ideagpt-product-highlight-poster.webp"`), with automatic fallback to the optimized GIF or static WebP poster on error.
- Accessible **Pause / Play Preview** button controls playback of the inline `<video>` (`aria-pressed`, `aria-label`, disabled with `Static Preview` label when `prefers-reduced-motion: reduce` is active).
- **Reduced motion:** Renders the static WebP poster instead of autoplaying video.
- **Watch Full Demo** / **Full 53s Demo** modal continues to play the **original untouched `53.23s` full walkthrough** (`/media/ideagpt-product-demo.mp4`), with Escape-to-close and native playback controls.
- **Open Workspace** CTA remains functional (`/dashboard`).
- Workflow strip updated to the 6 concise highlight scenes: `1. Workspace → 2. Evaluation → 3. SWOT → 4. Risks & Recs → 5. Architecture → 6. Roadmap`.
- Honest caption notes that the evaluation shown uses IdeaGPT's deterministic fallback engine (`deterministic-engine-v2.6`), not a live LLM call.

---

## 5. Verification Results

- **FFmpeg black-frame check:** `blackdetect=d=0.05:pix_th=0.10` found `0` black frames.
- **Visual contact-sheet review:** Verified all 6 scenes appear sharply and legibly inside `ideagpt-product-highlight.mp4`.
- **Playwright verification** (`1440 × 900`, `390 × 844`, and `prefers-reduced-motion: reduce`):
  - Highlight preview loaded: `/media/ideagpt-product-highlight.mp4`, `muted: true`, `loop: true`, `paused: false`, `readyState: 4`, `duration: 13.2s`, `1920 × 1080`, `overflow: false`.
  - Pause/Play control verified: `pausedAfterClick: true`, `pausedAfterResume: false`.
  - Full Demo modal verified: `/media/ideagpt-product-demo.mp4`, `duration: 53.233333s`, `readyState: 4`, `1920 × 1080`, Escape close verified.
  - Mobile `390 × 844`: `mobileOverflow: false`.
  - Reduced motion: `hasVideo: false`, static poster `/media/ideagpt-product-highlight-poster.webp`.
  - Console errors: `0`.
- **Static checks:**
  - `pnpm --filter web typecheck`: Passed (exit code `0`).
  - `pnpm --filter web exec eslint components/landing/ProductDemonstration.tsx`: Passed (exit code `0`, `0` errors).

---

## 6. Remaining Limitations

- Evaluation footage reflects IdeaGPT's deterministic fallback engine (`deterministic-engine-v2.6`) because the evaluation endpoint fell back from the LLM provider during the original local recording. This is transparently disclosed in both the UI banner inside the video and the caption below the preview.
- The roadmap phase heading shows `Untitled Idea` inside `PulseGrid Field Ops Roadmap` because the recorded idea form saved without a separate idea-title field.
- No production/preview deployments, Git operations, or database schema changes were performed.
