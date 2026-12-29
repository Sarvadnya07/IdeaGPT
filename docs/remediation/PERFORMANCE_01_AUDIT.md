# PERFORMANCE-01 — Complete Performance & Optimization Audit

**Repository:** `Sarvadnya07/IdeaGPT`  
**Audit Date:** 2026-12-29  
**Mode:** Audit-first (no speculative runtime changes made during this audit)  
**Methodology:** `MEASURE -> PROFILE -> IDENTIFY REAL BOTTLENECK -> HYPOTHESIS -> CHANGE ONE THING -> BENCHMARK -> GUARD AGAINST REGRESSION`

---

## Executive Performance Assessment

IdeaGPT has a solid architectural foundation (async FastAPI + SQLAlchemy 2 + `asyncpg` + PgBouncer-aware pool sizing + bounded-cardinality Prometheus metrics + static Next.js 16 App Router landing page + offscreen video pause). However, **there is currently no live production/staging telemetry baseline (p50/p95/p99/RUM/EXPLAIN ANALYZE)** because no live load test or deployed traffic dataset exists in this environment.

Code-level and build-level forensic analysis **did** uncover **several confirmed, high-leverage software defects** that should be fixed *before* scaling infrastructure or adding caches:

1. **HIGH — Unpooled sync Redis connections created per call + fabricated cache telemetry** in `apps/api/app/ai/gateway/evidence/cache.py`.
2. **HIGH — Unbounded in-memory cache + import-time blocking `redis.ping()`** in `apps/api/app/services/cache_service.py` (which is also unused by routes/services).
3. **HIGH — Full-table Python-side analytics aggregation & JSONB transfer** in `apps/api/app/services/analytics_service.py`.
4. **MEDIUM-HIGH — Prometheus `http_requests_in_progress` gauge label mismatch leak** in `apps/api/app/core/metrics.py` (plus two stacked `BaseHTTPMiddleware` layers).
5. **MEDIUM — No HTTP response compression (`GZipMiddleware`)** in `apps/api/app/main.py` for large JSON payloads (PRDs, pitch decks, architecture, reports).
6. **MEDIUM — Landing page JS payload (`974.6 KB` uncompressed across 16 chunks) and static `mermaid` import (`638.8 KB` chunk)** in dashboard diagrams.
7. **MEDIUM — Sync `asyncio.run(...)` inside Celery worker** (`apps/api/app/workers/evaluation_worker.py`) creates/destroys event loops and risks conflicts with the module-level `asyncpg` pool.
8. **MEDIUM — Redundant `await client.ping()` on every `get_async_redis()` call** (`apps/api/app/core/redis.py`).

**Verdict:** Fix the confirmed algorithmic, caching, connection-lifecycle, compression, and metrics defects first. Do **not** add replicas, sharding, larger instances, or extra caching layers until real staging p95/p99 baselines are captured under representative load.

---

## Current Performance Baseline

### Measured Locally (Verified)
| Metric | Measured Value | Source |
| :--- | :--- | :--- |
| Landing page `/` pre-rendered HTML | `133.7 KB` | `apps/web/.next/server/app/index.html` |
| Landing page `/` JS footprint (uncompressed) | `974.6 KB` (16 files) | `.next/static/chunks/*` referenced by `index.html` |
| Largest landing page JS chunks | `203.3 KB`, `130.9 KB`, `112.8 KB`, `110.0 KB`, `86.9 KB` | `apps/web/.next/static/chunks/` |
| Largest overall app JS chunks (non-landing) | `1,412.7 KB` (`3htvxit9ocply.js`), `638.8 KB` (`21i76pnu7313i.js`, contains `mermaid`) | `apps/web/.next/static/chunks/` |
| Next.js production compile + SSG | `~1.39s` compile, `~4.7s` TS, `~0.77s` SSG (30/30 pages) | `pnpm --filter web build` (Turbopack) |
| Hero active media assets | `ideagpt-hero-poster.webp` (`62.8 KB`), `ideagpt-hero-preview.mp4` (`3,174.4 KB`) | `apps/web/public/media/` |
| Unused demo/commercial media on disk | `~17+ MB` (incl. `9.1 MB` & `4.3 MB` MP4s, `1.9 MB` GIFs) | `apps/web/public/media/` |
| Load tests / benchmarks present | **None** | Repository scan |

### Not Measured (Requires Live Staging + Traffic / DB)
- API p50 / p95 / p99 / p99.9 latency and throughput (RPS)
- Real-user Core Web Vitals (field LCP / INP / CLS via RUM)
- PostgreSQL `EXPLAIN ANALYZE` query plans and buffer hit ratios
- AI provider TTFT / total inference latency distributions under concurrency
- Memory/GC allocation profiles under sustained soak load

---

## Workload Characterization

- **Public `/` traffic:** Read-heavy, static SSG HTML + hero poster/video + client hydration (Clerk + React).
- **Authenticated CRUD traffic:** Multi-tenant filtered reads/writes scoped by `user_id` (`projects`, `ideas`, `evaluations`, `roadmaps`, `ai_artifacts`, `provider_credentials`).
- **Analytics traffic:** Read-heavy aggregation over a user's `projects`, `ideas`, and `evaluations` (including JSONB `result_payload`).
- **AI workflow traffic:** Long-running I/O-bound external LLM/search calls (Groq, OpenAI, Gemini, Ollama, Tavily) tracked via `ai_tasks` and `evaluations`.
- **Cold vs. Warm:** Serverless (`VERCEL` / Lambda) uses smaller pool (`5` + `5` overflow) and skips pre-warm; persistent Docker runs single Uvicorn worker by default (`pool_size=20`, `max_overflow=10`).

---

## Performance Budgets (Recommended 3-Threshold Model)

Derive final numbers after staging load testing. Suggested starting targets (not universal rules):

| Flow | Target | Warning | SLO Breach |
| :--- | :--- | :--- | :--- |
| Public `/` LCP (field p75) | `<= 2.5s` | `> 2.5s` | `> 4.0s` |
| Public `/` INP (field p75) | `<= 200ms` | `> 200ms` | `> 500ms` |
| Public `/` CLS (field p75) | `<= 0.1` | `> 0.1` | `> 0.25` |
| Non-AI API p95 (warm, DB-backed) | `<= 250ms` | `> 400ms` | `> 1000ms` |
| `/health/live` p99 | `<= 25ms` | `> 50ms` | `> 200ms` |
| AI Task submission (async enqueue) p95 | `<= 500ms` | `> 1000ms` | `> 2500ms` |
| Error rate (5xx, non-vendor) | `< 0.1%` | `>= 0.5%` | `>= 1.0%` |

---

## Subsystem Audit Findings

### 1. Caching & Evidence Research (`PERF-01-01` — HIGH)
- **Area:** `apps/api/app/ai/gateway/evidence/cache.py`
- **Observed Symptom:** Every `ResearchCacheService.get()` and `set()` call imports `redis` and calls `redis.from_url(...)` synchronously, creating a brand-new TCP/TLS connection with `socket_timeout=5.0`, and never reuses or closes it. Additionally, `get_telemetry_stats()` returns hardcoded latency numbers (`2.5ms`, `420.0ms`, `98.5%` reduction).
- **Evidence:** Lines 45–57 (`get`), 90–98 (`set`), 133–135 (`get_telemetry_stats`).
- **Actual Bottleneck:** I/O + connection churn + event-loop blocking + inaccurate telemetry.
- **Recommended Change:** Reuse a single shared connection pool (or migrate callers to async `app/core/redis.py`), measure real latency deltas in telemetry or return `null` when unmeasured, and add TTL jitter to avoid synchronized expiration.
- **Priority:** **HIGH**

### 2. Evaluation Cache Manager (`PERF-01-02` — HIGH)
- **Area:** `apps/api/app/services/cache_service.py`
- **Observed Symptom:** `evaluation_cache = EvaluationCacheManager()` connects and calls `client.ping()` synchronously at module import time (up to 5s startup stall). `self.local_cache` is an unbounded `dict` with no TTL eviction or max size. Also, no route or service currently imports `evaluation_cache` (dead instantiation).
- **Evidence:** Lines 17–38 (`__init__`/`_connect`), 17 (`local_cache: Dict[str, str] = {}`), 92 (module-level singleton); repo grep found zero callers outside `cache_service.py`.
- **Recommended Change:** Remove import-time `ping()` (lazy connect), bound local fallback with LRU + TTL, or remove dead singleton until wired through the async Redis helper with explicit invalidation rules.
- **Priority:** **HIGH**

### 3. Analytics Full-Table Python Aggregation (`PERF-01-03` — HIGH)
- **Area:** `apps/api/app/services/analytics_service.py`
- **Observed Symptom:** `get_user_analytics()` fetches all `Project`, `Idea`, and `Evaluation` ORM objects for the user (including full JSONB `result_payload` blobs), then filters by `start_date` and aggregates counts/scores/distributions in Python.
- **Evidence:** Lines 44–158 of `apps/api/app/services/analytics_service.py`.
- **Actual Bottleneck:** Excessive DB->API network transfer, JSONB deserialization CPU, and memory/GC pressure for power users with large histories.
- **Recommended Change:** Push `created_at >= :start_date` into SQL `WHERE`, select only needed columns (or PostgreSQL `jsonb_extract_path_text` / SQL `COUNT`/`AVG`/`GROUP BY`), and verify with `EXPLAIN ANALYZE` on seeded multi-thousand-row data.
- **Priority:** **HIGH**

### 4. Prometheus In-Progress Gauge Label Leak & Middleware Overhead (`PERF-01-04` — MEDIUM-HIGH)
- **Area:** `apps/api/app/core/metrics.py` + `apps/api/app/main.py`
- **Observed Symptom:** `PrometheusMetricsMiddleware.dispatch()` increments `http_requests_in_progress` using `normalize_route_path(request.url.path)` (e.g. `/api/v1/projects/my-slug`), then overwrites `route_label` with `extract_route_label(request)` (e.g. `/api/v1/projects/{project_id}`) before calling `.dec()`. The original label never decrements, inflating memory/cardinality and skewing active-request metrics. Both `PrometheusMetricsMiddleware` and `RequestLoggingMiddleware` subclass Starlette `BaseHTTPMiddleware`, which adds per-request task-group overhead.
- **Evidence:** `apps/api/app/core/metrics.py` lines 277–303; `apps/api/app/main.py` lines 101–102.
- **Recommended Change:** Save the exact `inc_route_label` used for `.inc()` and decrement that same label in `finally`. Later, migrate both middlewares to pure ASGI middleware if profiling shows overhead.
- **Priority:** **MEDIUM-HIGH**

### 5. Missing HTTP Response Compression (`PERF-01-05` — MEDIUM)
- **Area:** `apps/api/app/main.py`
- **Observed Symptom:** No `GZipMiddleware` (or reverse-proxy compression guarantee documented for direct API hosts) is registered on the FastAPI app.
- **Evidence:** `apps/api/app/main.py` middleware registrations (lines 101–122) include only Prometheus, RequestLogging, and CORS.
- **Recommended Change:** Add `GZipMiddleware(minimum_size=1024)` (or confirm edge compression at the API proxy/CDN) to cut JSON payload size for evaluations, PRDs, pitch decks, and reports.
- **Priority:** **MEDIUM**

### 6. Extra Redis `PING` Round-Trip Per Lookup (`PERF-01-06` — MEDIUM)
- **Area:** `apps/api/app/core/redis.py`
- **Observed Symptom:** `get_async_redis()` runs `await client.ping()` on every call even though the shared `ConnectionPool` already sets `health_check_interval=30`.
- **Evidence:** `apps/api/app/core/redis.py` lines 78 and 98–101.
- **Recommended Change:** Drop per-call `ping()` (let the pool's `health_check_interval` manage liveness and catch exceptions on the actual Redis command). Keep explicit `ping()` only in `/health/ready`.
- **Priority:** **MEDIUM**

### 7. Frontend Bundle & Static Mermaid Import (`PERF-01-07` — MEDIUM)
- **Area:** `apps/web/components/mermaid-diagrams.tsx`, `apps/web/.next/static/chunks/`
- **Observed Symptom:** Landing page `/` ships `974.6 KB` uncompressed JS across 16 chunks (does *not* include Mermaid). Elsewhere, `mermaid` is statically imported in `mermaid-diagrams.tsx`, creating a `638.8 KB` chunk (`21i76pnu7313i.js`) and there is a `1,412.7 KB` chunk (`3htvxit9ocply.js`). Zero `next/dynamic()` usage was found across `apps/web/app` and `apps/web/components`.
- **Evidence:** `mermaid-diagrams.tsx:4`, chunk listing above.
- **Recommended Change:** Wrap `mermaid` rendering in `next/dynamic(..., { ssr: false })` or dynamic `import("mermaid")` inside the render effect so the diagram library loads only when a user opens an architecture/diagram view. Inspect `3htvxit9ocply.js` with `ANALYZE=true pnpm --filter web build`.
- **Priority:** **MEDIUM**

### 8. Celery Worker `asyncio.run()` Per Task (`PERF-01-08` — MEDIUM)
- **Area:** `apps/api/app/workers/evaluation_worker.py`
- **Observed Symptom:** `run_evaluation_task` calls `asyncio.run(_run_pipeline_async(evaluation_id))` on every execution. Repeatedly creating/closing event loops can invalidate pooled `asyncpg` connections attached to a previous loop.
- **Evidence:** `apps/api/app/workers/evaluation_worker.py` lines 16–18.
- **Recommended Change:** Verify under concurrent Celery runs; if used in production, either run a dedicated persistent loop per worker process or dispose/use `NullPool` in worker processes.
- **Priority:** **MEDIUM**

### 9. Database Index Refinement (`PERF-01-09` — LOW-MEDIUM)
- **Area:** `apps/api/app/models/project.py`, `apps/api/app/models/evaluation.py`
- **Observed Symptom:** `projects` has single-column indexes on `user_id`, `title`, `slug`, but lacks a composite index for the common dashboard query (`user_id`, `deleted_at`, `is_archived`, `created_at`). `evaluations` has individual indexes on low-cardinality columns (`status`, `progress`).
- **Evidence:** `apps/api/app/models/project.py:15-18`, `apps/api/app/models/evaluation.py:39-42`, `apps/api/app/services/project_service.py:25-44`.
- **Recommended Change:** Run `EXPLAIN ANALYZE` on representative data before adding/dropping any index.
- **Priority:** **LOW-MEDIUM** (verify via query plan first)

### 10. Unused Public Media Footprint (`PERF-01-10` — LOW)
- **Area:** `apps/web/public/media/`
- **Observed Symptom:** `~17+ MB` of unreferenced MP4/GIF assets sit alongside the active hero assets (`ideagpt-hero-poster.webp` 62.8 KB, `ideagpt-hero-preview.mp4` 3.17 MB). Does not impact `/` load speed, but increases repo/image/deploy size.
- **Recommended Change:** Confirm which commercial/demo files are still needed and remove or move unused ones to object storage.
- **Priority:** **LOW**

### 11. Observability / Load Testing / Regression Guards (`PERF-01-11` — MEDIUM)
- **Area:** Repository-wide
- **Observed Symptom:** Zero load tests (`k6`/`locust`), no RUM/Core Web Vitals reporting, and no CI bundle-size or latency regression gate exist.
- **Recommended Change:** Add a small `k6` or `locust` smoke/load script against staging (covering `/health/live`, `/api/v1/projects`, `/api/v1/analytics`), enable Vercel Speed Insights or Web Vitals logging, and track `next build` bundle diffs in PRs.
- **Priority:** **MEDIUM**

---

## Strengths Worth Preserving
- **Async SQLAlchemy + `asyncpg` with PgBouncer awareness** (`statement_cache_size=0` on port `6543`, `statement_timeout=30000ms`, `pool_pre_ping=True`, serverless-sized pool `5+5`).
- **Bounded-cardinality Prometheus metrics** with UUID/integer normalization and sensible latency histogram buckets.
- **Strong existing composite indexes** on `ai_tasks` (`user_id, status`, `user_id, idempotency_key`, `user_id, created_at`), `evaluations` (`idea_id, status`), `provider_credentials` (`user_id, provider`), and `ai_artifacts` (`user_id, artifact_type`).
- **Static SSG landing page** (`/` pre-renders cleanly, zero Mermaid bloat on `/`), offscreen hero video auto-pause, GPU `scaleX` scroll bar, `radial-gradient` lighting (no heavy full-page CSS blurs), and `content-visibility: auto`.
- **Single-process non-root container** with graceful `engine.dispose()` and `close_redis_pool()` on shutdown.

---

## Prioritized Optimization Roadmap (One Change at a Time)

1. **Fix `PrometheusMetricsMiddleware` gauge label leak** (`apps/api/app/core/metrics.py`) — tiny, low-risk, immediate memory/metrics accuracy fix.
2. **Fix `ResearchCacheService` per-call Redis connection creation + hardcoded telemetry** (`apps/api/app/ai/gateway/evidence/cache.py`).
3. **Remove import-time Redis `ping()` and unbounded dict in `cache_service.py`** (or remove dead singleton).
4. **Remove redundant per-call `await client.ping()` in `apps/api/app/core/redis.py`**.
5. **Add `GZipMiddleware(minimum_size=1024)` in `apps/api/app/main.py`**.
6. **Push filtering & aggregation into PostgreSQL in `apps/api/app/services/analytics_service.py`** (benchmark before/after with seeded data + `EXPLAIN ANALYZE`).
7. **Lazy-load `mermaid` via dynamic import** in `apps/web/components/mermaid-diagrams.tsx` and inspect `3htvxit9ocply.js` with `ANALYZE=true`.
8. **Add staging load test (`k6`/`locust`) + `EXPLAIN ANALYZE` pass** to capture real p50/p95/p99 and verify composite indexes before any infrastructure scaling.
9. **Audit Celery worker loop lifecycle** (`evaluation_worker.py`) if Celery workers are enabled in production.
10. **Prune unused `public/media/` assets** after confirming none are linked externally.

---

## Performance Evidence Standard Status
- All code findings above cite exact verified files and line ranges.
- All frontend/asset measurements above were captured directly from local build output (`apps/web/.next/` and `apps/web/public/media/`).
- No runtime latency improvements (`X% faster`) are claimed because live staging/traffic benchmarks have not yet been executed.
