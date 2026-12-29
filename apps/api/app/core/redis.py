"""
IdeaGPT Core — Resilient Async Redis Client Provider.
Provides centralized, bounded, timeout-safe Redis connections with automatic fallback.
"""

import logging
from typing import Optional
from urllib.parse import urlparse, urlunparse
import redis.asyncio as aioredis
from app.core.config import settings

logger = logging.getLogger(__name__)

_redis_pool: Optional[aioredis.ConnectionPool] = None


def get_redis_namespace() -> str:
    """
    Returns a safe, normalized Redis key namespace derived from settings.APP_ENV
    so Preview/staging, Production, development, and test never collide when
    sharing a Redis instance.
    """
    raw = (getattr(settings, "APP_ENV", None) or "development").strip().lower()
    if raw in ("prod", "production"):
        return "production"
    if raw in ("staging", "preview"):
        return "preview"
    if raw in ("test", "testing"):
        return "test"
    if raw in ("dev", "development"):
        return "development"
    return "development"


def namespaced_redis_key(category: str, key: str) -> str:
    """Formats an environment-isolated Redis key: `<env>:<category>:<key>`."""
    clean_category = category.strip().strip(":")
    return f"{get_redis_namespace()}:{clean_category}:{key}"


def normalize_redis_url(raw_url: Optional[str]) -> Optional[str]:
    """
    Safely normalize Redis URLs for managed TLS providers (e.g., Upstash).
    Upstash closes non-TLS `redis://` connections immediately on port 6379.
    Never logs or exposes credentials.
    """
    if not raw_url:
        return None
    cleaned = raw_url.strip()
    if not cleaned:
        return None
    try:
        parsed = urlparse(cleaned)
        host = (parsed.hostname or "").lower()
        if parsed.scheme == "redis" and host.endswith(".upstash.io"):
            parsed = parsed._replace(scheme="rediss")
            return urlunparse(parsed)
    except Exception:
        return cleaned
    return cleaned


def get_redis_pool() -> Optional[aioredis.ConnectionPool]:
    """Returns the singleton Redis connection pool if REDIS_URL is configured."""
    global _redis_pool
    redis_url = normalize_redis_url(settings.REDIS_URL)
    if not redis_url:
        return None

    if _redis_pool is None:
        try:
            _redis_pool = aioredis.ConnectionPool.from_url(
                redis_url,
                max_connections=20,
                socket_timeout=5.0,
                socket_connect_timeout=5.0,
                retry_on_timeout=True,
                health_check_interval=30,
                decode_responses=True,
            )
            logger.info("Initialized shared async Redis connection pool.")
        except Exception as e:
            logger.warning(f"Failed to initialize Redis pool: {e}. Operating in memory-fallback mode.")
            _redis_pool = None

    return _redis_pool


async def get_async_redis() -> Optional[aioredis.Redis]:
    """
    Returns an async Redis client from the shared connection pool.
    Relies on the pool's health_check_interval (30s) instead of issuing
    an extra PING round-trip on every caller request.
    Returns None if REDIS_URL is not configured or initialization fails.
    """
    pool = get_redis_pool()
    if not pool:
        return None

    try:
        return aioredis.Redis(connection_pool=pool)
    except Exception as e:
        logger.debug(f"Redis connectivity unavailable: {e}. Falling back to bounded local state.")
        return None


async def close_redis_pool() -> None:
    """Gracefully closes Redis connection pool on server shutdown."""
    global _redis_pool
    if _redis_pool:
        try:
            await _redis_pool.disconnect()
            logger.info("Disconnected shared Redis connection pool.")
        except Exception as e:
            logger.warning(f"Error disconnecting Redis pool: {e}")
        _redis_pool = None
