# IdeaGPT Design Tokens & Typography Plan

This plan defines the shared visual language before individual pages are changed. It preserves the existing IDEAGPT identity and builds a more cohesive, premium system around it.

## 1. Goals

- One shared token vocabulary for the marketing site and the authenticated app.
- clearer hierarchy, stronger contrast, tighter spacing consistency.
- Solve the current split between hard-coded hex values on the landing page and shadcn-style CSS variables in the app.
- Keep motion CSS-first; reserve Framer Motion for orchestration only.

## 2. What we keep

Brand identity stays intact:
- Primary green: `#00C29A`
- Electric cyan: `#00E5FF`
- Decision blue: `#3B82F6`

Visual tone stays dark, technical, and precise. No shift to a light product, no new brand color, no neon-heavy aesthetic.

## 3. Token architecture

I will use one token model across both surfaces:

- CSS custom properties for semantic tokens.
- Tailwind utility tokens for practical authoring.
- A small documented mapping layer so marketing pages and app pages resolve to the same semantics.

Semantic token categories:

- `bg-primary` — main app/page background
- `bg-elevated` — cards, panels, modals
- `bg-overlay` — dropdowns, drawers, popovers
- `bg-sunken` — inset inputs, code surfaces
- `fg-primary` — primary text
- `fg-secondary` — secondary text
- `fg-muted` — disabled, tertiary, labels
- `fg-inverse` — text on bright brand surfaces
- `brand-cyan` — electric cyan accent
- `brand-teal` — primary green accent
- `brand-blue` — decision blue accent
- `border-default` — default surface border
- `border-emphasis` — stronger dividers, active states
- `border-soft` — subtle separators
- `ring-focus` — keyboard focus ring
- `destructive` — error / risk red
- `warning` — caution amber
- `success` — positive emerald

Surface intent mapping will be explicit:

- Landing page uses a slightly deeper, more cinematic background set.
- App uses a more functional, less atmospheric surface set.
- Both resolve from the same semantic tokens, not from different random hex palettes.

## 4. Typography scale

Keep Plus Jakarta Sans as the primary face. Add one practical secondary face only if it materially helps hierarchy. For now: stick with Jakarta for body and headings and use size/weight/letter-spacing to create hierarchy.

Scale target:

- Display: large hero and section headers
- Heading 1: page titles
- Heading 2: section titles
- Heading 3: card and panel titles
- Body: primary readable content
- Body small: supporting copy
- Label: eyebrows, badges, captions, metadata
- Mono: technical metadata, scores, identifiers, evidence labels

Spacing language for type:

- Tighter tracking for display and headings.
- Relaxed leading for long body copy.
- Monospace used sparingly for technical credibility, not decoration.

## 5. Spacing scale

Use a small, repeatable spacing rhythm:

- 2, 4, 5, 8, 10, 12, 16, 20, 24, 32, 40, 48, 64

Rules:

- Sections use larger vertical rhythm.
- Cards use tighter internal padding.
- Listings and tables use compact but not cramped rhythm.
- Mobile reduces side padding and slightly tightens vertical spacing without collapsing hierarchy.

## 6. Radius and border system

One radius vocabulary:

- `xs` for tags, badges, inputs
- `sm` for compact controls
- `md` for cards
- `lg` for panels and modals
- `xl` for large marketing containers

Borders should usually be subtle. Strong borders are for active states, emphasis, and separation of dense information. Avoid overusing glass. Use glass only where depth is genuinely useful.

## 7. Elevation system

Prefer layered backgrounds and borders over heavy shadows.

Elevation levels:

- Flat surface
- Raised card
- Overlay panel
- Modal/drawer layer
- Floating action layer

Shadows are small and purposeful. The app should feel structured rather than luminous.

## 8. Iconography

Keep Lucide as the primary icon library. Standardize icon sizing and stroke treatment for the design system:

- Small: metadata,_STATUS, badges
- Medium: navigation, inputs, buttons
- Large: feature illustrations and promotional contexts

Icons should usually have consistent stroke weight and optical sizing. Do not mix icon styles within the same visual block.

## 9. Color system rules for content credibility

Evidence taxonomy stays first-class:

- Fact — green
- Estimate — amber
- Inference — blue
- Recommendation — purple

These are content signals, so they stay consistent everywhere they appear, including the app and landing page.

## 10. Motion language

Default motion:

- Hover: fast, 120–200ms
- State transitions: 150–250ms
- Reveals: 250–400ms
- Stagger: small delays for lists

Reduce-motion support is mandatory. If motion is disabled, content must still be fully readable and operable.

## 11. What Checkpoint B will produce

- A token foundation file for the app.
- A shared typography and spacing approach.
- A small documented mapping for landing page tokens.
- Standardized reusable components in `packages/ui`.
- Updated landing page tokens only after the system is defined.

## 12. What Checkpoint B will not do

- It will not rewrite every page.
- It will not add new dependencies without justification.
- It will not change backend behavior.
- It will not invent product capabilities or entitlements.

## 13. Success criteria

- Tokens are readable and reusable.
- Typography has clear hierarchy.
- Surface colors are consistent between marketing and app.
- Components share variants instead of each page inventing its own.
- Reduced-motion is supported.
- Typecheck, lint, and tests still pass after the changes.
