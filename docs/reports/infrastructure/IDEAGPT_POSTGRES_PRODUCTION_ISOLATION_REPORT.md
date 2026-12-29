# IdeaGPT — PostgreSQL Production Isolation Report

**Date:** 2026-12-26  
**Status:** **`REQUIRES CLOUD APPROVAL`** *(no safe isolated ₹0 3rd Supabase project slot exists)*

## 1. Current Verified State

- **Org (`Sarvadnya07's Org`, Free Plan):** **`2 / 2` active free projects** (`IdeaGPT` `nvsxsiyowdfwuzfmmbvb` + `smartcare-production` `kzcsjrtyldsnjjfplzuz`). 4 others paused.
- **`IdeaGPT` DB:** `25.79 MB / 500 MB`, `6 / 60` connections, **`No backups`** on Free Plan.
- **Migration safety (`CONFIRMED`):** `apps/api/Dockerfile:42` does **not** auto-run `alembic upgrade head` on startup. Alembic head is `e3f4a5b6c7d8` (`public` schema, 10 tables).

## 2. Comparison of ₹0 Options

| Option | Feasible at ₹0? | Isolation Quality | Key Trade-Offs |
|---|---|---|---|
| **Option 1: Separate schemas (`preview` vs `production`) + separate Postgres roles inside existing `IdeaGPT` project** | **YES** *(₹0)* | Moderate (logical isolation; requires `search_path` + strict role `GRANT`/`REVOKE` + env-targeted Alembic runs) | Shared compute/60-conn limit; **zero automated backups** on Free Plan; requires careful SQL setup & code/alembic verification |
| **Option 2: Separate logical databases in existing Supabase project** | **NOT VERIFIED / Discouraged** | Limited by Supabase pooler/dashboard assumptions | Supabase manages a single `postgres` database per project |
| **Option 3: Separate Supabase project** | **NO** *(blocked at `2/2` active projects)* | Strongest (physical isolation) | Requires either **pausing `smartcare-production`** (impacting another app) or upgrading to Supabase Pro (`$25/mo`) |

## 3. Recommendation (₹0 Constraint)

- **Safest ₹0 path:** **Option 1** — keep existing `IdeaGPT` Supabase project, create dedicated `preview` and `production` PostgreSQL schemas with restricted per-environment DB roles (`GRANT`/`REVOKE` so Preview cannot touch Production tables), and run Alembic with explicit target schema. **Risk to accept:** no automated daily backups on Free Plan (export manual `pg_dump` backups before migrations) and shared 7-day inactivity pause.
- **If strong physical isolation + automated daily backups are required:** Supabase Pro (`$25/mo`) is required — **do not upgrade without approval**.
