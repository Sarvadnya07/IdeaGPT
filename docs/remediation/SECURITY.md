# Security Hardening Report (Phase 9)

## 1. Dependency Vulnerability Remediation (`pnpm audit`)
| Severity | Baseline | Post-Remediation | Delta |
|---|---:|---:|---:|
| Critical | 5 | 2 | **-3** (all runtime Next.js RCEs fixed) |
| High | 37 | 27 | **-10** |
| Moderate | 36 | 24 | **-12** |
| Low | 12 | 11 | **-1** |

- **Fixed Runtime Advisories:**
  - `next` (`16.3.4`/`16.3.5` → `16.5.3`): eliminated 3 critical RCE CVEs (`next/og ImageResponse`, Image Optimization SVG RCE, `use cache` typed-array RCE) + SSRF and Server Action DoS.
  - `axios` (`1.20.0` → `1.23.0`): eliminated high prototype-pollution CVE.
  - `zod` (`4.6.5` → `4.6.7`): eliminated high memory-exhaustion CVE.
  - `sharp`, `follow-redirects`, `browserslist` transitives updated via Next 16.5.3.
- **Remaining Advisories (Documented):**
  - 2 critical dev/tooling advisories remain in transitive deps: `vite` (`<8.1.7`, via `vitest`) and `cross-spawn` (`<7.1.1`, via `eslint`/`eslint-config-next`).
  - Remaining high advisories include `dompurify` (via `mermaid`), `undici`, `lodash-es`, `es-toolkit`, `brace-expansion`, `nanoid`, `postcss`, `source-map-js`, `ws`, `parse5`.
  - **Action:** Track upstream bumps or scoped `pnpm.overrides` after verifying compatibility with `vitest`, `mermaid`, and `eslint`.

## 2. Application Security Fixes Applied
- `apps/api/app/api/dependencies/auth.py`: replaced `==` with `hmac.compare_digest` for `METRICS_SCRAPE_TOKEN` verification.
- `apps/api/app/api/routes/evaluation_routes.py`: removed `= None` default on `Depends(get_current_user)` in both compare routes.
- `apps/api/app/services/credential_vault_service.py`: redacted raw exception messages from decryption error logs.
- `apps/api/app/ai/gateway/registry.py`: eliminated false cold-start provider availability claims.

## 3. Existing Controls Verified
- Security headers in `apps/web/next.config.mjs`: CSP, HSTS, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`.
- CodeQL (`security-extended,security-and-quality`) runs on push, PR, and weekly schedule for JS/TS and Python.
- `dependency-review.yml` blocks PRs introducing new `high`+ advisories.
- `pip-audit` is not installed in local `apps/api/venv` (runs in CI).
