from collections import OrderedDict
import hashlib
import json
import logging
import random
import time
from typing import Optional, Tuple
import redis

from app.core.config import settings
from app.core.redis import normalize_redis_url, namespaced_redis_key

logger = logging.getLogger(__name__)


class EvaluationCacheManager:
    """
    Evaluation cache with lazy Redis connection pooling and a bounded LRU+TTL
    in-memory fallback (prevents import-time blocking and unbounded memory growth).
    """

    MAX_LOCAL_ENTRIES: int = 1024

    def __init__(self, max_local_entries: int = MAX_LOCAL_ENTRIES):
        self.redis_url = normalize_redis_url(settings.REDIS_URL)
        self._redis_pool: Optional[redis.ConnectionPool] = None
        self.redis_client: Optional[redis.Redis] = None
        self._redis_init_attempted: bool = False
        self.max_local_entries: int = max_local_entries
        self.local_cache: "OrderedDict[str, Tuple[float, str]]" = OrderedDict()

    def _get_redis_client(self) -> Optional[redis.Redis]:
        if self.redis_client is not None:
            return self.redis_client
        if not self.redis_url:
            return None
        if self._redis_init_attempted:
            return self.redis_client
        self._redis_init_attempted = True
        try:
            self._redis_pool = redis.ConnectionPool.from_url(
                self.redis_url,
                max_connections=10,
                socket_timeout=2.0,
                socket_connect_timeout=2.0,
                retry_on_timeout=True,
                health_check_interval=30,
            )
            self.redis_client = redis.Redis(connection_pool=self._redis_pool)
            logger.info("Evaluation cache initialized lazy pooled Redis client.")
        except Exception as e:
            logger.warning(f"Redis cache pool init failed: {e}. Falling back to bounded in-memory cache.")
            self.redis_client = None
        return self.redis_client

    def _generate_key(self, idea_text: str, prompt_version: str, model: str, provider: str) -> str:
        """
        Creates a deterministic, environment-namespaced hash key.
        """
        idea_hash = hashlib.sha256(idea_text.encode("utf-8")).hexdigest()
        raw_key = f"eval:{prompt_version}:{provider}:{model}:{idea_hash}"
        digest = hashlib.sha256(raw_key.encode("utf-8")).hexdigest()
        return namespaced_redis_key("cache", digest)

    def get(self, idea_text: str, prompt_version: str, model: str, provider: str) -> Optional[dict]:
        """
        Retrieves cached evaluation if it exists and is not expired.
        """
        key = self._generate_key(idea_text, prompt_version, model, provider)

        client = self._get_redis_client()
        if client:
            try:
                cached_val = client.get(key)
                if cached_val:
                    logger.info("Evaluation cache hit (Redis).")
                    raw = cached_val.decode("utf-8") if isinstance(cached_val, (bytes, bytearray)) else str(cached_val)
                    return json.loads(raw)
            except Exception as e:
                logger.warning(f"Redis get failed: {e}")

        # Bounded LRU+TTL local fallback
        entry = self.local_cache.get(key)
        if entry is not None:
            expires_at, serialized = entry
            if time.time() <= expires_at:
                self.local_cache.move_to_end(key)
                logger.info("Evaluation cache hit (In-Memory).")
                return json.loads(serialized)
            self.local_cache.pop(key, None)

        return None

    def set(
        self,
        idea_text: str,
        prompt_version: str,
        model: str,
        provider: str,
        result_payload: dict,
        expire_seconds: int = 86400,
        jitter_ratio: float = 0.0,
    ):
        """
        Stores evaluation result in cache. Pass jitter_ratio (e.g. 0.1) to spread TTLs.
        """
        key = self._generate_key(idea_text, prompt_version, model, provider)
        serialized = json.dumps(result_payload)
        ttl = (
            max(1, int(expire_seconds * random.uniform(1.0 - jitter_ratio, 1.0 + jitter_ratio)))
            if jitter_ratio > 0 and expire_seconds >= 10
            else expire_seconds
        )

        client = self._get_redis_client()
        if client:
            try:
                client.set(key, serialized, ex=ttl)
                logger.info("Evaluation cached successfully (Redis).")
                return
            except Exception as e:
                logger.warning(f"Redis set failed: {e}")

        # Bounded LRU+TTL local fallback
        if key in self.local_cache:
            self.local_cache.move_to_end(key)
        elif len(self.local_cache) >= self.max_local_entries:
            self.local_cache.popitem(last=False)

        self.local_cache[key] = (time.time() + ttl, serialized)
        logger.info("Evaluation cached successfully (In-Memory).")


# Global cache instance (no import-time network I/O)
evaluation_cache = EvaluationCacheManager()
