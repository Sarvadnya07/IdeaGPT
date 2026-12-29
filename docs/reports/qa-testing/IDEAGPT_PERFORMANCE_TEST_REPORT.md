# IdeaGPT — Performance Test Report

**Date:** 2026-12-26

## Measured Warm Production / Preview Latencies
| Endpoint | HTTP | Measured Latency | Status |
|---|---:|---:|---|
| `https://idea-gpt-web.vercel.app/` | `200` | `579ms` | `VERIFIED` |
| `https://idea-gpt-web.vercel.app/sign-in` | `200` | `494ms` | `VERIFIED` |
| `https://idea-gpt-web.vercel.app/sign-up` | `200` | `359ms` | `VERIFIED` |
| `https://ideagpt-api-prod.onrender.com/health/live` | `200` | `284ms` | `VERIFIED` |
| `https://ideagpt-api-prod.onrender.com/health/ready` | `200` | `698ms` | `VERIFIED` |
| `https://ideagpt-api-prod.onrender.com/api/v1/projects/` (unauth) | `401` | `121ms` | `VERIFIED` |
| `https://ideagpt-api-prod.onrender.com/api/v1/users/me` (unauth) | `401` | `105ms` | `VERIFIED` |
| `https://ideagpt-api-preview.onrender.com/health/ready` | `200` | `960ms` | `VERIFIED` |

## Build & Resource Notes
- **Next.js `16.5.3` Turbopack build:** compiled `6.4s`, TypeScript `3.0s`, `30/30` static pages in `547ms`.
- **Render Free-tier cold start:** ~20–30s on idle wake-up (known Free-tier constraint).
- **Lighthouse / Core Web Vitals (`LCP`, `INP`, `CLS`) & Load Testing:** `NOT TESTED` (no load tests allowed on Production).
