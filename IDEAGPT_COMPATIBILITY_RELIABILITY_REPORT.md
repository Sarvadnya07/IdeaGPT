# IdeaGPT — Compatibility & Reliability Report

**Date:** 2026-12-26

- **Verified browser:** Chromium (Antigravity browser E2E on both Preview & Production).
- **Firefox / WebKit / physical mobile devices:** `NOT TESTED`.
- **Resilience verified:**
  - Fail-closed startup validation (`APP_ENV=production` rejects SQLite, wildcard CORS, missing Clerk issuer, missing `CREDENTIAL_ENCRYPTION_KEY`) — `VERIFIED` live during Phase 4 Gate 3.
  - `/health/ready` returns `HTTP 503` when DB/Redis unavailable — `VERIFIED` live during Phase 4 Gate 3.
  - Graceful shutdown disposes SQLAlchemy engine & Redis pool — `VERIFIED` in `apps/api/app/main.py:76-89`.
  - Redis unavailable falls back to in-memory cache with warning log — `VERIFIED` live.
- **Known Free-tier constraint:** Render Free sleeps on idle (~20–30s cold start).
