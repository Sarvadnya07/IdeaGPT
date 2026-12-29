# IdeaGPT — Phase 4 Gate 2B: Render Production Provisioning Report

**Date:** 2026-12-26  
**Status:** **`PROVISIONED — 4 SECRETS PENDING BEFORE GATE 3 DEPLOYMENT`**  
**Password Rotation:** **Skipped (none performed)**  
**Production Deployment:** **None (initial auto-deploy `dep-dcnem36c6qcc73d5p7ag` canceled at `13.7s`)**

---

## 1. Render Service Configuration (`ideagpt-api-prod`)

| Setting | Status | Value |
|---|---|---|
| Service name | `CONFIGURED` | `ideagpt-api-prod` |
| Service ID | `VERIFIED` | `srv-dcnem2mc6qcc73d5p5og` |
| Public URL | `VERIFIED` | `https://ideagpt-api-prod.onrender.com` |
| Repository | `CONFIGURED` | `Sarvadnya07/IdeaGPT` |
| Branch | `CONFIGURED` | `fix/ghcr-oci-label` *(temporary until PR merges to `main`)* |
| Runtime / Root Directory | `CONFIGURED` | `Docker` / `apps/api` |
| Region | `CONFIGURED` | `Singapore (Southeast Asia)` |
| Plan / Cost | `VERIFIED` | **`Free` (`$0 / month`, 0.1 CPU, 512 MB RAM, no payment card)** |
| Health Check Path | `CONFIGURED` | `/health/live` |
| Auto-Deploy | `CONFIGURED` | **`Off`** |
| Initial Deploy | `VERIFIED` | `dep-dcnem36c6qcc73d5p7ag` → **`Canceled`** (`13.7s`, before startup) |

---

## 2. Environment Variable Status

### Non-Secret Variables (`CONFIGURED` — 7 total)
| Variable | Value | Status |
|---|---|---|
| `APP_ENV` | `production` *(enables `production:*` Redis namespace & fail-closed checks)* | `CONFIGURED` |
| `DB_SCHEMA` | `production` | `CONFIGURED` |
| `DB_POOL_SIZE` | `5` | `CONFIGURED` |
| `DB_MAX_OVERFLOW` | `5` | `CONFIGURED` |
| `CORS_ORIGINS` | `https://idea-gpt-web.vercel.app` *(exact Production origin only)* | `CONFIGURED` |
| `RATE_LIMIT_ENABLED` | `true` | `CONFIGURED` |
| `DEFAULT_PROVIDER` | `mock` | `CONFIGURED` |

### Secret Variables (`BLOCKED` — Pending Direct Entry in Render Dashboard)
| Variable | Required Source / Format | Status |
|---|---|---|
| `DATABASE_URL` | `postgresql://ideagpt_prod_role.nvsxsiyowdfwuzfmmbvb:<URL_ENCODED_EXISTING_PROD_PASSWORD>@aws-0-ap-south-1.pooler.supabase.com:5432/postgres?sslmode=require` | `BLOCKED` (existing password not accessible to agent; user enters directly in Render) |
| `REDIS_URL` | Upstash `rediss://...` TLS URL (`APP_ENV=production` isolates keys under `production:*`) | `BLOCKED` (enter directly in Render; never copy Preview secrets in chat) |
| `CLERK_PUBLISHABLE_KEY` | Clerk Production publishable key (`pk_live_...`, distinct from Preview) | `BLOCKED` (enter directly in Render) |
| `CREDENTIAL_ENCRYPTION_KEY` | Fresh persistent Fernet key (distinct from Preview; **back up securely in password manager** — losing it makes encrypted BYOK vault records unreadable) | `BLOCKED` (enter directly in Render) |

---

## 3. Redis, DB & Encryption Isolation Checks

| Check | Status | Notes |
|---|---|---|
| Production Redis namespace | `VERIFIED` | `APP_ENV=production` → `production:*` in `apps/api/app/core/redis.py` (distinct from Preview's `preview:*`) |
| Preview Redis namespace | `VERIFIED` | `ideagpt-api-preview` untouched (`APP_ENV=staging` → `preview:*`) |
| Production CORS | `CONFIGURED` | Restricted strictly to `https://idea-gpt-web.vercel.app` |
| Production DB schema/role | `VERIFIED` | `production` / `ideagpt_prod_role` (`10/10` tables, `e3f4a5b6c7d8`, `0/0` rows, no changes performed) |
| Password rotation | `VERIFIED` | **None performed** (explicitly skipped) |
| Preview / `public` / Vercel / Git | `VERIFIED` | All untouched |

---

## 4. Exact Next Step (Gate 3 — Production Backend Deployment)

1. Directly in Render **`ideagpt-api-prod` → Environment** (`https://dashboard.render.com/web/srv-dcnem2mc6qcc73d5p5og/env`), add the **4 secret variables** above (`DATABASE_URL`, `REDIS_URL`, `CLERK_PUBLISHABLE_KEY`, fresh `CREDENTIAL_ENCRYPTION_KEY`).
   *(Tip: generate a fresh Fernet key locally without printing it to chat via `python -c "from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())"`, save it in your password manager, and paste it straight into Render.)*
2. Click **Save** (Auto-Deploy is `Off`).
3. Reply with your approval for **Gate 3 — Deploy `ideagpt-api-prod` and run live backend verification**.
