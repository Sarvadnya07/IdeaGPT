# IdeaGPT — Application Security Audit

**Date:** 2026-12-26  
**Frameworks referenced:** OWASP Top 10 / ASVS

| Domain | Status | Evidence |
|---|---|---|
| **SQL Injection** | `VERIFIED` | Parameterized SQLAlchemy/text queries; `main.py:421` parameterized `:schema` in PR #77 (`b27a68d`) |
| **Stack-Trace Exposure** | `FIXED AND VERIFIED` | 5 × CodeQL `py/stack-trace-exposure` remediated in PR #77 (`b27a68d`) |
| **SSRF / Hostname Validation** | `FIXED AND VERIFIED` | Strict `is_supabase_pooler_host()` in `database.py` (PR #76 `f380fc5`) |
| **XSS (`dangerouslySetInnerHTML`)** | `VERIFIED` (deployed) / `FAILED` (untracked draft) | `MermaidViewer.tsx:49` sets `securityLevel: "strict"`. Untracked draft `mermaid-diagrams.tsx:49` renders raw `svg` without `securityLevel: "strict"` or `DOMPurify` (not deployed in Prod) |
| **Reverse Tabnabbing (`target="_blank"`)** | `VERIFIED` | Sampled links include `rel="noopener noreferrer"` |
| **Frontend Security Headers** | `VERIFIED` | `HSTS` (`preload`), `nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `CSP` live on `idea-gpt-web.vercel.app` |
| **Dependencies (`pip-audit`, Dependabot)** | `VERIFIED` (CI green) | CI `pip-audit` passes; `47` Dependabot alerts on GitHub are stale pre-PR-#69 alerts (`apps/api/requirements.txt` & `api/requirements.txt` both exclude `orjson` and pin patched versions) + `8` medium/low in `pnpm-lock.yaml` |
| **Clerk Prod/Preview Separation** | `FAILED` | Shared dev instance `healthy-sunbeam-68.accounts.dev` (Gate B) |
| **Backend Response Security Headers** | `NOT VERIFIED` | `ideagpt-api-prod` JSON responses omit `X-Content-Type-Options` / `X-Frame-Options` |
| **Destructive / Exploit Testing on Prod** | `NOT APPLICABLE` | Prohibited on live Production |
