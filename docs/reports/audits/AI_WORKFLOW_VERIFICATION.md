# AI WORKFLOW VERIFICATION — IdeaGPT

Date: 2026-12-25
Scope: current working tree. Static contract verification + existing automated tests. Live authenticated AI execution was NOT run (no authorized Clerk session; Preview frontend is SSO-protected).

## 1. Base URL and request chain (current)

- `apps/web/lib/api/base-url.ts`: `getApiBaseUrl()` returns `NEXT_PUBLIC_API_URL` (production guard now rejects loopback/malformed). Base URL includes `/api/v1`.
- `apps/web/lib/api/client.ts:18-44`: Axios `baseURL = getApiBaseUrl()`, 45s timeout, JSON header; request interceptor attaches Clerk Bearer token (dev test-token fallback only outside production); 403/401/etc. errors go through `normalizeApiError`.
- `apps/web/hooks/useAITask.ts:73-82`: SSE `fetch(baseUrl + "/ai/tasks/{id}/stream")` with Bearer token.
- Backend mounts: `apps/api/app/main.py:129` (`ai_routes` at `/api/v1`), `:130` (credentials at `/api/v1`); `apps/api/app/api/routes/ai/__init__.py:14` (`prefix="/ai"`), includes ops, labs, artifacts, tasks, strategy, execution.

**No `/ai/v1` path exists in the frontend. The previously disproven prefix mismatch is still not present.**

## 2. AI workflow inventory and route contract

| Workflow | Frontend | Request | Backend route | Auth | Persistence / result |
|---|---|---|---|---|---|
| Market research (grounded) | `app/(dashboard)/ai-analysis/page.tsx:113` | `POST /ai/market-grounded` | `labs.py:328` | `get_current_user` | API response + async task/artifact path |
| Competitor analysis | `.../ai-analysis/page.tsx:129` | `POST /ai/competitors-grounded` | `labs.py:346` | `get_current_user` | response |
| Risk analysis | `.../ai-analysis/page.tsx:145` | `POST /ai/risks-grounded` | `labs.py:363` | `get_current_user` | response |
| Async AI task creation | `hooks/useAITask.ts:155-172` (`useCreateAITask`) | `POST /ai/tasks` | `tasks.py:50` | `get_current_user` | `AiTask` row; `BackgroundTasks`; idempotency key |
| Async AI task poll | `hooks/useAITask.ts:23-48` (`useAITask`) | `GET /ai/tasks/{id}`, poll 2s | `tasks.py:98` | `get_current_user` | owner-scoped `AiTask` |
| Async AI task SSE | `hooks/useAITask.ts:56-153` (`useAITaskStream`) | `GET /ai/tasks/{id}/stream` | `tasks.py:132` | `get_current_user` | **no call sites in app code** |
| Provider/model discovery | `hooks/useAIProviders.ts:36,45` | `GET /ai/providers`, `GET /ai/models` | `ops.py:81,92` | `get_current_user` | registry |
| BYOK credentials | `hooks/useAICredentials.ts:31,44,59,70`; settings page | GET/POST `/ai/credentials`; POST `/{provider}/verify`; DELETE `/{provider}` | `credential_routes.py:23,42,53,76` | `get_current_user` | encrypted credentials |
| Architecture blueprint | `.../architecture/page.tsx:82` | `POST /ai/architecture` | `ops.py:214` | `get_current_user` | response |
| Tech stack | `.../tech-stack/page.tsx:68` | `POST /ai/tech-stack` | `ops.py:176` | `get_current_user` | response |
| PRD generation | `.../prd-generator/page.tsx:92` | `POST /ai/prd` | `ops.py:252` | `get_current_user` | response |
| Pitch deck | `.../pitch-deck/page.tsx:74` | `POST /ai/pitch-deck` | `ops.py:292` | `get_current_user` | response |
| Roadmap generation | `.../roadmap/page.tsx:67`; `.../projects/[slug]/roadmap/page.tsx:51` | `POST /ai/roadmap` | `ops.py:133` | `get_current_user` | response + roadmap creation |
| Strategy analysis | `.../strategy-lab/page.tsx:138` | `POST /ai/strategy/analyze` | `strategy.py:67` | `get_current_user` | artifact via `useLabArtifact` |
| Strategy → roadmap link | `.../strategy-lab/page.tsx:168` | `POST /ai/strategy/link-to-roadmap` | `strategy.py:167` | `get_current_user` | persisted roadmap task |
| Investor lab | `.../investor/page.tsx:99` | `POST /ai/labs/investor` | `labs.py:142` | `get_current_user` | artifact + local state |
| Mentor lab | `.../mentor/page.tsx:86` | `POST /ai/labs/mentor` | `labs.py:185` | `get_current_user` | artifact |
| Recruiter lab | `.../recruiter/page.tsx:91` | `POST /ai/labs/recruiter` | `labs.py:228` | `get_current_user` | artifact |
| GitHub lab | `.../github-lab/page.tsx:84` | `POST /ai/labs/github` | `labs.py:99` | `get_current_user` | artifact |
| List artifacts (reports) | `hooks/useLabArtifact.ts:36`; `projects/[slug]/reports/page.tsx:99` | `GET /ai/artifacts` | `artifacts.py:38` | `get_current_user` | durable AI artifacts |
| AI evaluation of ideas | `hooks/useEvaluation.ts:55` etc. | `POST /ideas/{id}/evaluations`, then polling/insights/scores/charts | `evaluation_routes.py` (`main.py:127`) | `get_current_user` | evaluation rows + AI result payload |
| Report download/export | `projects/[slug]/analysis/page.tsx:267-271` | `POST /exports/markdown` / `/exports/json` | `evaluation_routes.py:355,372` | `get_current_user` | file content in JSON response |

Backend AI endpoints with no frontend call found (available capability, not a defect):
`/ai/execution/*` (`execution.py`), `/ai/strategy/assumptions|scenario|sensitivity|compare`, `/ai/decision/*`, `/ai/providers/health`, `/ai/registry/refresh`, `/ai/ops/benchmark`, `/ai/ops/health-monitor`, `/ai/labs/strategy`, `/ai/research/plan`.

No AI chat feature exists: a search for `chat|conversation` under `apps/web/app` found only one unrelated marketing sentence on `/about`.

## 3. ID-02 SSE verification (current tree)

- Frontend: `hooks/useAITask.ts:110` checks `eventType === "task_update"`; `:117` handles `done` (only sets `isStreaming=false`); `:120` handles `error`.
- Backend: `apps/api/app/api/routes/ai/tasks.py:181` emits `event: done` (with result), `:184` emits `event: progress`, `:157` and `:199` emit `error`.
- `useAITaskStream` appears only at its definition (`useAITask.ts:56`); **no app call sites**.
- Actual use: `ai-analysis/page.tsx` uses `useCreateAITask` and `useAITask` (polling every 2s). Polling stops on terminal status.
- **Impact today:** none for users (hook unused). **Status:** latent contract defect, not fixed (ID-02 was not approved). Do not change unless approved, or delete/align when the hook is used.

## 4. Verification depth and limitations

Performed:
- Static route/method matrix (above), auth dependency check on every AI router (all use `Depends(get_current_user)`; `verify_metrics_auth` for ops/metrics only).
- Frontend unit/component tests covering AI pages and hooks: 25 files, 201 tests passed (mocked Axios; not live API).
- Backend pytest: 322 passed, 4 skipped; includes AI gateway, task, credential, evaluation and security tests.
- Live Preview unauthenticated checks: `GET /api/v1/ai/providers` → 401; `GET /api/v1/ai/tasks/nonexistent` → 401. Invalid Bearer token → 401.

Not performed / gaps:
- No live authenticated call to any AI endpoint; no live AI provider inference was exercised.
- No live schema comparison of every request/response payload; existing tests and route signatures were checked, not runtime validation.
- No live artifact persistence check or evaluation/report flow check.
- AI provider config, quota, latency, and fallback behavior on Preview were not verified (Render access absent).
- Rate limiting tests exist in backend unit tests, but live 429 behavior was not tested.

## 5. Error handling and persistence observations

- Frontend `normalizeApiError` maps 401/403/429/404/422/5xx, server `detail`, and network errors; config error returned when base URL is empty.
- Loading/retry: queries use React Query; `useAITask` polls every 2s and stops on `COMPLETED|FAILED|CANCELLED`; `useLabArtifact` restores artifacts; error toasts via Sonner.
- Async task execution: `POST /ai/tasks` adds `AiTaskService.execute_task` to FastAPI `BackgroundTasks` (`tasks.py:89-91`). On startup, stale evaluations/tasks are recovered (`main.py` lifespan, threshold 300s / 5 min) on non-serverless instances. Long tasks can be interrupted if a Render instance spins down; see operational findings.

## 6. Conclusion

All inspected AI workflows have matching frontend routes and backend endpoints, consistent authentication, and passing automated tests. ID-02 remains a real but unused SSE mismatch. **No live authenticated AI workflow has been verified on Preview or Production.** That remains a blocker for production readiness.
