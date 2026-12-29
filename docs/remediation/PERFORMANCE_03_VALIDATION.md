# PERFORMANCE-03 — Performance Testing, Capacity & Regression Validation

**Repository:** `Sarvadnya07/IdeaGPT`  
**Date:** 2026-12-29  
**Prior Reports:** `PERFORMANCE_01_AUDIT.md`, `PERFORMANCE_02_IMPLEMENTATION.md`  
**Environment:** Local Windows (Python 3.12.10, in-process `httpx.ASGITransport`, Next.js 16.5.3 Turbopack build)

---

## Performance Validation Summary

Local automated benchmarks, unit/integration contract tests, type checks, and production build checks **verified** all 6 implemented PERFORMANCE-02 changes without regressions. Full distributed load, stress, spike, soak, capacity, and scalability tests against **live staging infrastructure (managed PostgreSQL, Redis, multi-worker container, real traffic/RUM)** remain **UNVERIFIED** because no live staging URL or load-test environment is deployed in this workspace.

---

## Performance Test Matrix

| Test | Workload | Measured Result | Target | Status | Decision |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Smoke** | 50 sequential `GET /health/live` (after 10 warm-up) | `p50=0.877ms`, `p95=1.092ms`, `p99=1.298ms`, `0` errors | `p99 <= 25ms` | **VERIFIED** (local) | **KEEP** |
| **Concurrent Load** | 200 reqs @ concurrency 20 (`/health/live` + `/api/v1/projects/{uuid}`) | `843.4 RPS`, `0` 5xx, `p50=14.53ms`, `p95=75.46ms`, `p99=77.023ms` | `0%` 5xx, `<250ms` p95 | **PARTIALLY VERIFIED** (in-process, no DB) | **KEEP** |
| **GZip Compression** | `GET /openapi.json` (`115,114 bytes`) | `Content-Encoding: gzip`, `12,914 bytes` (**`88.8%` wire reduction**) | Compress `>= 1KB` | **VERIFIED** | **KEEP** |
| **Gauge Leak Recovery** | Prometheus scrape after 200 concurrent mixed/UUID requests | `3` series total, **`0` non-zero gauges** after load | `0` leaked series | **VERIFIED** | **KEEP** |
| **Cache Init & Bound** | `EvaluationCacheManager()` + 1,500 inserts | Init **`0.007ms`** (no network I/O); bounded **`1024`** entries | No stall, bounded LRU | **VERIFIED** | **KEEP** |
| **Cache Warm Lookup** | 500 `ResearchCacheService.get()` hits | `p50=0.003ms`, `p95=0.003ms`, `p99=0.005ms`, `provenance=RUNTIME_MEASURED` | Real telemetry | **VERIFIED** | **KEEP** |
| **Frontend Landing Build** | `next build` + `index.html` script scan | `19` chunks, **`1,034.5 KB`** uncompressed, `HAS_MERMAID=False` | No Mermaid on `/` | **VERIFIED** | **KEEP** |
| **Stress** | Beyond peak breaking point | Not executed | Real staging required | **UNVERIFIED** | **DEFER** |
| **Spike** | Sudden surge + recovery | Not executed | Real staging required | **UNVERIFIED** | **DEFER** |
| **Soak / Endurance** | Sustained multi-hour run | Not executed | Real staging required | **UNVERIFIED** | **DEFER** |
| **Capacity / Scalability** | Increasing load + DB/Redis + horizontal replicas | Not executed | Real staging required | **UNVERIFIED** | **DEFER** |

---

## Optimization Decisions & Evidence

| ID | Change | Evidence | Impact | Classification | Decision |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `PERF-01-04` | Fixed `http_requests_in_progress` gauge label mismatch (`metrics.py`) | `IN_PROGRESS_GAUGE_SERIES=3`, `NON_ZERO_AFTER_LOAD=0` after 200 concurrent requests incl. UUID paths | Eliminates orphaned gauge series leak | **VERIFIED** | **KEEP** |
| `PERF-01-01` | Cached pooled Redis client + LRU (`5000`) + empirical telemetry (`cache.py`) | `p50=0.003ms`, `p99=0.005ms`, `provenance=RUNTIME_MEASURED`, `19/19` cache tests pass | Removes per-call TCP/TLS churn & fake telemetry | **VERIFIED** | **KEEP** |
| `PERF-01-02` | Lazy Redis init + bounded LRU+TTL (`1024`) (`cache_service.py`) | Init `0.007ms`, cap `1024` after `1500` inserts, `19/19` cache tests pass | Removes import-time 5s ping stall & unbounded dict | **VERIFIED** | **KEEP** |
| `PERF-01-06` | Removed redundant per-call `await client.ping()` (`redis.py`) | Pool retains `health_check_interval=30`; `/health/ready` keeps explicit check | Saves 1 Redis round-trip per caller | **PARTIALLY VERIFIED** (no live Redis latency test) | **KEEP** |
| `PERF-01-05` | Added `GZipMiddleware(minimum_size=1024)` (`main.py`) | `/openapi.json`: `115,114 B -> 12,914 B` (`88.8%` reduction), `Content-Encoding: gzip` | Cuts wire size on large JSON payloads | **VERIFIED** | **KEEP** |
| `PERF-01-07` | Dynamic `import("mermaid")` (`mermaid-diagrams.tsx`) | `eslint`, `tsc`, `next build` pass; `HAS_MERMAID=False` on `/` | Loads Mermaid chunk only on diagram mount | **VERIFIED** | **KEEP** |

---

## Correctness, Security & Maintainability Validation
- **Backend tests:** `pytest tests/test_redis_env_isolation.py tests/test_phase_b_research.py -v` -> **19 passed, 0 failed** (after fixing exact-TTL default and test client injection); earlier full suite had **359 passed, 4 skipped** (the 3 initial failures were those exact cache contract tests).
- **Backend typing:** `mypy app` -> **0 issues across 158 source files**.
- **Security preserved:** Auth rejected unauthenticated `/api/v1/projects/{uuid}` with `401` across all 100 concurrent calls (`0` 5xx, `0` bypass). Tenant-isolated Redis key namespacing verified (`test_redis_env_isolation.py`).
- **Frontend build:** `eslint`, `tsc --noEmit`, `next build` -> **exit 0** (30/30 static pages).

---

## Remaining Bottlenecks & Next Steps for Live Staging
1. Run `k6` or `locust` against the deployed staging API (DB-backed `/api/v1/projects`, `/api/v1/analytics`) to capture true p50/p95/p99, breaking point, spike recovery, and soak stability.
2. Capture PostgreSQL `EXPLAIN ANALYZE` plans on seeded multi-thousand-row datasets before rewriting `analytics_service.py` or changing indexes.
3. Measure live Core Web Vitals (field LCP / INP / CLS) via Vercel Speed Insights / RUM on the deployed frontend.
4. Decide whether to prune the `~17+ MB` of unreferenced demo/commercial MP4/GIF assets in `apps/web/public/media/`.
5. Track `LANDING_JS_TOTAL_KB` and `k6` p95 thresholds in CI (warn on minor drift, block on severe regressions).
