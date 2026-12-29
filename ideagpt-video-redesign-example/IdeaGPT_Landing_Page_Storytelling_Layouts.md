# IdeaGPT — Landing-Page Storytelling Layout Examples

Reference inspiration: **Notion's product-storytelling approach** (pairing crisp product visuals with concise, calm explanatory copy beside or below the video — so the story reads clearly even when muted or paused).  
**Status:** Design specification / examples only — no existing landing-page components were modified for this redesign example.

---

## Layout 1 — Text Beside Video *(Hero / Primary Feature Moment)*

Best for introducing the product or a single high-signal workflow.

```text
┌────────────────────────────────────────────────────────────────────┐
│  [01 · EVALUATION]                  ┌───────────────────────────┐  │
│                                     │                           │  │
│  Evaluate your idea                 │   <video                  │  │
│  before you build.                  │     src="...preview.mp4"  │  │
│                                     │     muted loop playsInline│  │
│  Understand viability, strengths,   │     aspect-video />       │  │
│  and challenges before committing   │                           │  │
│  engineering time.                  └───────────────────────────┘  │
│                                                                    │
│  [Open Workspace →]  [Watch 40s Story]                             │
└────────────────────────────────────────────────────────────────────┘
```

**Why it works:** Side copy never competes with the UI, remains accessible on screen readers, and tells the story even if `prefers-reduced-motion` shows the static poster.

---

## Layout 2 — Video Above, Captions Below *(Centered Showcase)*

Best for full-width walkthrough sections (`#in-action`).

```text
┌────────────────────────────────────────────────────────────────────┐
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │                                                              │  │
│  │              16:9 IdeaGPT Product Story Video                │  │
│  │                                                              │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                    │
│  01 · Evaluate     02 · SWOT & Risk     03 · Blueprint   04 · Plan │
│  ────────────────────────────────────────────────────────────────  │
│  Turn insights into a technical blueprint.                         │
│  Move from early analysis toward structured system topology and    │
│  readable Mermaid architecture source.                             │
└────────────────────────────────────────────────────────────────────┘
```

**Why it works:** Gives maximum pixel area to crisp dashboard text while keeping explanatory captions cleanly outside the video frame.

---

## Layout 3 — Alternating Editorial Sections *(Deep Product Tour)*

Matches the exact visual cadence used inside `IdeaGPT_Product_Story_Example.mp4`:

1. **Row 1 (Text Left · Video Right):** *Meet IdeaGPT.* — Workspace overview.
2. **Row 2 (Video Left · Text Right):** *Start with your idea.* — Structured problem, solution, audience, and business model intake.
3. **Row 3 (Text Left · Video Right):** *Evaluate before you build.* — 7-dimension scoring + transparent fallback disclosure.
4. **Row 4 (Video Left · Text Right):** *See the bigger picture.* — SWOT analysis, risk matrix, and prioritized action items.
5. **Row 5 (Text Left · Video Right):** *Turn insights into a blueprint.* — System topology cards and Mermaid architecture source.
6. **Row 6 (Video Left · Text Right):** *From idea to execution.* — Phased roadmap and trackable milestones.

**Accessibility & Reduced Motion:**
- Provide `IdeaGPT_Product_Story_Captions.srt` as a `<track kind="subtitles">` on the modal `<video>`.
- Keep controls (`Play/Pause`, `Mute`, `Fullscreen`) keyboard accessible outside the UI frame.
- Render `IdeaGPT_Product_Story_Poster.webp` when `prefers-reduced-motion: reduce` is active.
