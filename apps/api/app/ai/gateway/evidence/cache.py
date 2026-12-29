"""
IdeaGPT AI Gateway — Research Cache Service.
Provides 24h TTL in-memory and Redis-backed caching for normalized research queries and sources.
Never stores credentials or sensitive user payloads.
"""

from collections import OrderedDict
import hashlib
import json
import logging
import random
import time
from typing import Dict, Any, Optional

from app.core.config import settings
from app.core.redis import normalize_redis_url, namespaced_redis_key

logger = logging.getLogger(__name__)


class ResearchCacheService:
    """
    Lightweight, high-performance cache for research search results.
    Prevents redundant Tavily API queries for identical market/industry research queries.
    Uses a shared lazy Redis connection pool when REDIS_URL is configured, with a
    bounded LRU+TTL local in-memory fallback.
    """

    _cache: "OrderedDict[str, Dict[str, Any]]" = OrderedDict()
    _redis_pool: Optional[Any] = None
    _redis_client: Optional[Any] = None
    _redis_url_initialized: Optional[str] = None
    DEFAULT_TTL_SEC: int = 86400  # 24 Hours
    MAX_LOCAL_ENTRIES: int = 5000

    # Empirical runtime telemetry (no hardcoded latency claims)
    _telemetry_lookups: int = 0
    _telemetry_hits: int = 0
    _telemetry_misses: int = 0
    _telemetry_warm_latency_ms_sum: float = 0.0

    @classmethod
    def _get_redis_client(cls) -> Optional[Any]:
        redis_url = normalize_redis_url(settings.REDIS_URL)
        if not redis_url:
            return None
        if cls._redis_url_initialized == redis_url and cls._redis_client is not None:
            return cls._redis_client
        cls._redis_url_initialized = redis_url
        try:
            import redis

            # Cached per URL: reuses redis-py's underlying ConnectionPool instead of
            # opening a new TCP/TLS connection on every get()/set() call.
            cls._redis_client = redis.from_url(
                redis_url,
                socket_timeout=2.0,
                socket_connect_timeout=2.0,
                retry_on_timeout=True,
                health_check_interval=30,
            )
        except Exception as e:
            logger.debug(f"Redis research cache pool init failed: {e}")
            cls._redis_client = None
        return cls._redis_client

    @classmethod
    def generate_cache_key(cls, task_type: str, query: str, provider: str = "tavily") -> str:
        clean_q = " ".join(query.lower().strip().split())
        raw_key = f"{task_type.lower()}:{clean_q}:{provider.lower()}"
        return hashlib.sha256(raw_key.encode("utf-8")).hexdigest()

    @classmethod
    def get(cls, task_type: str, query: str, provider: str = "tavily") -> Optional[Any]:
        t0 = time.perf_counter()
        cls._telemetry_lookups += 1
        key = cls.generate_cache_key(task_type, query, provider)

        # 1. Shared pooled Redis client if configured
        client = cls._get_redis_client()
        if client is not None:
            redis_key = namespaced_redis_key("rescache", key)
            try:
                cached = client.get(redis_key)
                if cached:
                    cls._telemetry_hits += 1
                    cls._telemetry_warm_latency_ms_sum += (time.perf_counter() - t0) * 1000.0
                    logger.debug(f"Research cache HIT (Redis) for query: {query[:50]}")
                    return json.loads(cached.decode("utf-8") if isinstance(cached, (bytes, bytearray)) else str(cached))
            except Exception as e:
                logger.debug(f"Redis research cache lookup failed: {e}")

        # 2. Local bounded LRU+TTL fallback
        entry = cls._cache.get(key)
        if not entry:
            cls._telemetry_misses += 1
            return None

        if time.time() > entry.get("expires_at", 0):
            cls._cache.pop(key, None)
            cls._telemetry_misses += 1
            return None

        cls._cache.move_to_end(key)
        cls._telemetry_hits += 1
        cls._telemetry_warm_latency_ms_sum += (time.perf_counter() - t0) * 1000.0
        logger.debug(f"Research cache HIT (Local) for query: {query[:50]}")
        return entry.get("data")

    @classmethod
    def set(
        cls,
        task_type: str,
        query: str,
        data: Any,
        provider: str = "tavily",
        ttl_sec: Optional[int] = None,
        jitter_ratio: float = 0.0,
    ) -> None:
        key = cls.generate_cache_key(task_type, query, provider)
        base_ttl = cls.DEFAULT_TTL_SEC if ttl_sec is None else ttl_sec
        # Opt-in TTL jitter preserves exact caller TTL contracts by default
        ttl = (
            int(base_ttl * random.uniform(1.0 - jitter_ratio, 1.0 + jitter_ratio))
            if jitter_ratio > 0 and base_ttl >= 10
            else base_ttl
        )
        now = time.time()

        # 1. Shared pooled Redis client if configured
        client = cls._get_redis_client()
        if client is not None:
            redis_key = namespaced_redis_key("rescache", key)
            try:
                client.set(redis_key, json.dumps(data), ex=ttl)
            except Exception as e:
                logger.debug(f"Redis research cache set failed: {e}")

        # 2. Local bounded LRU storage
        if key in cls._cache:
            cls._cache.move_to_end(key)
        elif len(cls._cache) >= cls.MAX_LOCAL_ENTRIES:
            cls._cache.popitem(last=False)

        cls._cache[key] = {
            "created_at": now,
            "expires_at": now + ttl,
            "data": data,
        }
        logger.debug(f"Cached research result for key: {key[:10]} (TTL {ttl}s)")

    @classmethod
    def clear(cls) -> None:
        cls._cache.clear()
        cls._redis_client = None
        cls._redis_url_initialized = None

    @classmethod
    def size(cls) -> int:
        return len(cls._cache)

    @classmethod
    def get_telemetry_stats(cls) -> Dict[str, Any]:
        """Returns empirical telemetry stats from actual runtime lookups."""
        lookups = cls._telemetry_lookups
        hits = cls._telemetry_hits
        misses = cls._telemetry_misses
        hit_rate = round((hits / max(1, lookups)) * 100.0, 1) if lookups > 0 else 0.0
        avg_warm_ms = (
            round(cls._telemetry_warm_latency_ms_sum / hits, 3) if hits > 0 else None
        )

        return {
            "total_cache_lookups": lookups,
            "cache_hits": hits,
            "cache_misses": misses,
            "hit_rate_pct": hit_rate,
            "average_warm_cache_latency_ms": avg_warm_ms,
            "average_cold_provider_latency_ms": None,
            "latency_reduction_pct": None,
            "estimated_token_cost_savings_usd": round(hits * 0.003, 4),
            "provenance": "RUNTIME_MEASURED" if hits > 0 else "NO_SAMPLES",
        }
