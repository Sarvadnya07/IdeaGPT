# IdeaGPT — Phase 5 Test & Acceptance Matrix

**Date:** 2026-12-26  
**Note:** No Production test records were created during the Phase 5 read-only audit.

| Area | Test Case | Expected Result | Current Status |
|---|---|---|---|
| **Auth** | Unauthenticated `GET /api/v1/projects/` | `HTTP 401` | `VERIFIED HEALTHY` |
| **Auth** | Unauthenticated `/dashboard` redirect | Redirects to Clerk sign-in | `VERIFIED HEALTHY` |
| **Auth** | Production uses dedicated Clerk `pk_live_` instance | Does NOT redirect to `accounts.dev` | `VERIFIED ISSUE` (shares dev instance — Wave 2.1) |
| **Auth** | Session expiry & sign-out | Clears session & blocks protected routes | `NOT VERIFIED` (run after Wave 2.1) |
| **Projects CRUD** | Create project via UI → persists across reload → DB row in `production.projects` | `POST 201`, `GET 200`, absent from `preview`/`public` | `VERIFIED HEALTHY` (Phase 4 Gate 5) |
| **Projects CRUD** | Delete project via UI → soft-deleted (`deleted_at` set) | `DELETE 200`, hidden from UI/API | `VERIFIED HEALTHY` (Phase 4 Gate 5) |
| **Cross-Tenant** | User B attempts to read/update/delete User A's project | `HTTP 403` / `404` | `NOT VERIFIED` (requires 2 test accounts post-Wave 2.1) |
| **AI Workflows** | Idea submission, AI evaluation, roadmap, PRD generation | Real structured output via configured provider | `NOT VERIFIED` (`DEFAULT_PROVIDER=mock`) |
| **Redis** | Rate-limit headers & key prefix isolation | `production:*` keys never collide with `preview:*` | `NOT VERIFIED` live (`0` keys currently; code verified) |
| **Security Headers** | `HSTS`, `nosniff`, `DENY`, `Referrer-Policy`, `CSP` on frontend | Present & valid | `VERIFIED HEALTHY` |
| **Security Scans** | Dependabot critical/high on active manifests | `0` open critical/high | `VERIFIED ISSUE` (Wave 1.1) |
| **Security Scans** | CodeQL `py/stack-trace-exposure` | `0` open medium/high/critical | `VERIFIED ISSUE` (Wave 1.2) |
| **Performance** | Warm `/health/live`, `/health/ready`, `/api/v1/projects/` | `< 1000ms` | `VERIFIED HEALTHY` (`161ms–667ms`) |
| **Responsive UI** | Desktop, tablet, mobile layouts & error/loading states | Zero layout overflow or broken navigation | `NOT VERIFIED` |
| **Recovery** | Restore `production` backup into isolated local Postgres | Exact table/row match | `NOT VERIFIED` (`public` backup verified; Wave 3.1 adds `production`) |
