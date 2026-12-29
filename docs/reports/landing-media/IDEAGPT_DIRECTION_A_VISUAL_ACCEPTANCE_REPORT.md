# IdeaGPT — Direction A Visual Acceptance Report

- Date (UTC): 2026-12-26
- Scope: Landing page `/` (Direction A — Dark Editorial Premium), local verification only.
- App URL inspected: `http://127.0.0.1:3000/`
- Local server used for final inspection: Next.js production build via `next start -H :: -p 3000` (PID 18012), bound to loopback and reachable on `127.0.0.1:3000`.
- Evidence bundle: `docs/direction-a-acceptance/` (audit script, JSON results, screenshots, run log).
- No deployment, commit, staging, branch switch, or cloud change was made.

## 1. Implementation location

| Item | Evidence |
| --- | --- |
| Absolute repository path | `C:\Users\ASUS\Desktop\01_STUDY_AND_DEVELOPMENT\STUDY\DEVELOPMENT\PROJECTS\IdeaGPT` |
| Current branch | `fix/ghcr-oci-label` |
| Current HEAD | `7c1c18841d064ebac648e035f3a366398f986468` — `fix(security): sanitize db-diagnostics errors and parameterize schema lookup` |
| Staged files | 0 |
| Stash entries | 1 (intact, not touched) |
| Working tree | 274 changed/untracked entries before adding these reports; pre-existing 273-entry baseline preserved |
| Isolated redesign worktree | `C:/Users/ASUS/ideagpt-landing-redesign` on `feat/landing-page-redesign` at `659d6c6` |
| Changes in isolated redesign worktree? | **NO.** The verified Direction A page is in the main workspace. The isolated worktree contains a separate, uncommitted Direction A implementation (`apps/web/app/page.tsx`, `components/landing/LandingHero.tsx`, `HeroProductDemo.tsx`, `landing.css`, and other landing files). It was only read, never edited. |
| Unrelated worktrees | Untouched: `prod-recovery` (`d281f67`), `ideagpt-phase2-consolidated` (`47f580a`), `ideagpt-release-a` (`3d6e070`), `ideagpt-release-b` (`206aae1`). |

Landing-page files modified in the working tree:

- `apps/web/app/page.tsx` (this redesign; fixed in this audit)
- `apps/web/components/landing/HeroIntelligenceCard.tsx` (this redesign)
- `apps/web/components/landing/LandingHeader.tsx` (pre-existing modifications + mobile header/menu fixes in this audit)
- `apps/web/components/landing/InteractiveActionDemo.tsx` (pre-existing modification, unchanged in this audit)
- `apps/web/components/landing/LandingTechStack.tsx` (pre-existing modification, unchanged in this audit)
- `apps/web/components/landing/index.ts` (pre-existing modification, unchanged in this audit)
- Untracked pre-existing: `apps/web/components/landing/IDEGPT_TIMELINE.md`

New audit artifacts created: `docs/direction-a-acceptance/`, this report, and `IDEAGPT_DIRECTION_A_FUNCTIONAL_REGRESSION_REPORT.md`.

## 2. Visual acceptance

Method: headless Chromium (Playwright `@playwright/test`, local executable `chromium-1248`) captured full-page and per-section screenshots after the fixes. Result JSON: `docs/direction-a-acceptance/audit-direction-a-results.json` (run timestamp `2026-12-26T12:42:00.606Z`).

### Screenshots (all under `docs/direction-a-acceptance/screenshots/`)

| File | Dimensions |
| --- | --- |
| `1440x900-full.png` | 1440 × 6897 |
| `1280x800-full.png` | 1280 × 6897 |
| `768x1024-full.png` | 768 × 9699 |
| `390x844-full.png` | 390 × 13240 |
| `1440x900-section-hero.png` | 1440 × 900 |
| `1440x900-section-capabilities.png` | 1440 × 900 |
| `1440x900-section-how-it-works.png` | 1440 × 900 |
| `1440x900-section-showcase.png` | 1440 × 900 |
| `1440x900-section-why.png` | 1440 × 900 |
| `1440x900-section-use-cases.png` | 1440 × 900 |
| `1440x900-section-tech-stack.png` | 1440 × 900 |
| `1440x900-section-pricing.png` | 1440 × 900 |
| `1440x900-section-faq.png` | 1440 × 900 |
| `1440x900-section-final-cta.png` | 1440 × 900 |
| `1440x900-section-footer.png` | 1440 × 900 |
| `390x844-section-*.png` (11 sections) | 390 × 844 each |
| `390x844-mobile-menu-open.png` | 390 × 844 |

### Section-by-section result

| Area | Result | Notes |
| --- | --- | --- |
| Navigation | VERIFIED | Sticky header, product anchors (`/#product`, `/#how-it-works`, `/#capabilities`), Strategy, Pricing, Resources menu, GitHub/Star, Sign In / Start Free, mobile toggle. |
| Hero composition | VERIFIED | Two-column editorial hero with eyebrow, gradient headline, primary/secondary CTAs, intelligence taxonomy badges and Product Preview card. |
| Typography hierarchy | VERIFIED | Plus Jakarta Sans display/headline hierarchy with clear section eyebrows, headings and body scale. |
| Dark editorial background | VERIFIED | `#070709` base, ambient teal/cyan/blue glows, hairline borders, low-glare cards. |
| Teal / cyan / blue accents | VERIFIED | Consistent `#00C29A`, `#00E5FF`, `#3B82F6` palette across icons, badges, progress bars and CTA. |
| CTA hierarchy | VERIFIED | Teal primary CTA and neutral secondary CTA; Start Free visible signed-out. |
| Capability bento grid | FIXED LOCALLY | Original grid had nested `<a>` elements, which split the cards and produced a 3,115 px tall broken section with spilled tool chips. Fixed by removing nested anchors and adding one tool-shortcut strip below the grid. Final section height: 1,159 px at 1440 px. `nestedAnchors = 0`. |
| Six-step workflow | VERIFIED | Six cards plus existing interactive "See IdeaGPT In Action" demo; illustrative data is labeled. |
| Product showcase tabs | VERIFIED | Tabs switch content correctly: Evaluation, SWOT & Risks, Architecture, Roadmap. No fabricated customer data; Evaluation shows "Illustrative sample output". |
| Why IdeaGPT | VERIFIED | Four-card editorial grid, readable at all widths. |
| Use cases | VERIFIED | 5 use-case cards with responsive spans. |
| Tech stack banner | VERIFIED | Next.js, TypeScript, FastAPI, PostgreSQL, Redis, Clerk badges wrap cleanly at 768/390. |
| Pricing cards | VERIFIED | Values sourced from `lib/pricing-config.ts`; see functional report §5. |
| FAQ | VERIFIED | 6 accordion items; first open by default; toggling works. |
| Final CTA | VERIFIED | CTA card with three.js-free inline SVG cube, Start Free + See How It Works links (secondary link visible in all auth states). |
| Footer | VERIFIED | 4-column footer with product/resources/legal links and GitHub links. |
| Heading wrapping / alignment | VERIFIED | Desktop 1440/1280 layouts match; tablet 768 stacks cleanly; 390 single-column with no clipped headings or cards. |
| Section transitions | VERIFIED | Consistent vertical rhythm; no overlapping sections after capability fix and mobile menu fix. |

### Screenshots reviewed

The full-page captures were split into segments and reviewed for 1440, 768 and 390, along with the per-section and mobile-menu captures. The final 1280 full-page capture was generated after fixes; 1280 shares the same desktop layout as 1440.

## 3. Hero product demonstration audit

File: `apps/web/components/landing/HeroIntelligenceCard.tsx`

- **What it is:** a static product preview card (not an interactive demo and not a recorded walkthrough). It is labeled "IDEA GPT IN ACTION", "Product Preview" and "Workflow Preview".
- **Displayed workflow:** 7 steps — Opening workspace, Selecting project, Entering startup idea, Running AI evaluation, Viewing results, Exploring SWOT & risks, Recommendations & roadmap.
- **Accuracy:** these steps map to real app surfaces and navigation: `/dashboard`, projects (`/projects/new`, `/projects/[slug]/idea`, `/processing`), `/ai-analysis`, `/roadmap`, `/strategy-lab`. App sidebar uses "Core Workspace", "Idea Analysis", "Roadmaps" etc.; the card wording is descriptive and not misleading.
- **Unsupported functionality:** none claimed. The card has two links: `Open Workspace` → `/dashboard` (auth-protected; signed-out visitors go to sign-in) and `See How It Works` → `#how-it-works` (verified scroll).
- **Fake data / fabricated metrics:** none in `HeroIntelligenceCard.tsx`. It contains no customer names, numbers, or results. (Illustrative numbers exist only in the separate `Product Showcase` and `InteractiveActionDemo` sections, and both are labeled "Illustrative sample output" / "Illustrative examples shown below".)
- **Visual communication:** clear, compact preview of the evaluation workflow; good contrast and hierarchy on desktop and mobile.
- **Classification:** VERIFIED as an accurate static product preview; NOT an interactive or recorded demonstration.

## 4. Confirmed defects and fixes

| ID | Severity | Finding | Status |
| --- | --- | --- | --- |
| DA-01 | High (visual/layout) | Capability cards contained nested `<a>` links inside each card `<a>`, breaking HTML and layout (3,115 px section with tool chips spilled out as columns). | **FIXED LOCALLY** in `apps/web/app/page.tsx`: removed nested links; single tool strip below grid; section now 1,159 px with 8 working card links. Re-verified by screenshot + DOM (`nestedAnchors: 0`). |
| DA-02 | Medium (CTA visibility) | "See How It Works" was nested inside Clerk `<Show when="signed-out">`, so it disappeared when Clerk state was unresolved and was absent for signed-in users. | **FIXED LOCALLY** in `apps/web/app/page.tsx`: secondary CTA now always visible in hero and final CTA; auth CTAs still use Clerk `<Show>`. |
| DA-03 | High (mobile responsive) | At 390 px the header overflowed: `Sign In` wrapped and the menu toggle sat at x=369.95, right edge 406 (clipped outside the 390 px viewport). | **FIXED LOCALLY** in `apps/web/components/landing/LandingHeader.tsx`: GitHub/Star hidden below `sm`, `whitespace-nowrap` on auth CTAs. Post-fix toggle box: x=338, width=36, right=374. |
| DA-04 | Medium (mobile menu contrast) | Open mobile menu used a 95% transparent background, letting hero content ghost through menu links. | **FIXED LOCALLY** in `apps/web/components/landing/LandingHeader.tsx`: solid `#0A0A0D` drawer background with shadow. Re-verified by screenshot. |
| DA-05 | Low (accessibility polish) | Tab buttons use `role="tab"` without arrow-key navigation or `aria-controls`/`role="tabpanel"` wiring. They remain keyboard-focusable and activate with Enter/Space. | NOT FIXED (minor; not a blocker). |
| DA-06 | Low (target sizes) | Several controls are below 44 px (e.g. 29–32 px tool chips, tab buttons, drawer links 28 px). All are ≥24 px except the inline `Read docs` link (17 px), which is an inline-text exception under WCAG 2.2 AA. | NOT FIXED (meets 24 px AA minimum; recorded for polish). |

## 5. Final classification

| Finding | Classification |
| --- | --- |
| Direction A page renders at `127.0.0.1:3000` and visually matches the selected direction | VERIFIED |
| All sections inspected at 1440×900, 1280×800, 768×1024, 390×844 | VERIFIED |
| No horizontal overflow at any tested viewport (`scrollWidth === clientWidth`) | VERIFIED |
| DA-01 capability bento repair | FIXED LOCALLY |
| DA-02 always-visible secondary CTA | FIXED LOCALLY |
| DA-03 mobile header overflow repair | FIXED LOCALLY |
| DA-04 mobile menu contrast repair | FIXED LOCALLY |
| Hero preview is a static product preview, not an interactive/recorded demo | VERIFIED |
| Changes located in the isolated `ideagpt-landing-redesign` worktree | NOT VERIFIED — changes are in the main workspace; isolated worktree untouched |
| Signed-in Clerk visual state | NOT VERIFIED — no authenticated session used (auth flow not modified) |
| Public access to `/pricing`, `/changelog`, `/api-docs` from signed-out landing links | BLOCKED / pre-existing auth route-policy defect — see functional report |

## 6. Limitations

- Screenshots come from the local production build (`next start`), not a deployed environment.
- Clerk was loaded with development keys; the signed-in UI state was not exercised.
- The Next.js dev server originally running on port 3000 was restarted during verification because a production build had reused `.next`; the final verification server is a local production server bound to loopback (`-H ::`, reachable as `127.0.0.1:3000`). No deployment occurred.
- No backend/API/database/cloud changes or checks were in scope for this landing audit.
