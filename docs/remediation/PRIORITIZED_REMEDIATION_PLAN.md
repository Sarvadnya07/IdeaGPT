# Prioritized Remediation Plan

## Completed (This Session)
| Priority | Item | Status |
|---|---|---|
| P0 | Upgrade `next` to `16.5.3` (3 critical RCEs + 2 high CVEs) | **DONE** |
| P0 | Upgrade `axios` (`1.23.0`) and `zod` (`4.6.7`) | **DONE** |
| P0 | Fix `current_user = None` default on `evaluation_routes.py` compare routes | **DONE** |
| P0 | Fix `None` dereference in `ai_task_service.py` failure handlers | **DONE** |
| P0 | Fix timing-attack `==` on `METRICS_SCRAPE_TOKEN` (`hmac.compare_digest`) | **DONE** |
| P1 | Fix cold-start false provider availability in `gateway/registry.py` | **DONE** |
| P1 | Redact raw exception string in `credential_vault_service.py` log | **DONE** |
| P1 | Restore `pnpm --filter web lint` (`typescript-eslint` + TS 5.9.3 + 5 unused vars) | **DONE** |
| P1 | Make backend `mypy` blocking & add frontend `eslint` in `.github/workflows/ci.yml` | **DONE** |
| P1 | Sync `pnpm/action-setup` to `12.23.0` in `ci.yml` and `e2e.yml` | **DONE** |
| P1 | Reconcile `pydantic`/`pydantic-settings` pins in `requirements.txt` | **DONE** |

## Remaining Open Items
| Priority | Item | Owner / Prerequisite |
|---|---|---|
| P0 | Live staging/production deployment + smoke test with real Clerk, PostgreSQL, Redis, AI keys | Hosting & vendor credentials |
| P1 | Remediate remaining 2 critical dev-only npm advisories (`vite`, `cross-spawn`) and high advisories (`dompurify`, `undici`, etc.) | Upstream bumps / scoped overrides |
| P1 | Run `pip-audit` in local/CI and gate high/critical CVEs | Install `pip-audit` / triage |
| P1 | Remove `continue-on-error: true` from `pip-audit` and `pnpm audit` once baseline is clean | Post-triage |
| P1 | Retire duplicate `vercel.json` after verifying Vercel Root Directory | Vercel dashboard access |
| P1 | Execute live PostgreSQL backup & restore drill | Staging PostgreSQL instance |
| P2 | Add `@limiter.limit` to `POST /ai/credentials` and `/verify` | Next security sprint |
| P2 | Decompose `app/ai/orchestrator/orchestrator.py` behind characterization tests | Refactor sprint |
| P2 | Replace `result_payload: any` in `useEvaluation.ts` with typed interface | Frontend typing sprint |
| P2 | Move to dedicated Celery/ARQ worker on Redis when scaling horizontally | Scale trigger |
