# IdeaGPT — Bug & Defect Register

**Date:** 2026-12-26

| ID | Priority | Component | Summary | Status | Evidence |
|---|---|---|---|---|---|
| `BUG-01` | **P1** | `apps/api/alembic/env.py` | SQLAlchemy 2.0 implicit autobegin broke `op.get_context().autocommit_block()` in `e3f4a5b6c7d8` | `FIXED AND VERIFIED` | PR #76 (`aa2ecad`), both `preview` & `production` migrated cleanly |
| `BUG-02` | **P1** | `apps/api/app/core/database.py` | CodeQL HIGH: incomplete URL substring sanitization (`"pooler.supabase.com" in parsed.host`) + empty `except` | `FIXED AND VERIFIED` | PR #76 (`f380fc5`), strict `is_supabase_pooler_host()` + tests |
| `BUG-03` | **P2** | `apps/api/app/main.py` | 5 × CodeQL `py/stack-trace-exposure` + hardcoded `table_schema = 'public'` (`main.py:421`) | `FIXED AND VERIFIED` | PR #77 (`b27a68d`), deployed live to Prod & Preview |
| `BUG-04` | **P2** | Vercel / Clerk Config | Production & Preview share Clerk dev instance (`healthy-sunbeam-68.accounts.dev`) | **Open** | Gate B pending |
| `BUG-05` | **P2** | `apps/web/app/{about,docs,pricing,...}` | 9 static public pages return `HTTP 404` on live Production (uncommitted locally) | **Open** | Exist only in local uncommitted working tree |
| `BUG-06` | **P3** | `apps/web/components/execution/mermaid-diagrams/mermaid-diagrams.tsx:49` | Untracked draft component uses `dangerouslySetInnerHTML` without `securityLevel: "strict"` / `DOMPurify` | **Open** | Not deployed in Prod; fix before committing |
| `BUG-07` | **P3** | `apps/web/next.config.mjs` | CSP `connect-src` missing `https://*.accounts.dev` (causes redirect notice with dev Clerk) | **Open** | Superseded once Gate B moves Prod to `pk_live_` domain |
| `BUG-08` | **P3** | Vercel `ideagpt` | Duplicate project auto-builds every push to `main` with zero `NEXT_PUBLIC_*` vars | **Open** | Gate C cleanup |
| `BUG-09` | **P4** | `apps/api/app/ai/gateway/providers/groq_adapter.py:217` | CodeQL warning: unreachable statement | **Open** | Non-blocking |
| `BUG-10` | **P4** | `apps/web/components/shared/ErrorBoundary.tsx:15` | CodeQL warning: unused/undefined state property | **Open** | Non-blocking |
