# Vercel Deployment Forensic Repair Report

**Date:** 2026-12-23
**Status:** **ROOT CAUSES CONFIRMED (Dashboard action required — no unauthorized changes applied)**

## 1. Live Vercel Project Audit (`vercel api /v9/projects/*`)
| Project | `rootDirectory` | `framework` | `buildCommand` | `installCommand` | `outputDirectory` | `paused` | Diagnosis |
|---|---|---|---|---|---|---|---|
| **`idea-gpt-web`** | `apps/web` | `nextjs` | `pnpm build` | `pnpm install --frozen-lockfile` | `.next` | **`true`** | **BLOCKED because project is PAUSED.** Config itself is **correct** and matches `apps/web/vercel.json`. |
| **`ideagpt`** | `null` (repo root) | `nextjs` | `turbo build` | `pnpm install` | `"default"` | `false` | **FAILED (`dpl_FYbWCHyuKCUM2s8PJjaNyXLnvjgH`, `0ms`):** repo-root build writes to `apps/web/.next`, while root `vercel.json` specifies `outputDirectory: ".next"` and invalid schema key `commandForIgnoringBuildStep`. |
| **`idea-gpt-api`** | `apps/api` | `fastapi` | `null` | `null` | `null` | `false` | Legacy/separate FastAPI serverless project (use persistent container host like Railway for production). |

## 2. Recommended Architecture Decision
**Option A (Single Vercel Frontend + Persistent Container Backend):**
1. **Unpause `idea-gpt-web`** in Vercel (keeping `rootDirectory: apps/web` and `apps/web/vercel.json`).
2. **Retire/disconnect duplicate `ideagpt`** project from Git auto-deploys (and remove root `vercel.json` once retired).
3. Deploy `apps/api` via Docker on a persistent container host (Railway / `apps/api/railway.toml`) instead of `idea-gpt-api` serverless.
