# IdeaGPT — Post-Launch Security Deployment Report

**Date:** 2026-12-26  
**Target Service:** `ideagpt-api-prod` (`srv-dcnem2mc6qcc73d5p5og`, `https://ideagpt-api-prod.onrender.com`)  
**Status:** **`DEPLOYED & VERIFIED`**

---

## 1. Deployment & Commit Summary

| Field | Before | After |
|---|---|---|
| **Render Deploy ID** | `dep-dcnf105ckfvc73dnp9p0` | **`dep-dcnfcc7b9u1s73c0npng`** (`Live`, `40.9s`, `Dec 26, 2026 at 4:33:12 AM GMT+5:30`) |
| **Runtime `git_sha`** | `aa2ecad124ac881e5c55ab1118705792a63e9bc8` | **`3096164bdcab5cd8bb8ec7c707aac340516ccfba`** |
| **Branch** | `main` *(was already `main` on `/settings` with `Auto-Deploy: Off`)* | `main` (`Auto-Deploy: Off`) |
| **CodeQL Fix Included** | `No` | **Yes (`f380fc5d2f174f78477742f1ab60a5dbd18f0ce0` verified ancestor of `origin/main`)** |

### Pre-Deployment Service & Environment Verification
- **Settings (`/settings`):** Repo `Sarvadnya07/IdeaGPT`, Branch `main`, Root Directory `apps/api`, Runtime `Docker`, Region `Singapore`, Plan `Free`, Health Check Path `/health/live`, Auto-Deploy `Off`.
- **Environment Variable NAMES (`12`, none modified, zero values revealed):** `APP_ENV`, `CLERK_PUBLISHABLE_KEY`, `CORS_ORIGINS`, `CREDENTIAL_ENCRYPTION_KEY`, `DATABASE_URL`, `DB_MAX_OVERFLOW`, `DB_POOL_SIZE`, `DB_SCHEMA`, `DEFAULT_PROVIDER`, `NEXT_PUBLIC_API_URL`, `RATE_LIMIT_ENABLED`, `REDIS_URL`.

---

## 2. Verification Results (`VERIFIED` / `FAILED` / `NOT VERIFIED`)

### `VERIFIED`
- `origin/main` (`3096164bdcab5cd8bb8ec7c707aac340516ccfba`) contains `f380fc5d2f174f78477742f1ab60a5dbd18f0ce0` (`git merge-base --is-ancestor` exit `0`).
- Production deploy `dep-dcnfcc7b9u1s73c0npng` reached `Live` (`40.9s`) with zero PostgreSQL or Redis startup errors/warnings.
- `GET https://ideagpt-api-prod.onrender.com/health/live` → `HTTP 200`, `git_sha: 3096164bdcab5cd8bb8ec7c707aac340516ccfba`.
- `GET https://ideagpt-api-prod.onrender.com/health/ready` → `HTTP 200` (`{"status":"ready","database":"connected","database_backend":"postgresql","redis":"connected"}`).
- `GET https://ideagpt-api-prod.onrender.com/api/v1/projects/` (unauthenticated) → `HTTP 401`.
- `OPTIONS https://ideagpt-api-prod.onrender.com/api/v1/projects/` (`Origin: https://idea-gpt-web.vercel.app`) → `HTTP 200` (`ACAO=https://idea-gpt-web.vercel.app`, `ACAC=true`).
- `GET https://idea-gpt-web.vercel.app/` → `HTTP 200`.
- Supabase `pg_stat_activity`: `ideagpt_prod_role` (`Supavisor`, `idle`, `count=2`) and `ideagpt_preview_role` (`Supavisor`, `idle`, `count=1`).
- Schema row counts unchanged: `production.users=1`, `production.projects_active=0`, `preview.users=1`, `preview.projects_active=1`, `public.users=2`, `public.projects=2`.
- Preview regression: `GET /health/live` → `HTTP 200` (`git_sha: f380fc5d2f174f78477742f1ab60a5dbd18f0ce0`); `GET /health/ready` → `HTTP 200` (`postgresql` + `redis` connected).
- Git state & `stash@{0}` preserved untouched; zero migrations, SQL writes, password changes, Vercel edits, or Clerk changes performed.

### `FAILED`
- None.

### `NOT VERIFIED`
- Direct live Upstash key-prefix inspection (`production:*` vs `preview:*`) was not queried directly against Upstash in this run (namespace isolation is verified at the code level via `APP_ENV=production` in `apps/api/app/core/redis.py`, alongside live `/health/ready` confirming `redis: connected`).

---

## 3. Remaining Non-Blocking Follow-Ups

1. **Clerk Production keys:** Production and Preview still share the `healthy-sunbeam-68` Clerk development instance; switch Production to dedicated `pk_live_...` / `sk_live_...` keys before public launch.
2. **Database password rotation:** `ideagpt_prod_role` password rotation remains skipped; rotate to a 32+ char CSPRNG password when convenient.
3. **Duplicate Vercel project (`ideagpt`):** Still builds on `main` pushes (`ideagpt.vercel.app`); disconnect/archive when convenient.
4. **Cleanup note:** `NEXT_PUBLIC_API_URL` is harmlessly present on Render `ideagpt-api-prod` (backend ignores it); can be removed later if desired.
