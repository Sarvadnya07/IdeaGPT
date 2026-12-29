# PERFORMANCE-02 — Performance Remediation & Optimization Implementation

**Repository:** `Sarvadnya07/IdeaGPT`  
**Date:** 2026-12-29  
**Source Audit:** `docs/remediation/PERFORMANCE_01_AUDIT.md`

---

## Optimizations Implemented

### 1. `PERF-01-04` — Fixed Prometheus `http_requests_in_progress` Gauge Label Leak
- **File:** `apps/api/app/core/metrics.py`
- **Problem:** `PrometheusMetricsMiddleware` incremented `http_requests_in_progress` using `normalize_route_path(request.url.path)` and decremented using `extract_route_label(request)` after routing, leaking orphaned gauge series whenever a parameterized route matched.
- **Change:** Stored `in_progress_label` at `.inc()` time and decremented that exact same label in `finally`. Preserved matched route template labels for `http_requests_total` and `http_request_duration_seconds`.
- **Risk / Complexity:** Negligible. Preserves exact metric names and bounded cardinality.

### 2. `PERF-01-01` — Pooled Redis Client & Honest Telemetry in `ResearchCacheService`
- **File:** `apps/api/app/ai/gateway/evidence/cache.py`
- **Problem:** Every `get()` and `set()` call opened a brand-new synchronous Redis TCP/TLS connection (`redis.from_url(...)`), causing connection churn and blocking overhead. `get_telemetry_stats()` also returned hardcoded latency constants (`2.5ms`, `420.0ms`, `98.5%`).
- **Change:**
  - Cached the `redis.from_url(...)` client per normalized `REDIS_URL` (reusing `redis-py`'s underlying connection pool, `socket_timeout=2.0`, `health_check_interval=30`) and cleared it cleanly in `clear()`.
  - Upgraded `_cache` to an `OrderedDict` with LRU eviction (`move_to_end` / `popitem(last=False)`) capped at `MAX_LOCAL_ENTRIES = 5000`.
  - Added **opt-in** `jitter_ratio: float = 0.0` parameter to `set()` (preserves exact caller TTL contracts by default).
  - Replaced hardcoded latency numbers with actual measured warm-lookup latency (`None` when no samples exist, `provenance="RUNTIME_MEASURED"` / `"NO_SAMPLES"`).

### 3. `PERF-01-02` — Lazy Redis Init & Bounded LRU+TTL Cache in `EvaluationCacheManager`
- **File:** `apps/api/app/services/cache_service.py`
- **Problem:** Module-level `evaluation_cache = EvaluationCacheManager()` executed synchronous `client.ping()` at import time (up to 5s startup stall). `local_cache` was an unbounded `dict` with no TTL eviction.
- **Change:**
  - Removed import-time network I/O; initialized a lazy pooled `redis.ConnectionPool(max_connections=10, socket_timeout=2.0, health_check_interval=30)` on first actual Redis access (respecting externally injected `self.redis_client` for tests).
  - Replaced unbounded `dict` fallback with `OrderedDict[str, Tuple[float, str]]` LRU+TTL cache bounded to `MAX_LOCAL_ENTRIES = 1024`.
  - Added opt-in `jitter_ratio: float = 0.0` on `set()` (preserves exact TTL contracts by default).

### 4. `PERF-01-06` — Removed Redundant Per-Call Redis `PING`
- **File:** `apps/api/app/core/redis.py`
- **Problem:** `get_async_redis()` executed `await client.ping()` on every caller invocation despite the shared `ConnectionPool` already configuring `health_check_interval=30`.
- **Change:** Returned `aioredis.Redis(connection_pool=pool)` directly; callers handle real command failures gracefully, and `/health/ready` retains its explicit connectivity check.

### 5. `PERF-01-05` — Enabled HTTP GZip Compression
- **File:** `apps/api/app/main.py`
- **Problem:** No response compression middleware was registered on the FastAPI app.
- **Change:** Added `app.add_middleware(GZipMiddleware, minimum_size=1024)` to compress larger JSON responses (PRDs, pitch decks, architecture blueprints, reports, analytics).

### 6. `PERF-01-07` — Lazy-Loaded `mermaid` Diagram Bundle
- **File:** `apps/web/components/execution/mermaid-diagrams/mermaid-diagrams.tsx`
- **Problem:** Static `import mermaid from "mermaid"` pulled the `638.8 KB` Mermaid chunk eagerly whenever the component module was imported.
- **Change:** Switched to dynamic `const mermaid = (await import("mermaid")).default;` inside `useEffect` so Mermaid loads only when a diagram actually mounts.

*(Note: Frontend landing-page optimizations implemented immediately prior to PERFORMANCE-01 remain in place: `rAF`-throttled GPU `scaleX` scroll progress bar in `LandingHeader.tsx`, offscreen hero video pause via `IntersectionObserver` + `fetchPriority="high"` in `HeroIntelligenceCard.tsx`, GPU-cheap `radial-gradient` ambient glows, `.cv-auto` `content-visibility: auto`, `display: "swap"` on `Plus_Jakarta_Sans`, and `optimizePackageImports: ["lucide-react"]` in `next.config.mjs`.)*

---

## Verification Results

| Check | Command | Result |
| :--- | :--- | :--- |
| Full backend suite (initial run) | `pytest -q` | 359 passed, 3 failed (TTL jitter & cache client test contract), 4 skipped |
| Cache contract fixes re-run | `pytest tests/test_redis_env_isolation.py tests/test_phase_b_research.py -v` | **19 passed, 0 failed** (48.86s) |
| Backend static typing | `mypy app` | **Success: no issues found in 158 source files** |
| Frontend lint (`mermaid-diagrams.tsx`) | `pnpm --filter web exec eslint ...` | **Exit 0** |
| Frontend typecheck | `pnpm --filter web typecheck` | **Exit 0** |
| Frontend production build | `pnpm --filter web build` | **Exit 0** (compile `1634ms`, TS `3.8s`, 30/30 static pages in `822ms`) |

### Regressions Caught & Resolved During Implementation
1. Default random TTL jitter broke exact-TTL assertions in `test_redis_env_isolation.py` and `ttl_sec=0` expiry in `test_phase_b_research.py` -> changed to opt-in `jitter_ratio=0.0` (exact TTL preserved by default).
2. Lazy Redis init skipped an externally assigned `self.redis_client` when `_redis_init_attempted` was `False` -> added `if self.redis_client is not None: return self.redis_client`.
3. Calling `redis.ConnectionPool.from_url` bypassed `patch.object(sync_redis, "from_url", ...)` in tests -> cached `redis.from_url(...)` per URL (reuses `redis-py`'s built-in pool while keeping existing tests green).

---

## Deferred Optimizations (Require Live Staging / Query-Plan Evidence)
- **`analytics_service.py` SQL aggregation rewrite (`PERF-01-03`)**: Defer until seeded staging PostgreSQL + `EXPLAIN ANALYZE` confirms query/payload cost and verifies exact JSONB parity.
- **Database composite index changes (`PERF-01-09`)**: Defer until `EXPLAIN ANALYZE` on representative data justifies adding/removing indexes.
- **Celery worker event-loop lifecycle (`PERF-01-08`)**: Verify under live Celery worker deployment before changing loop policy.
- **Unused `public/media/` cleanup (`PERF-01-10`)**: Pending user confirmation on which demo/commercial MP4s/GIFs can be removed.
- **Load testing (`k6`/`locust`) & RUM (`PERF-01-11`)**: Requires deployed staging URL and traffic environment.
- **No infrastructure scaling performed**: Per PERFORMANCE-02 rules, do not add replicas/sharding/bigger instances before measuring real staging p95/p99 bottlenecks.
