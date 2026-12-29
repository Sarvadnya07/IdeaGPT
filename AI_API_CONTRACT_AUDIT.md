# AI API CONTRACT AUDIT — IdeaGPT

Date: 2026-12-25
Scope: frontend request construction vs FastAPI registered routes (current working tree)

## 1. Result summary

- **The reported `/ai/v1/...` vs `/ai/...` path prefix mismatch is NOT present in the current tree.** No `/ai/v1` string exists under `apps/web/`.
- Frontend `baseURL` already contains `/api/v1`; every frontend AI call uses `/ai/...`, giving `/api/v1/ai/...`.
- Backend mounts `ai_routes.router` at `/api/v1` and the aggregate AI router at `/ai`, giving `/api/v1/ai/...`.
- One real contract mismatch exists in the SSE event names: frontend listens for `task_update`; backend emits `progress`. This is latent because `useAITaskStream` has no call sites in `apps/web`.
- All inspected AI endpoints require `Depends(get_current_user)`.

## 2. Request construction chain

### Frontend
- `apps/web/lib/api/base-url.ts:10` — `LOCAL_DEV_API_URL = "http://localhost:8000/api/v1"`.
- `apps/web/lib/api/base-url.ts:16-27` — `getApiBaseUrl()`: returns trimmed `NEXT_PUBLIC_API_URL` if set; otherwise returns `LOCAL_DEV_API_URL` only when `NODE_ENV !== "production"`; otherwise `""`.
- `apps/web/lib/api/client.ts:18` — axios instance `baseURL: getApiBaseUrl()`.
- `apps/web/lib/api/client.ts:22-31` — request interceptor attaches `Authorization: Bearer <Clerk token>` (dev test token fallback only outside production).
- `apps/web/hooks/useAITask.ts:73-80` — SSE uses raw `fetch(`${baseUrl}/ai/tasks/${taskId}/stream`)` with the same `getApiBaseUrl()` value and a Bearer token.
- `apps/web/lib/api/index.ts:23` — unauthenticated axios instance also uses `getApiBaseUrl()`.

With `NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1` in `apps/web/.env.local`, a call to `api.post("/ai/prd", ...)` resolves to `http://localhost:8000/api/v1/ai/prd`.

### Backend
- `apps/api/app/main.py:129` — `app.include_router(ai_routes.router, prefix="/api/v1", tags=["ai"])`.
- `apps/api/app/main.py:130` — `app.include_router(credential_routes.router, prefix="/api/v1", tags=["credentials"])`.
- `apps/api/app/api/routes/ai_routes.py` — re-exports `router` from `app.api.routes.ai`.
- `apps/api/app/api/routes/ai/__init__.py:14` — `router = APIRouter(prefix="/ai", tags=["ai"])`; sub-routers included at lines 17-22 (ops, labs, artifacts, tasks, strategy, execution).
- `apps/api/app/api/routes/credential_routes.py:20` — `router = APIRouter(prefix="/ai/credentials", ...)`.

## 3. Route contract matrix (AI features)

`base` = resolved `NEXT_PUBLIC_API_URL` (contains `/api/v1`). All frontend paths below are appended to that base.

| Feature | Frontend file:line | Method | Resolved path | Backend registered route | Match |
|---|---|---|---|---|---|
| Market-grounded analysis | `apps/web/app/(dashboard)/ai-analysis/page.tsx:113` | POST | `/api/v1/ai/market-grounded` | `labs.py:328` `/ai/market-grounded` | YES |
| Competitor-grounded analysis | `.../ai-analysis/page.tsx:129` | POST | `/api/v1/ai/competitors-grounded` | `labs.py:346` `/ai/competitors-grounded` | YES |
| Risks-grounded analysis | `.../ai-analysis/page.tsx:145` | POST | `/api/v1/ai/risks-grounded` | `labs.py:363` `/ai/risks-grounded` | YES |
| Architecture blueprint | `.../architecture/page.tsx:82` | POST | `/api/v1/ai/architecture` | `ops.py:214` `/ai/architecture` | YES |
| Tech stack | `.../tech-stack/page.tsx:68` | POST | `/api/v1/ai/tech-stack` | `ops.py:176` `/ai/tech-stack` | YES |
| PRD | `.../prd-generator/page.tsx:92` | POST | `/api/v1/ai/prd` | `ops.py:252` `/ai/prd` | YES |
| Pitch deck | `.../pitch-deck/page.tsx:74` | POST | `/api/v1/ai/pitch-deck` | `ops.py:292` `/ai/pitch-deck` | YES |
| Roadmap | `.../roadmap/page.tsx:67`; `.../projects/[slug]/roadmap/page.tsx:51` | POST | `/api/v1/ai/roadmap` | `ops.py:133` `/ai/roadmap` | YES |
| Strategy analysis | `.../strategy-lab/page.tsx:138` | POST | `/api/v1/ai/strategy/analyze` | `strategy.py:67` `/ai/strategy/analyze` | YES |
| Strategy → roadmap link | `.../strategy-lab/page.tsx:168` | POST | `/api/v1/ai/strategy/link-to-roadmap` | `strategy.py:167` `/ai/strategy/link-to-roadmap` | YES |
| Investor lab | `.../investor/page.tsx:99` | POST | `/api/v1/ai/labs/investor` | `labs.py:142` `/ai/labs/investor` | YES |
| GitHub lab | `.../github-lab/page.tsx:84` | POST | `/api/v1/ai/labs/github` | `labs.py:99` `/ai/labs/github` | YES |
| Mentor lab | `.../mentor/page.tsx:86` | POST | `/api/v1/ai/labs/mentor` | `labs.py:185` `/ai/labs/mentor` | YES |
| Recruiter lab | `.../recruiter/page.tsx:91` | POST | `/api/v1/ai/labs/recruiter` | `labs.py:228` `/ai/labs/recruiter` | YES |
| Providers list | `apps/web/hooks/useAIProviders.ts:36` | GET | `/api/v1/ai/providers` | `ops.py:81` `/ai/providers` | YES |
| Models list | `apps/web/hooks/useAIProviders.ts:45` | GET | `/api/v1/ai/models` | `ops.py:92` `/ai/models` | YES |
| List BYOK credentials | `apps/web/hooks/useAICredentials.ts:31` | GET | `/api/v1/ai/credentials` | `credential_routes.py:42` `/ai/credentials` | YES |
| Save BYOK credential | `apps/web/hooks/useAICredentials.ts:44` | POST | `/api/v1/ai/credentials` | `credential_routes.py:23` `/ai/credentials` | YES |
| Verify BYOK credential | `apps/web/hooks/useAICredentials.ts:59` | POST | `/api/v1/ai/credentials/{provider}/verify` | `credential_routes.py:53` `/ai/credentials/{provider}/verify` | YES |
| Delete BYOK credential | `apps/web/hooks/useAICredentials.ts:70` | DELETE | `/api/v1/ai/credentials/{provider}` | `credential_routes.py:76` `/ai/credentials/{provider}` | YES |
| List artifacts | `apps/web/hooks/useLabArtifact.ts:36`; `.../projects/[slug]/reports/page.tsx:99` | GET | `/api/v1/ai/artifacts` | `artifacts.py:38` `/ai/artifacts` | YES |
| Create AI task | `apps/web/hooks/useAITask.ts:168` | POST | `/api/v1/ai/tasks` | `tasks.py:50` `/ai/tasks` | YES |
| Get AI task | `apps/web/hooks/useAITask.ts:30` | GET | `/api/v1/ai/tasks/{task_id}` | `tasks.py:98` `/ai/tasks/{task_id}` | YES |
| Stream AI task | `apps/web/hooks/useAITask.ts:77` | GET | `/api/v1/ai/tasks/{task_id}/stream` | `tasks.py:132` `/ai/tasks/{task_id}/stream` | Path: YES; events: NO (see below) |

Backend AI endpoints with no frontend call found in this scan (available capability, not a mismatch):
`execution.py` (`/ai/execution/*`), remaining `strategy.py` (`/ai/strategy/assumptions|scenario|sensitivity|compare`, `/ai/decision/*`), `ops.py` (`/ai/providers/health`, `/ai/registry/refresh`, `/ai/ops/benchmark`, `/ai/ops/health-monitor`), `labs.py` (`/ai/labs/strategy`, `/ai/research/plan`).

## 4. Other frontend-to-backend endpoints checked

| Feature | Frontend | Backend route | Match |
|---|---|---|---|
| Projects CRUD | `useProjects.ts:64,81,91,102,113,123` `/projects/...` | `project_routes.py` mounted at `/api/v1/projects` (`main.py:124`) | YES |
| User profile | `settings/page.tsx:105,134` `/users/me` | `user_routes.py` mounted at `/api/v1/users` (`main.py:125`) | YES |
| Ideas | `useIdeaSubmission.ts:87,97,109,131` `/ideas/...`, `/projects/{id}/ideas` | `idea_routes.py` mounted at `/api/v1` (`main.py:126`) | YES |
| Evaluations | `useEvaluation.ts`, `useEvaluationPolling.ts`, `useEvaluationHistory.ts`, `useInsights.ts` `/evaluations/...`, `/ideas/{id}/evaluations` | `evaluation_routes.py` mounted at `/api/v1` (`main.py:127`) | YES |
| Evaluation insights/scores/charts | `useInsights.ts:92,107,121` | `evaluation_routes.py:165,177,389` | YES |
| Search | `useSearch.ts:39` `/search?q=...` | `evaluation_routes.py` `/search` | YES |
| Exports | `projects/[slug]/analysis/page.tsx:270` `POST /exports/{format}`, format typed `"markdown" \| "json"` (line 267) | `evaluation_routes.py:355` `/exports/json`, `:372` `/exports/markdown` | YES |
| Roadmaps | `useRoadmaps.ts:44,72,82` | `roadmap_routes.py` mounted at `/api/v1` (`main.py:128`) | YES |
| Analytics | `useAnalytics.ts:68` `/analytics` | `analytics_routes.py` mounted at `/api/v1/analytics` (`main.py:131`) | YES |

## 5. Confirmed contract defect

### SSE event name mismatch (latent)
- Frontend: `apps/web/hooks/useAITask.ts:110` handles `eventType === "task_update"`; line 117 handles `done` and only stops streaming; line 120 handles `error`.
- Backend: `apps/api/app/api/routes/ai/tasks.py:181` emits `event: done`; line 184 emits `event: progress`; lines 157 and 199 emit `event: error`.
- Backend never emits `task_update`, so the frontend update branch is dead. Progress events are ignored. The `done` payload (which includes the task result when completed) is discarded by the stream hook.
- Usage: `useAITaskStream` is defined at `useAITask.ts:56` and has no call sites under `apps/web` (only the definition matches). `useAITask` polling at `useAITask.ts:27-48` still updates task state.
- Impact: no current user-facing failure observed; defect is real and would appear when the stream hook is used. Severity: P3.

### Auth behavior on SSE
- `useAITask.ts:77-82` sends `Authorization: token ? "Bearer ..." : ""`. If `getToken()` returns null, an empty Bearer header is sent and the backend `HTTPBearer` rejects it (403/401). Not a production blocker for signed-in users, but the stream hook has no dev-test-token fallback (unlike `client.ts`).

## 6. Conclusion

- **No `/ai/v1` route prefix mismatch exists in the current repository. The earlier claim is refuted for this tree.**
- All AI workflows listed above match their backend routes and methods.
- Only the SSE event names disagree; it is a real but latent defect.
- No route paths were changed.
