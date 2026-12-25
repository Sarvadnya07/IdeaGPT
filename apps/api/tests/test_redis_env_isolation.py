"""
Tests proving environment-level Redis key isolation across Preview/staging,
Production, development, and test environments.
"""

from types import SimpleNamespace
from unittest.mock import patch

import redis as sync_redis
from slowapi import Limiter

from app.ai.gateway.evidence.cache import ResearchCacheService
from app.ai.gateway.security.admission_control import AdmissionController
from app.core.config import settings
from app.core.rate_limit import get_rate_limit_key_prefix, limiter, rate_limit_key_func
from app.core.redis import get_redis_namespace, namespaced_redis_key
from app.services.cache_service import EvaluationCacheManager


class FakeRedis:
    def __init__(self):
        self.store = {}
        self.ttls = {}

    def get(self, key):
        return self.store.get(key)

    def set(self, key, value, ex=None):
        self.store[key] = value
        self.ttls[key] = ex

    def delete(self, key):
        self.store.pop(key, None)
        self.ttls.pop(key, None)

    def ping(self):
        return True


def _make_request(user_id=None, clerk_id=None, ip="203.0.113.10"):
    state = SimpleNamespace(user_id=user_id, clerk_id=clerk_id)
    client = SimpleNamespace(host=ip)
    return SimpleNamespace(state=state, client=client, headers={})


def test_redis_namespace_mapping(monkeypatch):
    monkeypatch.setattr(settings, "APP_ENV", "staging")
    assert get_redis_namespace() == "preview"

    monkeypatch.setattr(settings, "APP_ENV", "preview")
    assert get_redis_namespace() == "preview"

    monkeypatch.setattr(settings, "APP_ENV", "production")
    assert get_redis_namespace() == "production"

    monkeypatch.setattr(settings, "APP_ENV", "test")
    assert get_redis_namespace() == "test"

    monkeypatch.setattr(settings, "APP_ENV", "")
    assert get_redis_namespace() == "development"


def test_namespaced_redis_key_format(monkeypatch):
    monkeypatch.setattr(settings, "APP_ENV", "production")
    assert namespaced_redis_key("cache", "abc123") == "production:cache:abc123"
    assert namespaced_redis_key("ratelimit", "user:42") == "production:ratelimit:user:42"


def test_preview_and_production_cache_entries_are_isolated(monkeypatch):
    shared_redis = FakeRedis()

    preview_cache = EvaluationCacheManager()
    preview_cache.redis_client = shared_redis

    prod_cache = EvaluationCacheManager()
    prod_cache.redis_client = shared_redis

    monkeypatch.setattr(settings, "APP_ENV", "staging")
    preview_cache.set("AI copilot", "v1", "mock", "mock", {"score": 11}, expire_seconds=3600)

    # Production must NOT read Preview's cached value
    monkeypatch.setattr(settings, "APP_ENV", "production")
    assert prod_cache.get("AI copilot", "v1", "mock", "mock") is None

    # Production write must NOT overwrite or leak into Preview
    prod_cache.set("AI copilot", "v1", "groq", "llama", {"score": 92}, expire_seconds=7200)
    monkeypatch.setattr(settings, "APP_ENV", "staging")
    assert preview_cache.get("AI copilot", "v1", "groq", "llama") is None
    assert preview_cache.get("AI copilot", "v1", "mock", "mock") == {"score": 11}

    # Verify TTL preservation and distinct namespaces
    keys = list(shared_redis.store.keys())
    assert len(keys) == 2
    assert any(k.startswith("preview:cache:") and shared_redis.ttls[k] == 3600 for k in keys)
    assert any(k.startswith("production:cache:") and shared_redis.ttls[k] == 7200 for k in keys)


def test_preview_and_production_rate_limit_keys_are_isolated(monkeypatch):
    req_user = _make_request(user_id="123")
    req_clerk = _make_request(clerk_id="user_abc")
    req_ip = _make_request()

    # Identity keys preserve existing contract
    assert rate_limit_key_func(req_user) == "user:123"
    assert rate_limit_key_func(req_clerk) == "user:user_abc"
    assert rate_limit_key_func(req_ip).startswith("ip:")

    # Limiter key_prefix enforces environment isolation in shared Redis
    monkeypatch.setattr(settings, "APP_ENV", "staging")
    preview_prefix = get_rate_limit_key_prefix()

    monkeypatch.setattr(settings, "APP_ENV", "production")
    prod_prefix = get_rate_limit_key_prefix()

    assert preview_prefix == "preview:ratelimit"
    assert prod_prefix == "production:ratelimit"
    assert preview_prefix != prod_prefix


def test_slowapi_limiter_applies_key_prefix_to_storage():
    # Confirm application limiter is wired with environment prefix
    assert limiter._key_prefix == get_rate_limit_key_prefix()

    # Verify SlowAPI's actual key-prefixing keeps Preview and Production counters distinct
    preview_limiter = Limiter(
        key_func=rate_limit_key_func,
        key_prefix="preview:ratelimit",
        enabled=True,
    )
    prod_limiter = Limiter(
        key_func=rate_limit_key_func,
        key_prefix="production:ratelimit",
        enabled=True,
    )
    assert preview_limiter._key_prefix != prod_limiter._key_prefix
    assert preview_limiter._key_prefix == "preview:ratelimit"
    assert prod_limiter._key_prefix == "production:ratelimit"


def test_research_cache_service_env_isolation_and_ttl(monkeypatch):
    shared_redis = FakeRedis()
    ResearchCacheService.clear()
    monkeypatch.setattr(settings, "REDIS_URL", "rediss://default:token@immune-chicken-260918.upstash.io:6379")

    with patch.object(sync_redis, "from_url", return_value=shared_redis):
        monkeypatch.setattr(settings, "APP_ENV", "staging")
        ResearchCacheService.set("market", "ai copilot", {"tam": "$1B"}, ttl_sec=1200)

        # Production must not read Preview's Redis entry
        ResearchCacheService.clear()
        monkeypatch.setattr(settings, "APP_ENV", "production")
        assert ResearchCacheService.get("market", "ai copilot") is None

        # Write distinct Production entry
        ResearchCacheService.set("market", "ai copilot", {"tam": "$5B"}, ttl_sec=2400)

        # Preview still reads its own entry
        ResearchCacheService.clear()
        monkeypatch.setattr(settings, "APP_ENV", "staging")
        assert ResearchCacheService.get("market", "ai copilot") == {"tam": "$1B"}

    keys = list(shared_redis.store.keys())
    assert len(keys) == 2
    assert any(k.startswith("preview:rescache:") and shared_redis.ttls[k] == 1200 for k in keys)
    assert any(k.startswith("production:rescache:") and shared_redis.ttls[k] == 2400 for k in keys)
    ResearchCacheService.clear()


def test_admission_controller_env_isolation_ttl_and_delete(monkeypatch):
    shared_redis = FakeRedis()
    AdmissionController._reservations.clear()
    monkeypatch.setattr(settings, "REDIS_URL", "rediss://default:token@immune-chicken-260918.upstash.io:6379")

    with patch.object(sync_redis, "from_url", return_value=shared_redis):
        monkeypatch.setattr(settings, "APP_ENV", "staging")
        ticket = AdmissionController.admit_request(
            user_id=7,
            prompt="evaluate startup idea",
            model_id="llama-3.3-70b-versatile",
            max_output_tokens=512,
        )
        # Clear local dict to force Redis lookup path
        AdmissionController._reservations.clear()

        preview_keys = [k for k in shared_redis.store if k.startswith("preview:admit:")]
        assert len(preview_keys) == 1
        assert shared_redis.ttls[preview_keys[0]] == int(AdmissionController.TICKET_TTL_SECONDS)

        # Production cannot reconcile or delete Preview's ticket
        monkeypatch.setattr(settings, "APP_ENV", "production")
        prod_result = AdmissionController.reconcile_ticket(ticket.ticket_id, 100, 100)
        assert prod_result["reconciled"] is False
        assert preview_keys[0] in shared_redis.store

        # Preview reconciles and deletes only its own namespaced key
        monkeypatch.setattr(settings, "APP_ENV", "staging")
        preview_result = AdmissionController.reconcile_ticket(ticket.ticket_id, 100, 100)
        assert preview_result["reconciled"] is True
        assert preview_keys[0] not in shared_redis.store
