# Checkpoint B Baseline

## What I did this checkpoint

### 1. Design system plan
- Wrote CHECKPOINT_B_DESIGN_PLAN.md describing the token, typography, spacing, radius, elevation, iconography and motion strategy.
- Kept the existing brand colors (#00C29A, #00E5FF, #3B82F6).
- Decided on one token vocabulary for marketing and app surfaces, with two surface grades: cinematic landing page, functional app.

### 2. Token foundation
- Replaced apps/web/styles/tokens/*.ts with a single coherent set:
  - colors.ts: surface grades, gray ramp, brand accents, semantic accents, borders.
  - typography.ts: Plus Jakarta Sans face, size scale, weight, line height, tracking, practical scale classes.
  - spacing.ts: 4px grid spacing + scale map.
  - index.ts: one public export surface.

### 3. Reduced motion
- Added apps/web/hooks/useReducedMotion.ts.
- Updated landing HeroIntelligenceCard, LandingHeader, InteractiveActionDemo and LandingTechStack to respect reduced motion.

### 4. Shared component review
- Confirmed packages/ui already contains button, card, badge, input, logo, evidence-badge, ai-state plus utils.
- Confirmed the app already has rich decision, research, strategy, execution and ops components.

### 5. Pricing configuration
- Added apps/web/lib/pricing-config.ts with Starter, Pro, Business definitions, limits, features and entitlement helpers.
- This is a configuration-only layer. It does not create, upgrade or downgrade real subscriptions.

### 6. New public pages
- Created /pricing, /faq, /api-docs and /changelog.
- Used the same public footer and header pattern as the landing page.
- Pricing reflects current product capabilities and clearly states that paid plans describe the intended surface until billing is live.
- API docs describe real auth, provider routing, evidence taxonomy and key API concept areas.
- Changelog includes only real current-state entries and a genuine way to suggest changes.

## What still needs to happen
- Standardize more shared components in packages/ui where reuse is obvious.
- Rebase remaining pages onto the token vocabulary where it improves consistency.
- Verify responsive behavior on tablet and mobile for the new pages and updated landing page.
- Run the production build and the full test suite again before the next checkpoint.

## Confidence
- Typecheck passes.
- ESLint passes.
- Unit tests pass.
- These changes are purely frontend/config and do not change backend contracts.
