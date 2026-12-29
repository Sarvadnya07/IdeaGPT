# IdeaGPT Landing Responsive & Accessibility Audit

**Date:** 2026-12-26
**Method:** Rendered the rebuilt landing page in headless Chromium (Playwright) at four viewports through a temporary local Vite harness (same landing components + Tailwind build, signed-out Clerk shim). See Visual QA report for why the full Next+Clerk runtime was blocked locally.

## Viewport Results — VERIFIED (rendered)
| Viewport | Page status | Horizontal overflow | Layout behaviour |
|---|---:|---|---|
| Desktop 1440×900 | 200 | None (`scrollWidth 1440 == clientWidth 1440`) | Two-column hero (6/6), 12-col feature bento, 3-col workflow, tabbed showcase, editorial use-case rows, 3-col pricing with raised Pro card, 2-col FAQ, 4-col footer |
| Laptop 1280×800 | 200 | None (`1280 == 1280`) | Same structure with 32px gutters; header remains single row; no crowding |
| Tablet 768×1024 | 200 | None (`768 == 768`) | Hero stacks vertically; feature bento collapses to single column; workflow becomes 2 columns with horizontal connector; showcase tabs stay on one line; pricing stacks |
| Mobile 390×844 | 200 | None (`390 == 390`) | Header collapses to logo + Get Started + hamburger; hero stacks with demo container below taxonomy; feature cards single column; workflow becomes vertical timeline; showcase tabs wrap; pricing stacked; footer 2-col link grid |

Rendered metrics were captured in `docs/landing-qa/qa-results.json`.

## Interaction Checks — VERIFIED (harness)
- Showcase tabs: clicking Evaluation, SWOT & Risks, Architecture, Roadmap sets `aria-selected="true"` on the clicked tab and shows the matching panel.
- FAQ accordion: opening question 2 sets its `aria-expanded="true"` and collapses question 1.
- Mobile menu: opens with 8 links visible, closes on Escape.
- Mobile menu button is hidden at desktop width.

## Accessibility Measures (implemented)
- Landmarks: `<header>`, `<nav aria-label>`, `<main>`, `<section aria-labelledby>`, `<footer>`.
- Heading order: one `<h1>` in hero; `<h2>` for each section; `<h3>` for cards/FAQ questions.
- Controls: tabs use `role="tablist"/"tab"/"tabpanel"`, `aria-selected`, `aria-controls`, `aria-labelledby`; FAQ buttons use `aria-expanded`/`aria-controls`; mobile menu uses `aria-expanded`/`aria-controls` and Escape dismissal.
- Focus: scoped `:focus-visible` outline `2px solid #00E5FF` with offset for all links/buttons.
- Motion: `prefers-reduced-motion` rule disables animations/transitions and card hover translation.
- Media: placeholder uses text + icons; decorative visuals marked `aria-hidden`; charts/diagrams have `role="img"` + `aria-label` where meaningful.
- Contrast (estimated from palette): `#F8FAFC` on `#080B12` ≈ 18.9:1; `#A3B0C2` on `#080B12` ≈ 8.4:1; `#041016` on teal/cyan gradient ≈ >10:1; muted `#718096` on `#080B12` ≈ 4.6:1 (used for metadata/captions only). 
- **NOT VERIFIED:** automated axe/WCAG scan and screen-reader pass were not run.

## Touch Targets
- Primary/secondary buttons: 44px minimum height. Nav links: 40–44px tall hit areas. Mobile menu button 40×40px. Some small inline text links (footer, "Read the full FAQ") are below 44px height; acceptable for inline links but noted.

## Remaining Findings
- Mobile showcase tab bar wraps "Roadmap" to a second line at 390px. Functional and readable; small polish item.
- Desktop hero has deliberate generous whitespace between left copy and demo container; matches screenshot layout intent.
- No horizontal scroll at any tested viewport.
