# IdeaGPT — Minimum Safe Production Architecture

**Timestamp:** 2026-12-26T01:23+05:30  
**Mode:** Strictly read-only recommendation based on confirmed evidence.

---

## Resource Decision Table

| Resource | Current IdeaGPT Setup | Actual Issue | Separate Preview/Production Required? | Cheapest Safe Option |
|---|---|---|---|---|
| **Vercel** | `idea-gpt-web` (canonical) + `ideagpt` (duplicate) | `Production` missing `NEXT_PUBLIC_API_URL` & `f816a6b` lacks `getApiBaseUrl()` | Already separated by Vercel `Preview` / `Production` scopes | **₹0/mo** (Vercel Hobby; pause duplicate `ideagpt` when approved) |
| **Render** | `ideagpt-api-preview` only (Free Docker) | No Production service; Free tier sleeps after 15m & shares 750h pool | **YES** (for isolation + no 15m sleep) | **`$7/mo` (~₹590–₹600)** Render Starter for Prod; keep Preview on Free |
| **PostgreSQL (Supabase)** | `IdeaGPT` (`25.79/500 MB`, `6/60` conns, **no backups**); Org at **`2/2` active projects** | Hard `2/2` org limit + no `APP_ENV` isolation in schema + no backups on Free | **YES** (data safety & no backups on Free) | **`$25/mo` (~₹2,100–₹2,150)** Supabase Pro for dedicated backed-up Prod DB |
| **Redis (Upstash)** | `ideagpt-redis` (`40/500k` cmds, `0` keys, TLS) | `cache_service.py` & `rate_limit.py` lack `APP_ENV` key prefix | **Recommended YES** *(or add `APP_ENV:` prefix in code to share safely at low volume!)* | **`$0/mo`** (with code key-prefixing!) **or ~$0–$2/mo (~₹0–₹170)** Upstash PAYG dedicated Prod DB |
| **Clerk** | Key configured for `Production and Preview` on `idea-gpt-web` | Verify `Production` uses `pk_live_...` / `sk_live_...` | **YES** (for real user separation) | **₹0/mo** (Clerk Free up to 10k MAUs) |

---

## Direct Answers to Your Five Questions

1. **Does IdeaGPT actually need separate PostgreSQL databases for Preview and Production?**  
   **YES** — the schema has no environment isolation (`public` holds all 10 tables), so Preview writes/tests would contaminate Production data, and Supabase Free provides **zero backups**. Additionally, `Sarvadnya07's Org` is already at **`2/2` active free projects**.
2. **Does IdeaGPT actually need separate Redis databases for Preview and Production?**  
   **Currently YES** — `cache_service.py:45-46` and `rate_limit.py:26-49` do **not** prefix keys with `APP_ENV`, so sharing causes cache collisions and shared rate-limit throttling. *(If you add a tiny `{APP_ENV}:` prefix in code, Upstash's `40/500k` command headroom could easily hold both at ₹0.)*
3. **Does IdeaGPT actually need a paid Render Production service?**  
   **For reliable Production: YES (`$7/mo` Starter)** — Free sleeps after 15 min idle (~1 min cold start) and shares `750 hrs/mo` across all free services (`ideagpt-api-preview`, `newslens-api`, and any prod service). *For non-critical testing only, Free currently has `736.17` hrs remaining this month.*
4. **Can the existing free-tier resources safely support both environments?**  
   **NO** — not safely for real Production users, because: (a) Supabase Free has **no backups** and **no 3rd active project slot** (`2/2` used), (b) Redis keys lack `APP_ENV` prefixes, and (c) Render Free sleeps after 15 min idle.
5. **What is the minimum additional monthly cost required to make IdeaGPT Production reliable?**  
   - **Recommended reliable minimum:** **~₹2,700–₹2,900/mo** (`$7` Render Starter + `$25` Supabase Pro + `~$0–$2` Upstash PAYG, excluding optional LLM API spend & custom domain).
   - **Absolute lowest-cost compromise (with risk):** **~₹590–₹600/mo** (`$7` Render Starter only) *if* you pause an unused Supabase Free project (`smartcare-production` is active, so that requires a trade-off) and add `{APP_ENV}:` Redis key prefixing — accepting **zero DB backups** and **7-day auto-pause risk**.

---

## Deployment Readiness Verdict

**`BLOCKED_BY_CONFIRMED_CONFIGURATION_ISSUES`**

*(Approval-required actions only — none executed: provision Production backend, supply Production DB/Redis/Clerk keys, add Production `NEXT_PUBLIC_API_URL`, pause/disconnect duplicate `ideagpt` Vercel project, push `6588523` to Preview, then merge `1bca2b5`–`6588523` into `main`.)*
