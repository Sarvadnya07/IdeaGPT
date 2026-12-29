# IdeaGPT — Redis & Cache Test Report

**Date:** 2026-12-26

- **Instance:** Upstash `ideagpt-redis` (`ce9d16bb-ef52-4b46-873b-a731820ec704`, Mumbai `ap-south-1`, Free Tier `$0.00/mo`, TLS enabled port `6379`).
- **Usage (`VERIFIED`):** `97 / 500k` commands, `13 KB / 10 GB` bandwidth, `0 B / 250 MB` storage. Eviction: `disabled`.
- **Consumers (`VERIFIED` via `test_redis_env_isolation.py`):**
  1. `cache_service.py` (`<env>:cache:*`)
  2. `rate_limit.py` (SlowAPI `key_prefix`)
  3. `evidence/cache.py` (`<env>:evidence:*`)
  4. `admission_control.py` (`<env>:admission:*`)
- **Live TLS connectivity (`VERIFIED`):** Both `ideagpt-api-prod` and `ideagpt-api-preview` `/health/ready` report `redis: connected`.
- **Live keyspace inspection (`NOT VERIFIED`):** Upstash Data Browser currently empty (`0 B`, `0` keys).
- **Zero live Redis mutations performed.**
