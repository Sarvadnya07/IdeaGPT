# Security Closure Report

**Date:** 2026-12-23
**Branch:** `fix/prod-readiness-hardening` (`ed6a175` + preserved uncommitted work + remediation)

## 1. Executive Security Summary
Both package-ecosystem dependency audits now pass at **high/critical gating severity with zero suppressions**:
- **`pnpm audit --audit-level=high`:** **EXIT `0`** — **0 critical, 0 high**, 7 moderate, 2 low (down from 5 critical, 37 high, 36 moderate, 12 low at baseline).
- **`pip-audit -r apps/api/requirements.txt --desc`:** **EXIT `0`** — **No known vulnerabilities found** (down from 8 vulnerabilities in `orjson==3.12.0`).
- **CI Enforcement:** Removed `continue-on-error: true` from both `Python Dependency Audit` and `JavaScript Dependency Audit` in `.github/workflows/ci.yml`. Zero `|| true` suppressions remain.

## 2. Closed Findings

### SEC-01 — Python `orjson==3.12.0` (8 vulnerabilities: PYSEC-2026-4403/4404/4405/4406)
- **Severity:** CRITICAL / HIGH
- **Evidence:** `pip-audit -r apps/api/requirements.txt --desc` flagged hash-collision key-cache poisoning (auth bypass risk), heap buffer overflow in `dumps()`, use-after-free on `memoryview`, and OOB write on nested arrays. Even `orjson 3.13.0` remained affected.
- **Root Cause:** Unused pinned dependency with no callers in `apps/api/app/` or `apps/api/tests/` (`pip show orjson` → `Required-by:` empty).
- **Remediation:** Removed `orjson==3.12.0` from `apps/api/requirements.txt`, `apps/api/pyproject.toml`, `api/requirements.txt`, and `api/pyproject.toml`.
- **Verification:** `pip-audit -r apps/api/requirements.txt --desc` → `No known vulnerabilities found` (`exit 0`).
- **Remaining Risk:** None.

### SEC-02 — JavaScript Critical & High Transitive Advisories (12 modules)
- **Severity:** CRITICAL (2 remaining after Next.js upgrade: `vite`, `cross-spawn`) / HIGH (27 remaining after Next.js/axios/zod upgrades)
- **Evidence:** `pnpm audit --audit-level=high --json` reported `brace-expansion`, `cross-spawn`, `dompurify`, `es-toolkit`, `lodash-es`, `nanoid`, `parse5`, `postcss`, `source-map-js`, `undici`, `vite`, `ws`.
- **Root Cause:** Transitive pins inside `mermaid`, `eslint`/`eslint-config-next`, `vitest`/`jsdom`, `@tailwindcss/postcss`, `next`, and `@next/bundle-analyzer`.
- **Remediation:** Added semver-scoped `overrides` in `pnpm-workspace.yaml` (no blind major-version upgrades):
  - Runtime (`mermaid`): `dompurify@<3.5.0 >=3.5.0`, `es-toolkit@>=1.26.0 <1.53.1 >=1.53.1`, `lodash-es@>=4.0.0 <=4.17.23 >=4.18.1`
  - Build/Dev: `brace-expansion@<2 >=1.1.20`, `brace-expansion@>=4 >=5.0.11`, `cross-spawn@>=7.0.0 <7.1.1 >=7.1.1`, `nanoid@<3.3.18 >=3.3.18`, `parse5@>=7.0.0 <8.1.1 >=8.1.1`, `postcss@<=8.5.17 >=8.5.18`, `source-map-js@>=1.0.0 <1.2.2 >=1.2.2`, `undici@>=8.0.0 <8.12.2 >=8.12.2`, `vite@>=8.0.0 <8.1.7 >=8.1.7`, `ws@>=7.0.0 <7.5.14 >=7.5.14`.
- **Verification:** `pnpm audit --audit-level=high` → `0 critical, 0 high` (`exit 0`). Frontend `lint` (`0`), `tsc` (`0`), `vitest` (`52/52`), and `next build` (`0`) all pass.
- **Remaining Risk:** 7 moderate and 2 low npm advisories remain; tracked for next routine upgrade cycle. No critical/high exceptions required.

### SEC-03 — Auth, BYOK & Observability Code Fixes (Prior Phase, Re-Verified)
- `apps/api/app/api/routes/evaluation_routes.py`: removed `= None` default on `Depends(get_current_user)` (HIGH — unsafe signature pattern).
- `apps/api/app/api/dependencies/auth.py`: switched `METRICS_SCRAPE_TOKEN` comparison to `hmac.compare_digest` (MEDIUM — timing side-channel).
- `apps/api/app/services/credential_vault_service.py`: redacted raw decryption exception message from logs (MEDIUM — info disclosure).
- `apps/api/app/ai/gateway/registry.py`: eliminated false cold-start provider availability (LOW/MEDIUM — runtime truthfulness).

## 3. CI Severity Policy (Now Enforced in `.github/workflows/ci.yml`)
- **Critical / High:** **Release-blocking** (`pip-audit`, `pnpm audit --audit-level=high`, `dependency-review.yml`, CodeQL `security-extended,security-and-quality`).
- **Medium / Low:** Tracked in backlog with patch-cycle triage.
- **Exceptions:** **0** active high/critical exceptions.
