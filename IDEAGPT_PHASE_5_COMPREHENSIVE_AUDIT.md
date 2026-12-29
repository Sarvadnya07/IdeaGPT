# IdeaGPT — Phase 5 Comprehensive Read-Only Production Hardening Audit

**Date:** 2026-12-26  
**Scope:** Live Production & Preview audit across 8 workstreams. **Strictly read-only — zero code, Git, env, DB, Redis, or infrastructure mutations performed.**  
**Current Cost:** **`$0.00 / month` (`₹0 / month`)** across Vercel Hobby, Render Hobby/Free, Supabase Free, and Upstash Free.

---

## Executive Summary

IdeaGPT's core Production architecture is **operational, isolated, and healthy at ₹0/month**:
- `https://idea-gpt-web.vercel.app/` (`main` `3096164`, `HTTP 200`, `589ms`)
- `https://ideagpt-api-prod.onrender.com` (`main` `3096164`, `LIVE 200` `392ms`, `READY 200` `667ms`, `ideagpt_prod_role` / `production`)
- `https://ideagpt-api-preview.onrender.com` (`fix/ghcr-oci-label` `f380fc5`, `READY 200` `960ms`, `ideagpt_preview_role` / `preview`)
- Legacy `public` schema untouched (`d2e3f4a5b6c7`, `users=2`, `projects=2`)

However, this audit identified **3 high-priority security/isolation hardening gaps** (none breaking current functionality, all important before public launch):
1. **Shared Clerk Development instance** (`healthy-sunbeam-68.accounts.dev`) across both Production and Preview.
2. **47 open Dependabot alerts (`6 critical`, `15 high`)**, including active `apps/api/requirements.txt` (`orjson`, `certifi`) and legacy/duplicate `api/requirements.txt` (`PyJWT`, `anyio`, `cryptography`, `starlette`, `orjson`, `certifi`).
3. **5 medium CodeQL `py/stack-trace-exposure` alerts** in `apps/api/app/main.py` (`361, 376, 381, 403, 444`) plus hardcoded `table_schema = 'public'` (`main.py:421`) and unrotated `ideagpt_prod_role` password.

---

## Workstream 1 — Authentication (Clerk)

| Finding | Classification | Evidence |
|---|---|---|
| Production & Preview share Clerk dev instance `healthy-sunbeam-68.accounts.dev` | **`VERIFIED ISSUE`** | Observed during live Gate 5 login (`https://healthy-sunbeam-68.accounts.dev/sign-in`) and Vercel env scope (`Production and Preview`) |
| Backend JWT verification requires `CLERK_PUBLISHABLE_KEY` only (no `CLERK_SECRET_KEY` needed) | `VERIFIED HEALTHY` | `apps/api/app/core/config.py:101-108` + live `ideagpt-api-prod` & `ideagpt-api-preview` |
| Unauthenticated API routes return `HTTP 401` | `VERIFIED HEALTHY` | `GET https://ideagpt-api-prod.onrender.com/api/v1/projects/` → `HTTP 401` (`161ms`) |
| Sign-in, reload persistence, and sign-out/redirect flows work end to end | `VERIFIED HEALTHY` | Proven in Phase 3 (Preview) & Phase 4 Gate 5 (Production) |
| Production CSP `connect-src` missing `https://*.accounts.dev` (only has `*.clerk.accounts.dev`) | `VERIFIED ISSUE` | Live response header + CSP notice on background `/dashboard` prefetch redirect |

## Workstream 2 — Redis (Upstash `ideagpt-redis`)

| Finding | Classification | Evidence |
|---|---|---|
| TLS enabled (`port 6379`), Mumbai `ap-south-1`, Free tier `$0.00` | `VERIFIED HEALTHY` | Live Upstash Console (`ce9d16bb-ef52-4b46-873b-a731820ec704`) |
| Usage well within Free tier limits | `VERIFIED HEALTHY` | `97 / 500k` commands, `13 KB / 10 GB` bandwidth, `0 B / 250 MB` storage |
| Code-level namespace separation (`production:*` vs `preview:*`) | `VERIFIED HEALTHY` | `apps/api/app/core/redis.py` (`APP_ENV=production` → `production`, `APP_ENV=staging` → `preview`) |
| Eviction policy is **disabled** (`false`) | `RECOMMENDATION` | Enable eviction or audit TTLs if heavy caching begins to avoid OOM at 250 MB |
| Live keyspace prefix separation in Redis | `NOT VERIFIED` | Data Browser currently empty (`0 B`, `0` keys) — no live keys to inspect yet |

## Workstream 3 — PostgreSQL & Recovery (Supabase `IdeaGPT`)

| Finding | Classification | Evidence |
|---|---|---|
| Least-privilege roles & schema isolation (`ideagpt_prod_role` / `production`, `ideagpt_preview_role` / `preview`) | `VERIFIED HEALTHY` | Live `pg_roles` (all 6 elevated flags `false`, `LOGIN=true`), `pg_auth_members` (creator `supabase_admin` `admin_option=true` only), cross-schema E2E proofs |
| DB size & connections comfortably inside Free tier limits | `VERIFIED HEALTHY` | **`13 MB / 500 MB`** (`2.6%`), **`18 / 60`** active connections (`30%`) |
| Schema migrations aligned on `production` & `preview` | `VERIFIED HEALTHY` | Both at `e3f4a5b6c7d8` (`10/10` tables, `4/4` valid concurrent indexes); `public` untouched at `d2e3f4a5b6c7` (`2/2`) |
| No automated backups on Supabase Free plan | `VERIFIED ISSUE` | Free tier limitation; manual restore-verified backup exists locally (`ideagpt_public_20261226_021823.dump`, `public` only — no scheduled `production` backup yet) |
| `ideagpt_prod_role` password rotation skipped | `RECOMMENDATION` | Rotate to 32+ char CSPRNG password once `postgres` admin password is available |

## Workstream 4 — Application Security

| Finding | Classification | Evidence |
|---|---|---|
| Dependabot open alerts: **`47` total (`6` critical, `15` high, `22` moderate, `4` low)** | **`VERIFIED ISSUE`** | Active `apps/api/requirements.txt`: **`orjson`** (critical buffer overflow + high hash-collision), **`certifi`** (critical emSign CA). Legacy `api/requirements.txt`: `PyJWT`, `anyio`, `cryptography`, `starlette`, `orjson`, `certifi` |
| CodeQL open alerts: **`0` critical, `0` high, `5` medium, `2` warning** | **`VERIFIED ISSUE`** | `5 × py/stack-trace-exposure` in `apps/api/app/main.py` (`361, 376, 381, 403, 444`); `py/unreachable-statement` (`groq_adapter.py:217`); `js/react/unused-or-undefined-state-property` (`ErrorBoundary.tsx:15`) |
| Frontend security headers (`HSTS`, `nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `CSP`) | `VERIFIED HEALTHY` | Live HTTP headers on `https://idea-gpt-web.vercel.app/` (`max-age=63072000; includeSubDomains; preload`) |
| Backend API JSON responses lack `X-Content-Type-Options` / `X-Frame-Options` | `RECOMMENDATION` | Minor defense-in-depth improvement for FastAPI middleware |
| `apps/api/app/main.py:421` hardcodes `table_schema = 'public'` in `/health/db-diagnostics` | `VERIFIED ISSUE` | Diagnostic endpoint reports `public` instead of `settings.resolved_db_schema` |
| AI provider API keys (`GROQ`, `OPENAI`, `GEMINI`) absent; `DEFAULT_PROVIDER=mock` | `RECOMMENDATION` | Configure real provider key when ready for live AI evaluations |

## Workstream 5 — Reliability & Observability

| Finding | Classification | Evidence |
|---|---|---|
| Structured JSON logs with `request_id` & `git_sha` | `VERIFIED HEALTHY` | Observed in Render `dep-dcnfcc7b9u1s73c0npng` startup & request logs |
| Warm endpoint latency | `VERIFIED HEALTHY` | `PROD_WEB` `589ms`, `PROD_LIVE` `392ms`, `PROD_READY` `667ms`, `PROD_PROJECTS_UNAUTH` `161ms`, `PREV_READY` `960ms` |
| Render Free tier cold-start sleep on idle | `VERIFIED ISSUE` | Observed `20s+` cold-start timeouts when idle on both Preview & Production |
| External uptime monitoring / alerting | `NOT VERIFIED` | No external uptime ping/alerting configured |

## Workstream 6 — Application Acceptance

| Finding | Classification | Evidence |
|---|---|---|
| Auth, project create, reload, read, delete (soft-delete) | `VERIFIED HEALTHY` | Proven live on both Preview & Production |
| Idea generation, real AI provider evaluations, roadmaps, PRD, mobile UX | `NOT VERIFIED` | AI runs with `DEFAULT_PROVIDER=mock`; full feature E2E deferred to `IDEAGPT_PHASE_5_TEST_ACCEPTANCE_MATRIX.md` |

## Workstream 7 — Infrastructure & Cost

| Finding | Classification | Evidence |
|---|---|---|
| Render Hobby billing (`No card on file`, `$0.00` projected) | `VERIFIED HEALTHY` | `16.47 / 750` free hrs, `6 MB / 5 GB` BW, `18 / 500` pipeline mins, `4 / 25` services |
| Duplicate Vercel project `ideagpt` (`ideagpt.vercel.app`) auto-builds `main` | `VERIFIED ISSUE` | Zero `NEXT_PUBLIC_*` vars, consumes duplicate build minutes on every push/merge |
| Harmless extra `NEXT_PUBLIC_API_URL` present on Render `ideagpt-api-prod` | `RECOMMENDATION` | Backend ignores frontend env var; safe to remove during cleanup |

## Workstream 8 — Git & Release Integrity

| Finding | Classification | Evidence |
|---|---|---|
| `origin/main` deployed cleanly on `idea-gpt-web` & `ideagpt-api-prod` | `VERIFIED HEALTHY` | Both live at **`3096164bdcab5cd8bb8ec7c707aac340516ccfba`** |
| `ideagpt-api-preview` tracks `fix/ghcr-oci-label` (`f380fc5`) | `VERIFIED HEALTHY` | Cleanly separated from `main` |
| Local working tree contains **`75` modified + `139` untracked** files (UI work + reports) | `VERIFIED ISSUE` | Preserved untouched; recommend triaging/branching UI work separately |
| `stash@{0}` intact | `VERIFIED HEALTHY` | `Checkpoint C recovery Phase 1 snapshot` |
