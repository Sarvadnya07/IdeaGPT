# IdeaGPT — Database Backup Verification Report

**Date:** 2026-12-26  
**Project:** Supabase `IdeaGPT` (`nvsxsiyowdfwuzfmmbvb`, `ap-south-1`, Free Plan)  
**Status:** **`CONFIRMED — BACKUP & ISOLATED RESTORE VERIFIED`**

---

## 1. Verified Backup Artifact

- **Path (outside Git repo):** `C:\Users\ASUS\ideagpt-backups\ideagpt_public_20261226_021823.dump`
- **Size:** `44,869 bytes`
- **Format:** PostgreSQL custom archive (`pg_dump --schema=public --format=custom --no-password`, `postgres:17-alpine`)
- **Secret Hygiene:** Password entered via hidden `Read-Host -AsSecureString`; cleared in `finally {}`; zero credentials in Git, disk, or logs.

---

## 2. Archive Validation (`pg_restore --list`) — `PASS` (`10 / 10` Tables)

`ai_artifacts`, `ai_tasks`, `alembic_version`, `evaluation_history`, `evaluations`, `ideas`, `projects`, `provider_credentials`, `roadmaps`, `users`.

---

## 3. Isolated Local Restore Test (`postgres:17-alpine`) — `PASS`

- **Single expected benign warning:** `ERROR: schema "public" already exists` (fresh database already contains `public`).
- **Restored row counts & migration revision (exact match with live Supabase):**
  - `alembic_version`: **`d2e3f4a5b6c7`**
  - `users`: **`2`**
  - `projects`: **`2`**
  - `ideas`: **`1`**
  - `evaluations`: **`1`**
- **Temporary container:** Automatically stopped and removed (`--rm`).

---

## 4. Docker Disk Audit Summary (Companion Report)

See [IDEAGPT_DOCKER_DISK_USAGE_AUDIT.md](file:///c:/Users/ASUS/Desktop/01_STUDY_AND_DEVELOPMENT/STUDY/DEVELOPMENT/PROJECTS/IdeaGPT/IDEAGPT_DOCKER_DISK_USAGE_AUDIT.md):
- `docker_data.vhdx`: `42.53 GB` (`27.73 GB` Build Cache + `13.68 GB` Images + `506.8 MB` Volumes + `1.23 MB` Containers).
- IdeaGPT images account for only `~1.06 GB` (`ideagpt-api:cert-local` `409 MB` + `ideagpt-api:local` `652 MB`); main consumers are Build Cache (`27.73 GB`) and ZeroPhish/HackTrack images.
