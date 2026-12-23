# Frontend Remediation (Phase 2)

## 1. Defects Found & Fixed
1. **Broken ESLint Configuration (`apps/web/eslint.config.mjs`):**
   - `typescript-eslint` was imported without being declared in `apps/web/package.json`.
   - After adding `typescript-eslint: ^8.70.0` (resolved `8.77.0`), it errored at runtime because `apps/web` had `typescript: ^7.0.2`, which `typescript-eslint` does not yet support.
   - **Fix:** Added `typescript-eslint: ^8.70.0` and aligned `typescript` to `^5.9.3` (matching `@ideagpt/ui`'s `^5.7.0`).
2. **Unused Variables Flagged by ESLint (5 errors across 2 files):**
   - `apps/web/components/evaluation/EvaluationComparisonView.tsx`: removed unused `Clock`, `ShieldAlert`, `ListDelta` imports and unused `idx` callback parameter.
   - `apps/web/tests/useEvaluationComparison.test.tsx`: removed unused `fireEvent` import.
3. **Critical Security Upgrades (`package.json`, `apps/web/package.json`):**
   - `next`: `16.3.4`/`16.3.5` → `16.5.3` (with `@next/bundle-analyzer` and `eslint-config-next` aligned to `16.5.3`).
   - `axios`: `1.20.0` → `1.23.0`.
   - `zod`: `4.6.5` → `4.6.7`.

## 2. Verification
- `pnpm --filter web lint` — **verified after unused-var cleanup** (0 errors).
- `pnpm --filter web typecheck` (`tsc --noEmit`) — **PASS** (0 errors).
- `pnpm --filter web test` (`vitest run`) — **PASS** (12 files, 52 passed).
- `pnpm --filter web build` (`next build` 16.5.3 Turbopack) — **PASS**.

## 3. Remaining Follow-Ups
- Authenticated Playwright E2E suite requires live Clerk test/staging credentials.
- `result_payload: any` in `useEvaluation.ts` remains a tracked P2 typing improvement.
