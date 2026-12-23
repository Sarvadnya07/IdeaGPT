import os
from typing import Any
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker

from app.core.config import settings


# Resilient engine options based on backend dialect
_engine_kwargs: dict[str, Any] = {
    "echo": (settings.APP_ENV == "development"),
    "pool_pre_ping": True,
}

db_url = settings.async_database_url

is_serverless = bool(os.getenv("VERCEL") or os.getenv("AWS_LAMBDA_FUNCTION_NAME"))
default_pool_size = 5 if is_serverless else 20
default_max_overflow = 5 if is_serverless else 10

if "postgresql" in db_url or "asyncpg" in db_url:
    statement_timeout_ms = int(os.getenv("DB_STATEMENT_TIMEOUT_MS", "30000"))
    command_timeout_sec = float(os.getenv("DB_COMMAND_TIMEOUT_SEC", "35"))
    connect_args: dict[str, Any] = {
        "command_timeout": command_timeout_sec,
        "server_settings": {
            "statement_timeout": str(statement_timeout_ms),
        },
    }

    # asyncpg does not accept libpq's ?sslmode=... query parameter directly.
    # Normalize sslmode / ssl params and disable prepared-statement cache for
    # Supabase transaction pooler (PgBouncer on port 6543).
    try:
        from sqlalchemy.engine import make_url
        parsed = make_url(db_url)
        query = dict(parsed.query)
        sslmode = query.pop("sslmode", None)
        if sslmode in ("require", "verify-ca", "verify-full"):
            connect_args["ssl"] = "require"
        if parsed.port == 6543 or (parsed.host and "pooler.supabase.com" in parsed.host and parsed.port == 6543):
            connect_args["statement_cache_size"] = 0
        if sslmode is not None:
            parsed = parsed.set(query=query)
            db_url = parsed.render_as_string(hide_password=False)
    except Exception:
        pass

    _engine_kwargs.update({
        "pool_size": int(os.getenv("DB_POOL_SIZE", default_pool_size)),
        "max_overflow": int(os.getenv("DB_MAX_OVERFLOW", default_max_overflow)),
        "pool_recycle": 180 if is_serverless else 300,
        "pool_timeout": 30,
        "connect_args": connect_args,
    })

engine = create_async_engine(
    db_url,
    **_engine_kwargs,
)

AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
)


