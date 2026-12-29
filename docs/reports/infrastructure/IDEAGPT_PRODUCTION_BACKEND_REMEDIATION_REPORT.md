# IdeaGPT — Production Backend Remediation Report

**Date:** 2026-12-26  
**Budget Constraint:** ₹0 additional spending  
**Status:** **`REQUIRES CLOUD APPROVAL`**

## 1. Findings

| Finding | Status | Evidence |
|---|---|---|
| No dedicated Production backend exists | **CONFIRMED** | Render workspace `Sarvadnya's workspace` (`tea-da3kv0jrn74s73fhie10`) has 3 services: `ideagpt-api-preview` (`srv-dcm207o473hc73bad6j0`), `smartcare-ai-backend`, `newslens-api`. |
| Free instance-hour headroom | **CONFIRMED** | `13.83 / 750 hours` used (`736.17` remaining), `5 MB / 5 GB` BW, `3 / 25` services. |
| Can Render Free host a separate `ideagpt-api-prod` at ₹0? | **PARTIALLY CONFIRMED** | Technically possible right now (within 25 service limit and 750h pool when idle services sleep), **with trade-offs**: 15-min idle sleep (~1 min cold start), 0.15 CPU / 512 MB RAM, no CPU/RAM metrics, and risk of exhausting the shared 750h pool if Preview + `newslens-api` + Prod all stay busy continuously. |

## 2. Proposed ₹0 Render Service Configuration (Not Yet Provisioned)

- **Name:** `ideagpt-api-prod`
- **Repository / Branch:** `Sarvadnya07/IdeaGPT` / `main` (after PR merge of `1bca2b5`–`6588523` + Redis namespacing fix)
- **Root Directory:** `apps/api` (`apps/api/Dockerfile`)
- **Region:** `Singapore (Southeast Asia)`
- **Plan:** `Free` (`$0/mo`, accepting 15-min idle sleep / cold start)
- **Health Check Path:** `/health/live`
- **Key Env:** `APP_ENV=production`, `CORS_ORIGINS=https://idea-gpt-web.vercel.app`, dedicated Production `DATABASE_URL`, `REDIS_URL`, `CLERK_PUBLISHABLE_KEY` (`pk_live_...`), `CREDENTIAL_ENCRYPTION_KEY`, and LLM key.
