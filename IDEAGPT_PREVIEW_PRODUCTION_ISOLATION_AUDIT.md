# IdeaGPT — Preview vs Production Isolation Audit

**Timestamp:** 2026-12-26T01:23+05:30  
**Mode:** Strictly read-only code & infrastructure evidence audit.

---

## Isolation Matrix (Observed Code & Cloud Evidence)

| Layer | Isolation Mechanism Present? | Evidence | Sharing Risk | Classification |
|---|---|---|---|---|
| **Vercel Frontend** | Yes (separate scopes) | `idea-gpt-web` separates `Preview` vs `Production` env vars; `ideagpt` duplicates builds | Low (extra build minutes) | **CONFIRMED** |
| **Render Backend** | Only Preview exists | `ideagpt-api-preview` tracks `fix/ghcr-oci-label`; no Production backend exists | Cannot isolate without a second service | **CONFIRMED** |
| **PostgreSQL (Supabase)** | None at app/table level | Single schema `public` (10 tables), Alembic head `e3f4a5b6c7d8`; `Dockerfile:42` does **not** auto-run migrations | **HIGH:** Preview writes/deletes and schema tests would contaminate or corrupt Production user data | **CONFIRMED** |
| **Redis — Evaluation Cache** | **NO** | `apps/api/app/services/cache_service.py:45-46`: `raw_key = f"eval:{prompt_version}:{provider}:{model}:{idea_hash}"` (no `APP_ENV` prefix!) | **HIGH:** Preview mock/test outputs can poison Production cache hits | **CONFIRMED** |
| **Redis — Rate Limiting** | **NO** | `apps/api/app/core/rate_limit.py:26-49`: keys are `user:{id}` / `ip:{ip}` (no `APP_ENV` prefix!) | **HIGH:** Preview testing can consume Production users' rate limits | **CONFIRMED** |
| **Clerk Auth** | Scoped on Vercel | `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` is `Production and Preview` on `idea-gpt-web` | **MEDIUM:** Verify whether `Production` uses `pk_live_...` vs `pk_test_...` (not exposed in audit) | **PARTIALLY CONFIRMED** |
| **Credential Vault Encryption** | Per-service env var | `CREDENTIAL_ENCRYPTION_KEY` hashes to Fernet key; no rotation mechanism | Reusing keys across Preview/Prod widens blast radius | **CONFIRMED** |
| **CORS** | Configured via env | `ideagpt-api-preview` allows `idea-gpt-web.vercel.app` + `CORS_ORIGIN_REGEX` | Keep `CORS_ORIGIN_REGEX` unset on Production | **CONFIRMED** |

---

## Key Conclusion

- **Sharing PostgreSQL** between Preview and Production is **unsafe** because there is no tenant/environment discriminator in the schema (`public`).
- **Sharing Redis** between Preview and Production is **currently unsafe** because neither `cache_service.py` nor `rate_limit.py` prefixes keys with `APP_ENV`! *(A tiny code change adding `{APP_ENV}:` prefix to cache & rate-limit keys would allow safe logical isolation in a single Redis instance — though separate DBs remain cleaner for Production.)*
- **Dockerfile safety (`CONFIRMED`):** `apps/api/Dockerfile:42` does **not** auto-run `alembic upgrade head` on container boot, preventing accidental migrations during Preview deploys.
