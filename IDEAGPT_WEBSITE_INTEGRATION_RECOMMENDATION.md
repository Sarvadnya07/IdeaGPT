# IdeaGPT — Website Integration Recommendation

**Date:** 2026-12-29  
**Status:** Recommendation Only — **No website files were modified.**

---

## 1. Recommended Asset Mapping

| Landing Page Slot | Recommended Asset | Reason |
|---|---|---|
| **Inline autoplaying preview** (`#in-action`) | `/media/IdeaGPT_Product_Highlight.mp4` (`14.0s`, `2.68 MB`) | Fast `+faststart` streaming, crisp 1080p, all 6 core capabilities in 14 seconds, muted looping friendly. |
| **Full Demo Modal** (*Watch Full Demo*) | `/media/IdeaGPT_Product_Commercial_Web.mp4` (`36.0s`, `4.72 MB`) | Half the size of the master (`8.83 MB`), `+faststart` enabled, full 8-scene narrative + `-15.0 LUFS` soundtrack. |
| **Poster / Reduced-Motion Fallback** | `/media/IdeaGPT_Product_Commercial_Poster.webp` (`84 KB`) | Sharp branded 1080p frame matching the commercial palette and evaluation screen. |
| **Archival Master (not served on web)** | `IdeaGPT_Premium_Product_Commercial.mp4` (`8.83 MB`) | Keep for YouTube, Product Hunt, investor decks, or future re-encodes. |

## 2. Compatibility with Existing `ProductDemonstration.tsx`

The current `apps/web/components/landing/ProductDemonstration.tsx` already supports:
- Muted looping inline MP4 preview with `poster` and `preload="metadata"`.
- Accessible Pause/Play preview toggle (`aria-pressed`, `aria-label`).
- `useReducedMotion()` static WebP poster fallback.
- Modal full-demo MP4 player with native `controls`, `playsInline`, and Escape-to-close.
- `proxy.ts` static-asset exclusion already includes `mp4|webm` (verified earlier).

Only the three source constants (`HIGHLIGHT_MP4_SRC`, `HIGHLIGHT_POSTER_SRC`, `FULL_DEMO_MP4_SRC`) and short copy strings (e.g., `"14s Highlight"` / `"36s Commercial"`) would need updating in a future approved task.

## 3. Performance & Accessibility Checklist (for Integration Gate)

- Keep `muted` + `loop` + `playsInline` on the inline preview so browsers allow silent autoplay.
- Keep `preload="metadata"` on the inline preview and `preload="none"` or `preload="metadata"` on the modal video so the `4.72 MB` web commercial only downloads when opened.
- Allow users to unmute audio cleanly inside the modal (`controls` already provides mute/volume).
- Verify `prefers-reduced-motion: reduce` continues rendering `/media/IdeaGPT_Product_Commercial_Poster.webp`.
- Verify `1440×900`, `1280×800`, `768×1024`, and `390×844` have zero horizontal overflow.

## 4. Risks / Separate Follow-Ups

- **Unrelated frontend bug:** `MermaidViewer.tsx` + `sanitizeSvg()` strips `<foreignObject>` labels in Blueprint Studio; track separately so live Mermaid diagrams display text labels without switching to the `Source` tab.
- **Human audio check:** Listen once to `IdeaGPT_Product_Commercial_Web.mp4` on laptop speakers and headphones before publishing.
