import hashlib
import json
import logging
from typing import Optional, Dict, Any
import redis

from app.core.config import settings
from app.core.redis import normalize_redis_url, namespaced_redis_key

logger = logging.getLogger(__name__)


class EvaluationCacheManager:
    def __init__(self):
        self.redis_url = normalize_redis_url(settings.REDIS_URL)
        self.redis_client = None
        self.local_cache: Dict[str, str] = {}  # In-memory fallback

        if self.redis_url:
            self._connect()

    def _connect(self) -> None:
        if not self.redis_url:
            return
        try:
            client = redis.from_url(
                self.redis_url,
                socket_timeout=5.0,
                socket_connect_timeout=5.0,
                retry_on_timeout=True,
                health_check_interval=30,
            )
            client.ping()
            self.redis_client = client
            logger.info("Evaluation cache connected to Redis.")
        except Exception as e:
            logger.warning(f"Redis cache connection failed: {e}. Falling back to in-memory cache.")
            self.redis_client = None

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
        Retrieves cached evaluation if it exists.
        """
        key = self._generate_key(idea_text, prompt_version, model, provider)
        
        if self.redis_client:
            try:
                cached_val = self.redis_client.get(key)
                if cached_val:
                    logger.info("Evaluation cache hit (Redis).")
                    raw = cached_val.decode("utf-8") if isinstance(cached_val, (bytes, bytearray)) else cached_val
                    return json.loads(raw)
            except Exception as e:
                logger.warning(f"Redis get failed: {e}")
                
        # Local fallback
        if key in self.local_cache:
            logger.info("Evaluation cache hit (In-Memory).")
            return json.loads(self.local_cache[key])
            
        return None

    def set(self, idea_text: str, prompt_version: str, model: str, provider: str, result_payload: dict, expire_seconds: int = 86400):
        """
        Stores evaluation result in cache.
        """
        key = self._generate_key(idea_text, prompt_version, model, provider)
        serialized = json.dumps(result_payload)
        
        if self.redis_client:
            try:
                self.redis_client.set(key, serialized, ex=expire_seconds)
                logger.info("Evaluation cached successfully (Redis).")
                return
            except Exception as e:
                logger.warning(f"Redis set failed: {e}")

        # Local fallback
        self.local_cache[key] = serialized
        logger.info("Evaluation cached successfully (In-Memory).")

# Global cache instance
evaluation_cache = EvaluationCacheManager()
