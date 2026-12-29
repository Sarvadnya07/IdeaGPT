# IdeaGPT Landing Page Design Audit

**Date:** 2026-12-26
**Worktree:** `C:/Users/ASUS/ideagpt-landing-redesign` (branch `feat/landing-page-redesign`, clean from `origin/main` @ `659d6c6`)

## 1. Current Design Problems
- **Visual fragmentation:** `apps/web/app/page.tsx` (604 lines, monolithic client component) mixes cyan, teal, blue, emerald, amber, purple, red, and yellow badges with heavy neon glow shadows and 3 large blurred background orbs.
- **Cluttered hierarchy:** Top announcement banner pushes the hero down; hero uses a cramped 2-column layout with small gradient display text and an abstract glowing node graphic displaying unlabeled numbers (`94%`, `128 Sources`, `Live Analysis`) that can read as real metrics rather than illustrative data.
- **Missing commercial SaaS sections:** No real pricing preview synced to `apps/web/lib/pricing-config.ts`, no editorial "How it works" flow, no tabbed product showcase, no use-cases section, no FAQ accordion.
- **Template feel:** Isometric glowing cube and multi-color icon boxes read like a generic AI startup template rather than a restrained, high-trust dark editorial product.

## 2. Existing Reusable Assets & Constraints
- **Font:** `Plus_Jakarta_Sans` (`--font-sans`) already loaded in `apps/web/app/layout.tsx`.
- **Motion:** `framer-motion` `^13.3.0` already installed; wrap page in `<MotionConfig reducedMotion="user">`.
- **Auth:** Clerk `<Show when="signed-out" />` and `<Show when="signed-in" />` — **must preserve**.
- **Pricing source of truth:** `apps/web/lib/pricing-config.ts` (`getPlans()`: `Starter $0`, `Pro $49`, `Business $299`, BYOK, no live billing/payment processing).
- **Verified routes on `origin/main`:** `/`, `/sign-in`, `/sign-up`, `/dashboard`, `/ai-analysis`, `/architecture`, `/compare`, `/prd-generator`, `/pitch-deck`, `/reports`, `/roadmap`, `/settings`, `/strategy-lab`, `/tech-stack`, `/github-lab`, `/about`, `/api-docs`, `/changelog`, `/docs`, `/faq`, `/pricing`, `/privacy`, `/security`, `/terms`.
- **Scope boundary:** Do not modify `apps/web/app/layout.tsx`, `apps/web/app/globals.css`, authenticated dashboard pages, backend, DB, Clerk/CSP, or other worktrees.

## 3. Proposed Design Tokens (Scoped to Landing Page)
| Token | Value | Usage |
|---|---|---|
| Background | `#080808` | Page canvas |
| Surface | `#111111` / `#141414` | Cards, panels, preview frames |
| Border | `rgba(255,255,255,0.08)` | Hairline dividers (hover `0.16`) |
| Primary text | `#F5F5F5` | Headlines, titles |
| Secondary text | `#A3A3A3` | Body copy, descriptions |
| Muted text | `#737373` | Captions, mono metadata |
| Accent | `#B78AFF` | Primary CTAs, active states, diagram nodes |
| Accent hover | `#C8A6FF` | Primary CTA hover |
| Accent tint | `rgba(183,138,255,0.12)` | Subtle selected node / badge fill |

## 4. Proposed Architecture (Sections A–K)
- **A. `LandingHeader.tsx`:** Sticky single-row dark nav (`IdeaGPT`, Product, Features, How it works, Pricing, Docs, Sign in, Get started) + accessible mobile drawer.
- **B–C. Hero + `HeroWorkflowViz.tsx`:** Centered oversized lightweight headline + concise supporting copy + violet primary CTA + quiet secondary CTA + interactive, clearly-labeled **Illustrative** workflow visualization (`Idea → AI Evaluation → Market Analysis → SWOT → Recommendations → Roadmap`).
- **D. `LandingTrustAndCredibility.tsx`:** Monochrome engineering & transparency strip + privacy/BYOK/architecture principles (**zero fabricated logos, testimonials, names, or ratings**).
- **E. `LandingFeatureCards.tsx`:** 4 minimalist dark cards with bespoke technical SVG line-art illustrations.
- **F. `LandingHowItWorks.tsx`:** Editorial 5-step connected timeline.
- **G. `LandingProductShowcase.tsx`:** Interactive tabbed preview of real workspace outputs (Evaluation, SWOT & Risks, Architecture, Roadmap) clearly marked illustrative.
- **H. `LandingUseCases.tsx`:** Concise audience grid (Founders, Indie Developers, Product Managers, Student Entrepreneurs, Early-Stage Teams).
- **I. `LandingPricingPreview.tsx`:** Config-driven cards from `getPlans()` (`@/lib/pricing-config`) linking to `/pricing` and `/sign-up`.
- **J. `LandingFaqAndCta.tsx`:** Accessible FAQ accordion + restrained final CTA band.
- **K. `LandingFooter.tsx`:** Multi-column footer using only verified routes.

## 5. Files Expected to Change
- `apps/web/app/page.tsx`
- `apps/web/components/landing/LandingHeader.tsx`
- `apps/web/components/landing/HeroWorkflowViz.tsx` (new)
- `apps/web/components/landing/LandingTrustAndCredibility.tsx` (new)
- `apps/web/components/landing/LandingFeatureCards.tsx` (new)
- `apps/web/components/landing/LandingHowItWorks.tsx` (new)
- `apps/web/components/landing/LandingProductShowcase.tsx` (new)
- `apps/web/components/landing/LandingUseCases.tsx` (new)
- `apps/web/components/landing/LandingPricingPreview.tsx` (new)
- `apps/web/components/landing/LandingFaqAndCta.tsx` (new)
- `apps/web/components/landing/LandingFooter.tsx` (new)
- `apps/web/components/landing/index.ts`
