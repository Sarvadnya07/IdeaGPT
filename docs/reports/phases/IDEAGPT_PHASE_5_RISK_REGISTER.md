# IdeaGPT — Phase 5 Ranked Risk Register

**Date:** 2026-12-26

| Rank | ID | Risk / Finding | Classification | Severity | Likelihood | Impact | Current Mitigation | Planned Remediation |
|---:|---|---|---|---|---|---|---|---|
| 1 | `R-01` | Active `apps/api/requirements.txt` contains vulnerable `orjson` & `certifi` (`6` critical / `15` high across repo incl. legacy `api/requirements.txt`) | `VERIFIED ISSUE` | **Critical** | Medium | High | Strict input validation & JSON limits | Wave 1.1: upgrade `orjson`/`certifi` + remove/update legacy `api/` |
| 2 | `R-02` | Production & Preview share Clerk dev instance (`healthy-sunbeam-68.accounts.dev`) | `VERIFIED ISSUE` | **High** | High | High | Separate DB schemas & Redis namespaces | Wave 2.1: dedicated Clerk Production `pk_live_`/`sk_live_` keys |
| 3 | `R-03` | No automated database backups on Supabase Free tier (`production` has no scheduled dump yet) | `VERIFIED ISSUE` | **High** | Low–Med | High | Local restore-verified `public` backup exists | Wave 3.1: periodic `production` `pg_dump` script |
| 4 | `R-04` | `5 × medium` CodeQL `py/stack-trace-exposure` in `apps/api/app/main.py` diagnostic endpoints | `VERIFIED ISSUE` | **Medium** | Medium | Medium | Production auth/fail-closed config | Wave 1.2: sanitize exception responses & use `settings.resolved_db_schema` |
| 5 | `R-05` | `ideagpt_prod_role` password rotation skipped (8-char test password in use) | `RECOMMENDATION` | **Medium** | Low | High | Least-privilege role, TLS, no `public`/`preview` access | Wave 2.2: rotate to 32+ char CSPRNG password |
| 6 | `R-06` | Render Free-tier idle cold starts (~20–30s wake-up) | `VERIFIED ISSUE` | **Medium** | High | Low–Med | Acceptable for ₹0 MVP | Monitor latency; upgrade only when traffic justifies |
| 7 | `R-07` | Duplicate Vercel project `ideagpt` (`ideagpt.vercel.app`) builds every push to `main` | `VERIFIED ISSUE` | **Low** | High | Low | Zero `NEXT_PUBLIC_*` vars on duplicate | Wave 3.2: disconnect Git integration or archive |
| 8 | `R-08` | Large uncommitted local working tree (`75` modified + `139` untracked) | `VERIFIED ISSUE` | **Low** | Medium | Low–Med | `stash@{0}` preserved | Wave 3.4: isolate UI edits onto feature branch |
| 9 | `R-09` | Upstash eviction disabled (`0 B / 250 MB` currently) | `RECOMMENDATION` | **Low** | Low | Low–Med | Very low usage (`97 / 500k` commands) | Wave 3.3: enable eviction when traffic grows |
| 10 | `R-10` | Harmless `NEXT_PUBLIC_API_URL` present on Render `ideagpt-api-prod` | `RECOMMENDATION` | **Low** | Low | None | Backend ignores frontend var | Wave 3.2: remove for cleanliness |
