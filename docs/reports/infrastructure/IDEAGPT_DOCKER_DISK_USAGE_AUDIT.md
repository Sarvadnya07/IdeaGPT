# IdeaGPT — Read-Only Docker Disk Usage Audit

**Date:** 2026-12-26  
**Mode:** Strictly read-only. Zero `prune`, delete, compact, or settings changes performed. Zero source/Git changes.

---

## 1. Exact `docker system df` Summary

| Type | Total | Active | Size | Reclaimable |
|---|---|---|---|---|
| **Images** | `27` | `4` | **`13.68 GB`** | **`9.689 GB` (70%)** |
| **Containers** | `5` | `2` | **`1.229 MB`** | `40.96 kB` (3%) |
| **Local Volumes** | `17` | `1` | **`506.8 MB`** | **`457.2 MB` (90%)** |
| **Build Cache** | `180` | `0` | **`27.73 GB`** | **`10.31 GB` private / `27.73 GB` total (`17.41 GB` shared)** |

---

## 2. Windows Virtual Disk (`.vhdx`) Files

| Path | Actual Disk Size | Last Modified |
|---|---|---|
| `C:\Users\ASUS\AppData\Local\Docker\wsl\disk\docker_data.vhdx` | **`42.53 GB`** | `12/26/2026 2:19:54 AM` |
| `C:\Users\ASUS\AppData\Local\Docker\wsl\main\ext4.vhdx` | **`0.09 GB`** | `12/26/2026 2:14:34 AM` |

- **What Docker Desktop's `37.31 GB / 1006.85 GB` means:** Actual internal Docker data (images + build cache + volumes + containers) inside the WSL2 ext4 filesystem, against WSL2's default `~1 TB` sparse virtual disk ceiling. The `.vhdx` on NTFS is `42.53 GB` because it retains ext4 overhead and previously freed blocks.

---

## 3. Ownership Breakdown (IdeaGPT vs Other Projects)

### IdeaGPT Resources (~`1.06 GB` images + `1.18 MB` container)
- `ideagpt-api:cert-local` — `409 MB` (`231.3 MB` unique, 2 days ago)
- `ideagpt-api:local` — `652 MB` (`651.9 MB` unique, 3 months ago)
- Container `ideagpt-api` — `1.18 MB` writable layer (**Up, healthy**)

### Other Projects / Shared Tools (Main Consumers)
- **Build Cache (`27.73 GB`):** #1 consumer — dominated by multi-GB layers (`1.78 GB × 3`, `1.40 GB × 4`, `1.18 GB × 2`, `1.11 GB × 3`, `706 MB × 3`, `410 MB × 8`) from **ZeroPhish**, **HackTrack**, and older builds.
- **ZeroPhish images:** `zerophish/backend:{phase13-staging,phase13,phase12,audit}`, `zp-p12-backend`, `zerophish/frontend:*`, `zp-p12-frontend` (gross ~`11.5 GB`, significant shared layers).
- **HackTrack images:** `hacktrack-frontend` (`1.43 GB`), `hacktrack-backend` (`365 MB`), `hacktrack-worker` (`383 MB`), plus exited test containers (`hacktrack-auth-test-postgres`, `hacktrack-auth-test-redis`).
- **Base / utility images:** `postgres:{15,16,17,19}-alpine` (~`432–452 MB` each), `redis:{7,7.2,8}-alpine`, `node:24-{slim,trixie-slim}`, `aquasec/trivy` (`276 MB`), `debian:13-slim` (`119 MB`), `ghcr.io/github/github-mcp-server` (`67.4 MB`, running `elastic_chatterjee`), `caddy:2.8-alpine` (`69.8 MB`).

---

## 4. Impact of Temporary PostgreSQL Backup Workflow

- **`0 MB` added.** `postgres:16-alpine` (`435 MB`) was already pulled **9 days ago** (before this session), and `backup-ideagpt-supabase.ps1` has not yet run.

---

## 5. Summary

- No Docker cleanup was performed.
- If you later choose to reclaim space (requires your approval), **Build Cache** (`10.31 GB` private / `27.73 GB` total) and unused **ZeroPhish / HackTrack** images account for the overwhelming majority of the `37.31 GB`.
