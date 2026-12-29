# IdeaGPT — Authorization & Security Test Report

**Date:** 2026-12-26

| Control | Status | Evidence |
|---|---|---|
| Unauthenticated API rejection (`401`) | `VERIFIED` | All 7 probed Production protected endpoints returned `401` |
| Backend JWT verification without `CLERK_SECRET_KEY` | `VERIFIED` | Public JWKS derived from `CLERK_PUBLISHABLE_KEY`; verified live on Prod & Preview |
| Cross-schema DB isolation (`ideagpt_prod_role` / `ideagpt_preview_role`) | `VERIFIED` | Live Session Pooler TLSv1.3 negative tests returned `permission denied` across opposite schema & `public` |
| Stack-trace exposure in `/health/db-diagnostics` | `FIXED AND VERIFIED` | PR #77 (`b27a68d`) sanitized all 5 `py/stack-trace-exposure` locations; deployed live on Prod & Preview |
| Strict Supabase pooler hostname validation | `FIXED AND VERIFIED` | PR #76 (`f380fc5` → `3096164`) added `is_supabase_pooler_host()` with lookalike rejection tests |
| Clerk Production vs Preview instance separation | `FAILED` (config) | Both currently share dev instance `healthy-sunbeam-68.accounts.dev` (tracked in Phase 5 Gate B) |
| Live two-user IDOR test on Production | `NOT TESTED` | Forbidden against Production; covered by local unit tests (`test_auth.py`, `test_security_hardening.py`) |
