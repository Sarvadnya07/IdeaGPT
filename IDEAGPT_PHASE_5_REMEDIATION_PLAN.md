# IdeaGPT — Phase 5 Integrated Remediation Plan (Dependency-Ordered)

**Date:** 2026-12-26  
**Target Budget:** **`₹0 / month` additional infrastructure cost** (all P0–P2 fixes fit inside Free tiers).

---

## Wave 1 — P0 Security & Dependency Hygiene (Approval Gate A)

### 1.1 Upgrade `orjson` & `certifi` in active `apps/api/requirements.txt` (and audit/remove legacy `api/requirements.txt`)
- **Affected:** `apps/api/requirements.txt` (and `api/requirements.txt` if unused).
- **Evidence:** Dependabot reports `6` critical & `15` high open alerts (`orjson`, `certifi`, plus `PyJWT`, `anyio`, `cryptography`, `starlette` in legacy `api/requirements.txt`).
- **Steps:** Confirm whether `api/` is still referenced anywhere; bump `orjson` and `certifi` to patched versions in `apps/api/requirements.txt`; run `pip check`, backend tests, CI build, deploy to Preview first, then Production.
- **Risk / Rollback:** Low; revert dependency commit on branch & redeploy.
- **Downtime / Cost:** None / `₹0`.
- **Verification:** GitHub Dependabot open critical/high count drops to `0` on active manifests.

### 1.2 Fix 5 × medium CodeQL `py/stack-trace-exposure` & hardcoded `'public'` in `apps/api/app/main.py`
- **Affected:** `apps/api/app/main.py` (`361, 376, 381, 403, 421, 444`), plus optional cleanup of `groq_adapter.py:217` and `ErrorBoundary.tsx:15`.
- **Evidence:** CodeQL open alerts + Phase 3/5 audit.
- **Steps:** Replace raw `str(e)` responses in diagnostic endpoints with generic error labels (logging full details server-side only); replace `'public'` at line `421` with `settings.resolved_db_schema or "public"`.
- **Risk / Rollback:** Low; revert commit.
- **Downtime / Cost:** None / `₹0`.
- **Verification:** CodeQL reports `0` medium `py/stack-trace-exposure` alerts; `/health/ready` and diagnostics return clean responses.

---

## Wave 2 — P1 Auth Separation & Credential Hardening (Approval Gate B)

### 2.1 Switch Production to dedicated Clerk Production keys (`pk_live_...` / `sk_live_...`)
- **Affected:** Clerk Dashboard (Production instance), Vercel `idea-gpt-web` (`Production` scope), Render `ideagpt-api-prod` (`CLERK_PUBLISHABLE_KEY`).
- **Evidence:** Production & Preview currently share dev instance `healthy-sunbeam-68.accounts.dev`.
- **Dependencies:** Custom domain optional; confirm Clerk Production allowed origins & redirect URLs include `https://idea-gpt-web.vercel.app`.
- **Risk / Rollback:** Existing dev-instance sessions sign out once (users re-sign in on Production instance). Rollback by restoring previous keys in Vercel/Render.
- **Downtime / Cost:** Brief redeploy (~1 min) / `₹0` (Clerk Free tier).
- **Verification:** `/dashboard` redirects to Clerk Production domain (not `accounts.dev`); full E2E login + CRUD works.

### 2.2 Rotate `ideagpt_prod_role` password to 32+ char CSPRNG password
- **Affected:** Supabase `ideagpt_prod_role`, Render `ideagpt-api-prod` (`DATABASE_URL`).
- **Dependencies:** Access to Supabase `postgres` password (or intentional reset of `postgres`, which does not affect Preview).
- **Risk / Rollback:** Brief auth window during Render update; keep previous password until Render deploy reports `READY 200`.
- **Downtime / Cost:** ~1 min / `₹0`.
- **Verification:** Fresh `psql` auth succeeds with new password, old password rejected, `/health/ready` `200`.

### 2.3 CSP refinement in `apps/web/next.config.mjs`
- **Affected:** `apps/web/next.config.mjs`.
- **Evidence:** Background redirect notice for `https://*.accounts.dev` in `connect-src` (note: once Wave 2.1 moves Production to Clerk Production domain, add only the actual Clerk Production domain!).
- **Downtime / Cost:** None / `₹0`.

---

## Wave 3 — P2 Operational Hygiene & Reliability (Approval Gate C)

### 3.1 Periodic `production` schema backup script
- **Affected:** `C:\Users\ASUS\ideagpt-backups\` (outside Git repo).
- **Steps:** Adapt `backup-ideagpt-supabase.ps1` to dump `production` schema on demand/weekly and store outside Git.
- **Cost:** `₹0`.

### 3.2 Clean up duplicate Vercel project `ideagpt` & unused Render env var
- **Affected:** Vercel `ideagpt` (`ideagpt.vercel.app` — disconnect Git integration or archive), Render `ideagpt-api-prod` (remove unused `NEXT_PUBLIC_API_URL`).
- **Downtime / Cost:** None / `₹0` (saves Vercel build minutes).

### 3.3 Enable Redis eviction policy / configure real AI provider (optional)
- **Affected:** Upstash `ideagpt-redis` (optional eviction toggle), Render `ideagpt-api-prod` (`GROQ_API_KEY` or `OPENAI_API_KEY` when ready to leave `DEFAULT_PROVIDER=mock`).
- **Cost:** `₹0` for Upstash toggle; AI API usage-based when enabled.

### 3.4 Triage local working tree (`75` modified + `139` untracked files)
- **Affected:** Local branch only.
- **Steps:** Separate UI professionalization edits into a dedicated feature branch via explicit user review; archive/clean old audit markdowns only if approved.
- **Cost:** `₹0`.

---

## Estimated Effort & Total Cost

| Wave | Estimated Effort | Additional Monthly Cost |
|---|---|---|
| Wave 1 (Dependabot + CodeQL `main.py` fixes) | 1–2 hrs | `₹0` |
| Wave 2 (Clerk Production keys + DB password rotation + CSP) | 30–60 min | `₹0` |
| Wave 3 (Backup script + Vercel duplicate cleanup + tree triage) | 30–60 min | `₹0` |
