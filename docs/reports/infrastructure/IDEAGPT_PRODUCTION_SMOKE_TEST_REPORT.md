# IdeaGPT — Production Read-Only Smoke Test Report

**Date:** 2026-12-26  
**Target:** `https://idea-gpt-web.vercel.app/` & `https://ideagpt-api-prod.onrender.com` (strictly read-only — zero writes, zero accounts created)

| Target | HTTP | Latency | Status |
|---|---:|---:|---|
| `GET https://idea-gpt-web.vercel.app/` | `200` | `579ms` | `VERIFIED` |
| `GET https://idea-gpt-web.vercel.app/sign-in` | `200` | `494ms` | `VERIFIED` |
| `GET https://idea-gpt-web.vercel.app/sign-up` | `200` | `359ms` | `VERIFIED` |
| `GET https://idea-gpt-web.vercel.app/{about,api-docs,changelog,docs,faq,pricing,privacy,security,terms}` | `404` | `110ms–398ms` | `FAILED` (uncommitted locally) |
| `GET https://ideagpt-api-prod.onrender.com/health/live` | `200` | `284ms` | `VERIFIED` (`b27a68d`) |
| `GET https://ideagpt-api-prod.onrender.com/health/ready` | `200` | `698ms` | `VERIFIED` (`postgresql` + `redis` connected) |
| `GET https://ideagpt-api-prod.onrender.com/health/db-diagnostics` (unauth) | `401` | `136ms` | `VERIFIED` |
| `GET https://ideagpt-api-prod.onrender.com/metrics` (unauth) | `401` | `113ms` | `VERIFIED` |
| `GET https://ideagpt-api-prod.onrender.com/api/v1/projects/` (unauth) | `401` | `121ms` | `VERIFIED` |
| `GET https://ideagpt-api-prod.onrender.com/api/v1/users/me` (unauth) | `401` | `105ms` | `VERIFIED` |
| `GET https://ideagpt-api-prod.onrender.com/api/v1/ai/credentials` (unauth) | `401` | `395ms` | `VERIFIED` |
| `GET https://ideagpt-api-prod.onrender.com/api/v1/analytics` (unauth) | `401` | `454ms` | `VERIFIED` |
| `GET https://ideagpt-api-prod.onrender.com/api/v1/search?q=test` (unauth) | `401` | `195ms` | `VERIFIED` |
| `OPTIONS https://ideagpt-api-prod.onrender.com/api/v1/projects/` (Prod origin) | `200` | `136ms` | `VERIFIED` |
