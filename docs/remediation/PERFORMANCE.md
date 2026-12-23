# Performance & Scalability (Phase 15)

## 1. Baseline Measurements Captured
- Backend test suite (326 collected: 322 passed, 4 skipped): **85.64s** (SQLite + PG lifecycle).
- Targeted backend auth/runtime/comparison/metrics suite (63 passed): **9.01s**.
- Frontend Vitest suite (12 files, 52 passed): **11.05s** (environment setup ~68%, tests ~2%).
- Model discovery latency (`test_model_discovery_latency_is_subsecond`): verified cold `<3.5s` and warm cached `<50ms`.

## 2. Existing Optimizations Verified
- `GatewayProviderRegistry`: 60s TTL cache for model/health discovery + concurrent `asyncio.gather` with 2.5s per-adapter timeouts.
- `ClerkAuth`: `PyJWKClient` 5-minute JWKS TTL cache.
- SQLAlchemy async engine: dialect-aware connection pooling with `pool_pre_ping`, `pool_recycle`, `statement_timeout`, and `command_timeout`.
- Next.js Turborepo remote/local cache configured in `.github/workflows/ci.yml`.

## 3. Scaling Notes (No Speculative Optimization Applied)
- Analytics aggregation runs in Python; acceptable at current scale, revisit with SQL aggregation when tenant datasets grow.
- Live load testing / k6 benchmarks against deployed infrastructure were not executed in this local workspace.
