# IdeaGPT — Post-Push Preview Verification

**Date:** 2026-12-26  
**Target Commit:** `6f41e709359bca3bfb3116d9bf827adb0aadf5da` (`6f41e70`, branch `fix/ghcr-oci-label`)  
**Mode:** Strictly read-only. Zero manual deploys, settings changes, or SQL executed.

---

## 1. Auto-Deploy Verification Summary

| Service / Project | Deploy ID | Commit SHA | Status | Duration | Timestamp (IST) | URL |
|---|---|---|---|---|---|---|
| **Render `ideagpt-api-preview`** | `dep-dcnd1pc9v7es73c88u10` | `6f41e709359bca3bfb3116d9bf827adb0aadf5da` | **`Live`** (`Auto-Deploy`) | `40.1s` | `Dec 26, 2026 1:54:05 AM` | `https://ideagpt-api-preview.onrender.com` |
| **Vercel `idea-gpt-web` (Preview)** | `8ymu5S1wz8A3ZKJLuX1ZcLkVAUAr` | `6f41e709359bca3bfb3116d9bf827adb0aadf5da` | **`Ready`** | `18s` | `Dec 26, 2026 1:54:25 AM` | `https://idea-gpt-ebujn88e0-sarvadnya07s-projects.vercel.app/` |
| **Vercel `ideagpt` (Duplicate Preview)** | `5GmzFirH86KeTcsdVUfzsPeKkmdN` | `6f41e709359bca3bfb3116d9bf827adb0aadf5da` | **`Ready`** | `25s` | `Dec 26, 2026 1:54:51 AM` | `https://ideagpt-jc0nh19ie-sarvadnya07s-projects.vercel.app/` |

---

## 2. Live Backend Endpoint Responses

```json
GET https://ideagpt-api-preview.onrender.com/health/live → HTTP 200
{"status":"live","service":"IdeaGPT API","version":"1.0.0","git_sha":"6f41e709359bca3bfb3116d9bf827adb0aadf5da"}

GET https://ideagpt-api-preview.onrender.com/health/ready → HTTP 200
{"status":"ready","database":"connected","database_backend":"postgresql","redis":"connected"}
```

- **Reported `git_sha` matches pushed commit exactly** (`6f41e709359bca3bfb3116d9bf827adb0aadf5da`).
- **Database:** `postgresql` (`connected`).
- **Redis:** `connected` (now running `<env>:*` namespacing code).

---

## 3. Production & Safety Confirmation

- **`origin/main`:** `f816a6bdc1b5f859f81511c3d74a08b761036b79` (**unchanged**).
- **Vercel `idea-gpt-web` Production:** `DPipa22ZPciNdqWbQS2N7e4BUACE` (`f816a6bdc1b5f859f81511c3d74a08b761036b79`, `Ready`, `Dec 24, 2026 6:46:14 PM IST`, **unchanged**).
- **Supabase, env vars, and billing:** **unchanged**.
