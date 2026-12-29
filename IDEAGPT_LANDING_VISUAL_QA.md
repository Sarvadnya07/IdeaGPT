# IdeaGPT Landing Visual QA Report

**Date:** 2026-12-26
**Tooling:** Headless Chromium via Playwright (chromium-1260 installed locally), Tailwind v4 + React production components rendered through a temporary Vite harness in the OS temp folder.

## Why a Harness Was Used — BLOCKED (full runtime)
- Running `pnpm --filter web start` locally without Clerk keys returns HTTP 500 (`Missing publishableKey` / `Missing secretKey`). The only local `.env` (original working tree) contains placeholder Clerk values (`CLERK_SECRET_KEY` length 0, publishable key length 19).
- Using the public publishable key from the live site alone redirects to Clerk's dev handshake and then fails with `secret-key-invalid` because no valid secret is available.
- Therefore the real Next.js + Clerk route could not be visually loaded locally. The harness imports the actual `apps/web/app/page.tsx` and landing components, compiles Tailwind v4 + `landing.css`, and shims `<Show>` as signed-out and `next/link` as `<a>`. It does not test Clerk-provider behaviour or Next routing.

## Screenshots Captured — VERIFIED (harness)
All under `docs/landing-qa/`:
- `desktop-1440x900-hero.png`, `desktop-1440x900-full.png`
- `laptop-1280x800-hero.png`, `laptop-1280x800-full.png`
- `tablet-768x1024-hero.png`, `tablet-768x1024-full.png`
- `mobile-390x844-hero.png`, `mobile-390x844-full.png`, `mobile-390x844-menu.png`
- `qa-results.json` (metrics, interactions, console errors)

## Visual Inspection Notes — VERIFIED from screenshots
- **Hero (desktop):** Left column shows eyebrow pill, large headline with white "Transform Ideas Into" and teal→cyan→blue gradient "Structured Decisions.", body copy, CTA pair, taxonomy badges. Right column shows the "IDEAGPT IN ACTION" framed panel with honest placeholder and 7-step checklist. Matches the approved hero structure from the brief.
- **Palette:** Consistent dark navy surfaces with teal/cyan/blue accents. No white sections, no violet/purple accents.
- **Trust section:** Two-column layout; pipeline visualization on left, five strength cards on right with first card spanning two columns (no fabricated proof claims).
- **Features:** Bento grid with eight distinct previews; no repeated identical card grid. Illustrative previews are labeled "Demo"/"illustrative".
- **How It Works:** Connected timeline with numbered nodes; 3 columns desktop, 2 tablet, vertical mobile line.
- **Product Showcase:** 4-tab dashboard preview; each tab shows a distinct panel. Clearly labeled "Illustrative preview".
- **Use Cases:** Editorial three-column rows (audience / headline / value + link).
- **Pricing:** Three cards from `getPlans()`; Pro raised with "Recommended" pill and gradient border/glow. Prices $0 / $49 / $299 match config.
- **FAQ & Final CTA:** Accordion with first item open; final CTA uses exact requested copy with restrained gradient background.
- **Footer:** Four link columns + brand block, legible on desktop and mobile.
- **Mobile:** Header shows logo, Get Started, hamburger. Menu screenshot shows full navigation and auth actions. No clipped text or horizontal scroll.

## Console / Runtime Checks — VERIFIED (harness)
- No uncaught page errors (`pageErrors` empty) at all four viewports.
- No console errors at laptop/tablet/mobile. Desktop had one 404 console error, caused by the harness page lacking `/favicon.ico`; not a landing component error.
- Showcase tabs and FAQ interactions verified (see Responsive Audit).
- No hydration errors observed in harness (client-only React render; real Next hydration remains **NOT VERIFIED** locally).

## Stitch Reference Comparison — NOT VERIFIED
- Approved Stitch project and the uploaded hero screenshot were not accessible in this session. Comparison was against the written brief only. A side-by-side check against the Stitch file and screenshot is still required once credentials/attachment are available.

## Outstanding Visual Items
- Replace the honest demo placeholder with a genuine workspace recording (BLOCKED: asset missing).
- Verify real Next.js + Clerk signed-in and signed-out rendering in an environment with valid Clerk keys (BLOCKED locally).
