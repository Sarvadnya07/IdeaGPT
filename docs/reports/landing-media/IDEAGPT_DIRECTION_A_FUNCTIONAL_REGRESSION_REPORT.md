# IdeaGPT — Direction A Functional Regression Report

- Date (UTC): 2026-12-26
- Scope: Landing page `/` interactions, CTA destinations, Clerk states, pricing source, accessibility behavior.
- App URL: `http://127.0.0.1:3000/`
- Evidence: `docs/direction-a-acceptance/audit-direction-a.cjs`, `audit-direction-a-results.json`, `audit-run.log`, `screenshots/`.
- Test run timestamp (JSON): `2026-12-26T12:42:00.606Z`.
- No auth architecture, API contract, database, dashboard page, or cloud setting was changed.

## 1. Automated validation

Run from `apps/web` unless stated otherwise.

| Command | Result |
| --- | --- |
| `pnpm run typecheck` (`tsc --noEmit`) | Exit 0 |
| `pnpm run lint` (`eslint .`) | Exit 0 |
| `pnpm run test` (`vitest run`) | Exit 0 — 29 test files passed, 248 tests passed |
| `pnpm run build` (`next build`) | Exit 0 |
| Headless Playwright acceptance script `node ../../docs/direction-a-acceptance/audit-direction-a.cjs` | Exit 0 |

The test suite was re-run after the final `LandingHeader.tsx` fix and still passed (29 files / 248 tests). Backend tests were not run because no backend file changed.

## 2. Interaction results (production build at 127.0.0.1:3000)

| Interaction | Result | Evidence |
| --- | --- | --- |
| Navigation anchors / routes | VERIFIED (except auth-protected public pages, see §4) | `Product → /#product`, `How It Works → /#how-it-works`, `Capabilities → /#capabilities`, `Strategy → /strategy-lab`, `Pricing → /pricing`, `Resources` dropdown toggles. |
| Start Free CTA | VERIFIED | Header and hero `Start Free → /sign-up`; `/sign-up` returns HTTP 200. |
| Go to Workspace CTA | NOT VERIFIED (auth state) | Signed-in CTA code is present: `<Show when="signed-in"><Link href="/dashboard">…`. Signed-out preview renders `Start Free` instead. `/dashboard` returns 307 to `/sign-in` when signed out, as designed. Hero preview card `Open Workspace → /dashboard` is also auth-gated. |
| Signed-in Clerk state | NOT VERIFIED | No authenticated browser session was created; the task prohibits changing auth architecture to force the preview. The signed-out state was verified with the local Clerk development key loaded. |
| Signed-out Clerk state | VERIFIED | Header renders `Sign In → /sign-in` and `Start Free → /sign-up`; hero renders `Start Free`; no auth bypass was added. |
| "See How It Works" anchor | VERIFIED | Click scrolls and sets URL hash `#how-it-works`. |
| Product showcase tabs | VERIFIED | All 4 tabs activate and switch panel content: Evaluation → "Evaluation Engine…", SWOT & Risks → "Risk Matrix…", Architecture → "System Blueprint…", Roadmap → "Execution Plan…". `aria-selected="true"` on the active tab. |
| FAQ accordion | VERIFIED | 6 items; clicking item 2 opens it (`aria-expanded="true"`) and closes item 1 (`aria-expanded="false"`); answer text becomes visible. |
| Pricing CTA destinations | VERIFIED / BLOCKED for `/pricing` | Starter: `Start Free → /sign-up` (HTTP 200). Pro & Business: `See Plan Details → /pricing`. In the signed-out production-mode test, `/pricing` returns `307` to `/sign-in?redirect_url=.../pricing` because `proxy.ts` does not list `/pricing` as public. Destination is correct; public reachability is blocked by pre-existing auth policy. |
| Footer links | VERIFIED / BLOCKED for 3 routes | `/dashboard` (auth-protected by design), `/about` 200, `/pricing` 307, `/changelog` 307, `/docs` 200, `/api-docs` 307, `/terms` 200, `/privacy` 200, `/security` 200. External GitHub, Issues and README links point to the correct repository URLs. |
| Mobile navigation | VERIFIED | At 390×844, toggle is visible and `aria-expanded` changes false → true; drawer opens with Product, How It Works, Capabilities, Strategy, Pricing, Resources, Sign In, Start Free; drawer links are present and readable. |
| Interactive demo input/examples | VERIFIED | Typing updates the controlled input; example buttons switch the input and pipeline content; analysis link carries the idea query to `/ai-analysis?idea=...` (auth-gated destination). |
| Reduced motion | VERIFIED | With `prefers-reduced-motion: reduce`, transition duration is `1e-05s` and `scroll-behavior: auto`; hero renders. |

## 3. Runtime console / error check

- Page errors: 0 across all four viewports and interaction runs.
- Console errors (non-HMR): 0.
- Failed requests: 55 `net::ERR_ABORTED` entries, all Next.js RSC prefetch requests for auth-protected routes (`/sign-in?..._rsc=...`), not user-visible failures.
- No horizontal overflow at 1440, 1280, 768, 390 (`scrollWidth === clientWidth` at all four).
- `nestedAnchors = 0` after the capability fix.

## 4. Confirmed functional defects

| ID | Severity | Finding | Status |
| --- | --- | --- | --- |
| FR-01 | High (pre-existing auth route policy) | `apps/web/proxy.ts` public route list omits `/pricing`, `/changelog`, `/api-docs`. Signed-out landing links to those pages return `307` to `/sign-in`. Evidence: `curl -I http://127.0.0.1:3000/pricing` → `307 Temporary Redirect`, `location: /sign-in?redirect_url=...%2Fpricing`; `/changelog` and `/api-docs` also 307. | **NOT FIXED — BLOCKED by scope.** Fixing it changes the authentication middleware route policy, which this task prohibits ("Do not change authentication architecture"). Logged for a separate approved change. |
| FR-02 | Info | `Open Workspace` (hero preview card) and all dashboard links go to `/dashboard`, which redirects to sign-in for signed-out users. | VERIFIED as intended auth behavior; not a defect. |
| FR-03 | Low (a11y polish) | Showcase tablist lacks arrow-key handling and `aria-controls` / `role="tabpanel"` relationships. Tab buttons are still keyboard-operable with Enter/Space. | NOT FIXED (minor). |

## 5. Pricing and product accuracy

- Source of truth: `apps/web/app/page.tsx` imports `getPlans` from `@/lib/pricing-config` (line 35) and renders `plans.map(...)` (line 187). No hardcoded replacement prices exist in the landing page (`grep` for `$[0-9]` found none).
- Rendered values match `pricing-config.ts`: Starter `$0`, Pro `$49`, Business `$299`; plan names and taglines match; each card shows the first 4 configured features.
- CTAs: Starter → `/sign-up` (HTTP 200); Pro/Business → `/pricing` (correct URL, but currently redirects signed-out users to sign-in; see FR-01).
- The pricing copy states plans describe the current product surface; `/pricing` is the full plan source. No payment/checkout claim was added.
- Capability copy cross-check: the 8 capabilities map to real routes — `/ai-analysis`, `/strategy-lab`, `/roadmap`, `/architecture`, `/analytics`; the 8 workspace tool shortcuts map to existing pages (`/ai-analysis`, `/strategy-lab`, `/prd-generator`, `/pitch-deck`, `/tech-stack`, `/compare`, `/reports`, `/ai-analysis`). Evidence labels and BYOK exist in the codebase (`components/research/EvidenceBadge.tsx`, `lib/pricing-config.ts`, `useAICredentials`, etc.). MIT license claim confirmed by root `LICENSE`.
- Illustrative values in the showcase (`84.5`, 92/100, etc.) and the interactive demo are explicitly labeled as illustrative sample data. No customer names or live usage metrics are claimed.

## 6. Accessibility and responsive checks

| Check | Result |
| --- | --- |
| Horizontal overflow | None at 1440/1280/768/390. |
| Clipped text / overlap | None found after DA-01/DA-03/DA-04 fixes. |
| Keyboard focus | Tab order reaches banner link, logo, nav links, Resources button, GitHub, Sign In, hero CTAs, tabs, FAQ and footer. Focus styles visible (`box-shadow` ring on header/nav controls; default outline on banner link). |
| Reduced motion | Verified (`transition-duration: 1e-05s`, `scroll-behavior: auto`). |
| Mobile menu | Opens/closes; toggle 36×36 px; drawer solid; includes auth links. |
| Touch targets | Most visible controls ≥24 px (WCAG 2.2 AA minimum): tabs 32 px, tool chips 29 px, drawer links 28 px, CTA buttons ≥31 px. The inline `Read docs` link is 17 px (inline-text exception). Some are below the 44 px best-practice size — recorded as polish, not a blocker. |
| ARIA states | FAQ `aria-expanded` correct; tabs `aria-selected` correct; mobile toggle `aria-expanded` correct. |
| Tab pattern completeness | Arrow-key navigation and `aria-controls` not implemented (minor). |

## 7. Preservation and safety evidence

- Branch unchanged: `fix/ghcr-oci-label`; HEAD unchanged: `7c1c18841d064ebac648e035f3a366398f986468`.
- No commits, no staged files, no stash changes; stash count remains 1.
- No branch switch, reset, clean, checkout, restore, or stash operations performed.
- No unrelated worktree edited: `ideagpt-landing-redesign` (`659d6c6`), `prod-recovery` (`d281f67`), `ideagpt-phase2-consolidated` (`47f580a`), `ideagpt-release-a` (`3d6e070`), `ideagpt-release-b` (`206aae1`).
- Files changed in this audit: `apps/web/app/page.tsx`, `apps/web/components/landing/LandingHeader.tsx`; previously created landing changes remain in `HeroIntelligenceCard.tsx`, `InteractiveActionDemo.tsx`, `LandingTechStack.tsx`, `index.ts`. New files: `docs/direction-a-acceptance/*`, both reports.
- No API route, dashboard page, database, auth architecture, or cloud configuration changed.
- Local preview server left running at `http://127.0.0.1:3000/` (`next start`, PID 18012). No deploy or publication performed.

## 8. Classification summary

| Item | Classification |
| --- | --- |
| Typecheck / lint / frontend tests / production build | VERIFIED (all exit 0; 248 tests passed) |
| Tabs, FAQ, mobile menu, anchors, demo input | VERIFIED |
| Signed-out Clerk CTA rendering | VERIFIED |
| Pricing values from `pricing-config.ts` | VERIFIED |
| Capability bento nested-link defect | FIXED LOCALLY |
| Secondary CTA hidden under Clerk state | FIXED LOCALLY |
| Mobile header overflow / clipped toggle | FIXED LOCALLY |
| Mobile menu transparency | FIXED LOCALLY |
| Signed-in Clerk state | NOT VERIFIED |
| `/pricing`, `/changelog`, `/api-docs` public access for signed-out visitors | BLOCKED (pre-existing `proxy.ts` route policy; not modified per safety rules) |
| Landing changes in isolated redesign worktree | NOT VERIFIED — changes are in the main workspace |
| Minor tablist ARIA / touch-target polish | NOT FIXED (low severity) |

## 9. Remaining limitations

- No authenticated session was used, so signed-in CTA layout was not visually verified.
- Local verification used a production build (`next start`) because the original dev server had lost client hydration after `.next` was reused by a build; binding Next 16 dev to IPv4 `127.0.0.1` alone also broke its internal `localhost` proxy. Final URL `127.0.0.1:3000` is functional.
- Cloud/deployed environments were not tested. Stop here pending approval for any publication or deployment.
