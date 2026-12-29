# IdeaGPT — Production Environment Variable Matrix

**Date:** 2026-12-26  
**Scope:** Backend (`ideagpt-api-prod`, Render) and Frontend (`idea-gpt-web`, Vercel `Production`)  
**Secret Policy:** Zero actual secret values included. Never copy Preview secrets or Preview database URLs into Production.

---

## 1. Backend Variables (Render `ideagpt-api-prod`)

| Variable name | Purpose | Required | Source | Secret/public | Production requirement |
|---|---|---|---|---|---|
| `APP_ENV` | Controls fail-closed validation, logging, echo | **Yes** | Manual config | Public | Must be `production` (fails closed on SQLite, `*` CORS, missing Clerk/encryption keys) |
| `DATABASE_URL` | Primary PostgreSQL async connection string | **Yes** | Dedicated Production Supabase project | **Secret** | `postgresql+asyncpg://...` with `?sslmode=require`; **must NOT be Preview DB or SQLite** |
| `REDIS_URL` | Distributed cache, rate-limit storage, readiness check | **Yes** | Dedicated Production Upstash Redis | **Secret** | TLS `rediss://default:<token>@<prod-host>:6379`; **must NOT be Preview Redis** |
| `CLERK_PUBLISHABLE_KEY` | Derives Clerk issuer & public JWKS endpoint | **Yes** | Clerk Production app (`pk_live_...`) | Public | Must match Vercel Production `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` |
| `CLERK_SECRET_KEY` | Clerk backend API calls (if used) | Optional | Clerk Production app (`sk_live_...`) | **Secret** | Never expose in `NEXT_PUBLIC_*` |
| `CLERK_JWT_ISSUER` | Explicit strict JWT `iss` validation override | Recommended | Clerk Production instance | Public | Explicit `https://<clerk-prod-domain>` recommended in production |
| `CLERK_AUTHORIZED_PARTY` | Optional `azp` claim restriction | Optional | Production frontend origin | Public | Set to `https://idea-gpt-web.vercel.app` (or custom domain) |
| `CLERK_JWT_TEST_SECRET` | HS256 test tokens (`APP_ENV=test` only) | **FORBIDDEN** | N/A | **Secret** | **Must NOT be set** (`validate_production_config()` raises fatal error) |
| `CREDENTIAL_ENCRYPTION_KEY` | Derives Fernet key for BYOK vault encryption | **Yes** | Newly generated CSPRNG / Fernet key | **Secret** | Unique to Production; **changing it invalidates stored encrypted BYOK keys** |
| `CORS_ORIGINS` | Allowed frontend origins (comma-separated) | **Yes** | Manual config | Public | `https://idea-gpt-web.vercel.app` (plus custom domain if added); **no `*`** |
| `CORS_ORIGIN_REGEX` | Optional regex for Preview origins | No (Prod) | N/A | Public | Leave unset on Production |
| `FORWARDED_ALLOW_IPS` | Trusted proxy IPs/CIDRs for client IP resolution | Recommended | Render proxy topology | Public | **Must NOT be `*`** (blocked by production validator) |
| `RATE_LIMIT_ENABLED` | Enables SlowAPI abuse protection | **Yes** | Manual config | Public | `true` |
| `RATE_LIMIT_STORAGE_URL` | Optional dedicated Redis URI for rate limits | Optional | Defaults to `REDIS_URL` | **Secret** | Leave unset to reuse Production `REDIS_URL` |
| `DEFAULT_PROVIDER` | Default LLM provider identifier | **Yes** | Manual config | Public | Set to configured provider (`groq`, `openai`, `gemini`); avoid `mock` in live prod |
| `GROQ_API_KEY` | Groq inference API key | Conditional | Groq Console | **Secret** | Required if `DEFAULT_PROVIDER=groq` / `ENABLE_GROQ=true` |
| `GROQ_BASE_URL` | Groq OpenAI-compatible base URL | Optional | Default `https://api.groq.com/openai/v1` | Public | Use default |
| `ENABLE_GROQ` | Enables Groq provider | Optional | Manual config | Public | `true` if `GROQ_API_KEY` set |
| `OPENAI_API_KEY` | OpenAI inference API key | Conditional | OpenAI Platform | **Secret** | Required if `ENABLE_OPENAI=true` |
| `ENABLE_OPENAI` | Enables OpenAI provider | Optional | Manual config | Public | `false` unless key configured |
| `GEMINI_API_KEY` | Google Gemini API key | Conditional | Google AI Studio | **Secret** | Required if `ENABLE_GEMINI=true` |
| `ENABLE_GEMINI` | Enables Gemini provider | Optional | Manual config | Public | `false` unless key configured |
| `ANTHROPIC_API_KEY` | Anthropic API key | Optional | Anthropic Console | **Secret** | Only if Anthropic provider enabled |
| `TAVILY_API_KEY` | Web-grounded research search API key | Optional | Tavily Dashboard | **Secret** | Enables live grounded market/competitor/risk research |
| `METRICS_SCRAPE_TOKEN` | Bearer token for `/metrics` and `/health/config` | Recommended | Newly generated CSPRNG token | **Secret** | Keep private for operational monitoring |

---

## 2. Frontend Variables (Vercel `idea-gpt-web` — `Production` Scope ONLY)

| Variable name | Purpose | Required | Source | Secret/public | Production requirement |
|---|---|---|---|---|---|
| `NEXT_PUBLIC_API_URL` | Canonical backend HTTPS base URL | **Yes** | Dedicated Render Production service | Public | `https://<verified-prod-host>/api/v1` (currently **MISSING** for Production) |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Frontend Clerk SDK initialization | **Yes** | Clerk Production app (`pk_live_...`) | Public | Must match Render `CLERK_PUBLISHABLE_KEY` |
| `CLERK_SECRET_KEY` | Server-side Next.js Clerk middleware verification | **Yes** | Clerk Production app (`sk_live_...`) | **Secret** | Production-scoped secret (never `NEXT_PUBLIC_*`) |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | Sign-in route path | **Yes** | Existing config | Public | `/sign-in` |
| `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | Sign-up route path | **Yes** | Existing config | Public | `/sign-up` |
| `NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL` | Post-sign-in redirect | **Yes** | Existing config | Public | `/dashboard` |
| `NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL` | Post-sign-up redirect | **Yes** | Existing config | Public | `/dashboard` |
