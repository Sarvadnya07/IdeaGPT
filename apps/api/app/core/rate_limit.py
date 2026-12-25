"""
IdeaGPT API — Rate Limiter & Abuse Protection Module

Features:
- Centralized Limiter using SlowAPI
- User-aware rate keying: Uses cryptographically verified `request.state.user_id` or `request.state.clerk_id` if set,
  falling back to client remote IP address via `get_remote_address`.
- Configurable limits via app settings (e.g. AI evaluation, write API, default API limits).
- Standardized HTTP 429 JSON response handler with Retry-After headers.
"""

import logging
from typing import Optional
from fastapi import Request, Response
from fastapi.responses import JSONResponse
from slowapi import Limiter
from slowapi.errors import RateLimitExceeded

from app.core.config import settings
from app.core.proxy import get_client_ip
from app.core.redis import normalize_redis_url, get_redis_namespace

logger = logging.getLogger(__name__)


def rate_limit_key_func(request: Request) -> str:
    """
    Derives the rate-limiting identity key.

    Priority:
    1. Cryptographically verified `request.state.user_id` or `request.state.clerk_id` (attached during auth).
    2. Fallback to client IP address via trusted proxy topology.
    """
    user_id = getattr(request.state, "user_id", None)
    if user_id:
        return f"user:{user_id}"

    clerk_id = getattr(request.state, "clerk_id", None)
    if clerk_id:
        return f"user:{clerk_id}"

    return f"ip:{get_client_ip(request)}"


def get_rate_limit_key_prefix() -> str:
    """Returns environment-isolated SlowAPI key prefix for shared Redis backends."""
    return f"{get_redis_namespace()}:ratelimit"


# Determine storage backend (normalized Redis URL if configured, otherwise process-local in-memory)
storage_uri = normalize_redis_url(settings.RATE_LIMIT_STORAGE_URL or settings.REDIS_URL)

limiter = Limiter(
    key_func=rate_limit_key_func,
    key_prefix=get_rate_limit_key_prefix(),
    storage_uri=storage_uri if storage_uri else None,
    enabled=settings.RATE_LIMIT_ENABLED and settings.APP_ENV != "test",
)


def custom_rate_limit_exceeded_handler(request: Request, exc: Exception) -> Response:
    """
    Standardized FastAPI HTTP 429 response handler.
    Matches IdeaGPT error schema and attaches a Retry-After header.
    """
    client_ip = get_client_ip(request)
    detail = getattr(exc, "detail", "Rate limit exceeded")
    logger.warning(
        "Rate limit exceeded: path=%s ip=%s limit=%s",
        request.url.path,
        client_ip,
        detail,
    )

    try:
        from app.core.metrics import record_rate_limit_exceeded
        record_rate_limit_exceeded(request.url.path)
    except Exception:
        pass

    request_id = getattr(request.state, "request_id", "") or ""

    headers = {"x-request-id": request_id}
    retry_after = getattr(exc, "retry_after", None)
    if retry_after is not None:
        headers["Retry-After"] = str(int(retry_after))
    else:
        headers["Retry-After"] = "60"

    return JSONResponse(
        status_code=429,
        headers=headers,
        content={
            "type": "https://httpstatuses.com/429",
            "title": "Too Many Requests",
            "status": 429,
            "detail": str(detail) if detail else "Too many requests",
            "request_id": request_id,
            # Backward-compatible fields
            "error": "Rate limit exceeded. Please wait before retrying.",
            "code": "RATE_LIMIT_EXCEEDED",
        },
    )
