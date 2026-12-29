# IdeaGPT — Actual Infrastructure Audit

**Timestamp:** 2026-12-26T01:23+05:30  
**Mode:** Strictly read-only. Zero modifications to code, Git, stash, env vars, or cloud services.  
**Git Baseline:** Branch `fix/ghcr-oci-label`, `HEAD` = `6588523aebfe53eb0ac6dfb51eb4a72db6e8fb62`, `stash@{0}` preserved intact. Remote `origin/fix/ghcr-oci-label` = `0c31f926171126124913701a5692d30afb2136e0`, `origin/main` = `f816a6bdc1b5f859f81511c3d74a08b761036b79`.

---

## Executive Summary

- **Actual Blockers:**
  1. **No dedicated IdeaGPT Production backend** exists in Render (`CONFIRMED`).
  2. **`NEXT_PUBLIC_API_URL` is missing for `Production`** on `idea-gpt-web` (`CONFIRMED`, still `Preview` only).
  3. **Production `idea-gpt-web.vercel.app` runs `f816a6b`**, which lacks `getApiBaseUrl()` and still contains hardcoded `localhost:8000` fallbacks (`CONFIRMED`).
  4. **Supabase Free Org is at its hard `2 / 2` active project limit** (`CONFIRMED`).
- **Actual Non-Blocking Issues:**
  - Duplicate Vercel project `ideagpt` (`prj_Q5UhNNn8nswFtZINOVoqONClnOvF`) builds the same pushes alongside `idea-gpt-web`.
  - Render Free `ideagpt-api-preview` sleeps after idle periods (~1 min cold start).
- **Refuted / Corrected Claims:**
  - **"Render free instance hours are nearly exhausted": FALSE / REFUTED** — actual workspace usage is **`13.83 / 750 hours`** (`736.17` hours remaining).
  - **"Upstash Redis commands/bandwidth are tight": FALSE / REFUTED** — actual usage is **`40 / 500k` commands**, **`6 KB / 10 GB` bandwidth**, **`0 B / 250 MB` storage**.
  - **"Supabase database is near capacity": FALSE / REFUTED** — actual usage is **`25.79 / 500 MB`** (`5%`), **`6 / 60` connections**.
- **Unverified Claims:**
  - Render `ideagpt-api-preview` live CPU/RAM utilization (`NOT VERIFIED` — gated behind paid plan).
  - Upstash free DB count limit in console UI (`NOT VERIFIED` in UI; official docs state `1` free DB/account).
  - Exact Clerk Production vs Preview instance separation (`PARTIALLY CONFIRMED` — key is present in both scopes on Vercel, live vs test mismatch cannot be read without exposing key prefix).

---

## Provider-by-Provider Evidence

| Provider | Resource | Identifier | Observed Value | Classification |
|---|---|---|---|---|
| **Vercel** | `idea-gpt-web` (canonical) | `prj_fmUKyI5Pv2iWTPfzGBM4zznOs0Fd` | Prod `main` @ `f816a6b` (`200 OK`); Preview `fix/ghcr-oci-label` @ `0c31f92`; `NEXT_PUBLIC_API_URL` = **`Preview` only**; `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` = `Production and Preview` | **CONFIRMED** |
| **Vercel** | `ideagpt` (duplicate) | `prj_Q5UhNNn8nswFtZINOVoqONClnOvF` | Root `./`, `turbo build`; builds both `main` (`f816a6b`) and `fix/ghcr-oci-label` (`0c31f92`, `430bb47`) | **CONFIRMED** |
| **Render** | `Sarvadnya's workspace` | `tea-da3kv0jrn74s73fhie10` | Hobby plan (no card); `3/25` services; `13.83/750` free hrs; `5 MB/5 GB` BW; `16/500` pipeline mins | **CONFIRMED** |
| **Render** | `ideagpt-api-preview` | `srv-dcm207o473hc73bad6j0` | Free Docker (`0.15 CPU`, `512 MB`), `fix/ghcr-oci-label` @ `430bb47`, `Live`, `/health/ready` → `200` (`postgresql`, `redis: connected`) | **CONFIRMED** |
| **Render** | Production backend | N/A | **None exists** (other 2 services are `smartcare-ai-backend` and `newslens-api`) | **CONFIRMED** |
| **Supabase** | `Sarvadnya07's Org` | `lpbcywmxvkwgfenxvaqz` | Free Plan, **`2/2` active projects** (`IdeaGPT`, `smartcare-production`), 4 paused | **CONFIRMED** |
| **Supabase** | `IdeaGPT` DB | `nvsxsiyowdfwuzfmmbvb` | `Healthy`, `25.79 MB / 500 MB`, CPU `2%`, RAM `51%`, Disk `13%`, `6/60` conns, **No backups** | **CONFIRMED** |
| **Upstash** | `ideagpt-redis` | `ce9d16bb-ef52-4b46-873b-a731820ec704` | Free Tier (no card), `ap-south-1`, TLS `Enabled`, `40/500k` cmds, `6 KB/10 GB` BW, `0 B/250 MB`, Eviction `off`, `0` keys | **CONFIRMED** |

---

## Deployment Readiness Verdict

**`BLOCKED_BY_CONFIRMED_CONFIGURATION_ISSUES`**

Confirmed blockers: no dedicated Production backend exists, `NEXT_PUBLIC_API_URL` is missing for `Production` on `idea-gpt-web`, and `origin/main` (`f816a6b`) still lacks `getApiBaseUrl()`.
