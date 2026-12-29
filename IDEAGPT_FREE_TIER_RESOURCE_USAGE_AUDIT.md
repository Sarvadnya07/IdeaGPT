# IdeaGPT — Free-Tier Resource Usage Audit

**Timestamp:** 2026-12-26T01:23+05:30  
**Mode:** Strictly read-only dashboard inspection.

---

## Actual Observed Usage vs Official Limits

| Provider | Metric | Actual Usage | Limit | Headroom | Status |
|---|---|---|---|---|---|
| **Render** (Hobby, no card) | Free Instance Hours | **`13.83 hrs`** | `750 hrs / mo` | **`736.17 hrs` (98.2%)** | Healthy (note: 2 always-on free services ≈ 1,440 hrs/mo would exceed 750) |
| **Render** | Outbound Bandwidth | **`5 MB`** | `5 GB / mo` | **`4.995 GB` (99.9%)** | Healthy |
| **Render** | Services / Pipeline Mins | **`3 / 25`**, **`16 / 500 min`** | `25` / `500 min` | High | Healthy |
| **Render** (`ideagpt-api-preview`) | CPU / RAM | `NOT VERIFIED` | `0.15 CPU` / `512 MB` | Gated behind paid plan | **NOT VERIFIED** |
| **Supabase** (Free Org) | Active Projects | **`2`** (`IdeaGPT`, `smartcare-production`) | **`2`** | **`0` (100% FULL)** | **HARD LIMIT REACHED** |
| **Supabase** (`IdeaGPT`) | Database Size | **`25.79 MB`** | `500 MB` | **`474.21 MB` (94.8%)** | Healthy |
| **Supabase** (`IdeaGPT`) | CPU / RAM / Disk / Conns | `2%` / `51%` / `13%` / **`6 / 60`** | Shared `nano` / `60` conns | Healthy | Healthy |
| **Supabase** (`IdeaGPT`) | Automated Backups | **None** | `0` on Free | None | **Reliability gap** |
| **Upstash** (`ideagpt-redis`) | Commands / mo | **`40`** | `500,000 / mo` | **`499,960` (99.99%)** | Healthy |
| **Upstash** (`ideagpt-redis`) | Bandwidth / mo | **`6 KB`** | `10 GB / mo` | **`~10 GB` (99.99%)** | Healthy |
| **Upstash** (`ideagpt-redis`) | Storage / Keys | **`0 B`** / `0 keys` | `250 MB` | **`250 MB` (100%)** | Healthy |
| **Upstash** | Free DB Count | `1` (`ideagpt-redis`) | `NOT VERIFIED` in UI (`1` per official docs) | `0` (per docs) | **Limit per docs** |

---

## Important Nuance

- **Previous claim that "free-tier resources are being exhausted" is FALSE for compute/storage/commands:** Render has `98.2%` free hours left, Supabase DB is `5%` full (`25.79/500 MB`), and Upstash is `0.008%` used (`40/500k` commands).
- **The ONLY hard free-tier blocker actually observed right now is Supabase's `2 / 2` active project cap** (due to `IdeaGPT` + `smartcare-production` both being active on `Sarvadnya07's Org`).
- **Second practical constraint:** Free Render services sleep after 15 minutes idle, and running 2+ busy Render free services simultaneously can exceed `750 hrs/mo` (shared across `ideagpt-api-preview`, `newslens-api`, and any future free prod service).
