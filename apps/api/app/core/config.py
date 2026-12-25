import re
from pathlib import Path
import base64
import os
from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import Optional, List

_SCHEMA_NAME_RE = re.compile(r"^[a-zA-Z_][a-zA-Z0-9_]{0,62}$")

# Locate apps/api/.env dynamically if present on local disk for development
_API_DIR = Path(__file__).resolve().parent.parent.parent
_LOCAL_ENV_FILE = _API_DIR / ".env"
_ENV_FILE_PATH = str(_LOCAL_ENV_FILE) if _LOCAL_ENV_FILE.exists() else None


def _derive_clerk_issuer(publishable_key: str) -> Optional[str]:
    """
    Derive the Clerk issuer URL from a Clerk publishable key.

    Clerk publishable keys are formatted as:
        pk_test_<base64url-encoded-frontend-api>
        pk_live_<base64url-encoded-frontend-api>

    The encoded payload decodes to something like:
        smart-duckling-70.clerk.accounts.dev$

    Stripping the trailing '$' gives the Clerk Frontend API host,
    and prepending 'https://' gives the issuer URL.
    """
    try:
        parts = publishable_key.split("_", 2)
        if len(parts) != 3 or parts[0] != "pk":
            return None
        encoded = parts[2]
        # Add padding if needed for standard base64
        padding = 4 - len(encoded) % 4
        if padding != 4:
            encoded += "=" * padding
        decoded = base64.b64decode(encoded).decode("utf-8").rstrip("$")
        # Sanity check: decoded host must be a non-empty hostname-like string
        if not decoded or "." not in decoded or any(c in decoded for c in " \t\n\r"):
            return None
        return f"https://{decoded}"
    except Exception:
        return None


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=_ENV_FILE_PATH,
        extra="ignore"
    )

    PROJECT_NAME: str = "IdeaGPT API"
    VERSION: str = "1.0.0"
    GIT_SHA: Optional[str] = None
    APP_ENV: str = "development"  # development | test | production

    DATABASE_URL: Optional[str] = "sqlite+aiosqlite:///./ideagpt.db"
    DB_SCHEMA: Optional[str] = None
    REDIS_URL: Optional[str] = None

    # Rate Limiting & Abuse Protection
    RATE_LIMIT_ENABLED: bool = True
    RATE_LIMIT_STORAGE_URL: Optional[str] = None
    AI_EVALUATION_RATE_LIMIT: str = "5/minute"
    AI_GENERATION_RATE_LIMIT: str = "10/minute"
    WRITE_API_RATE_LIMIT: str = "30/minute"
    DEFAULT_API_RATE_LIMIT: str = "60/minute"

    # Reverse Proxy Topology & Forwarded Header Trust
    # Comma-separated list of trusted proxy IPs or CIDR subnets.
    # NEVER set to "*" in production.
    FORWARDED_ALLOW_IPS: str = "127.0.0.1,::1"

    # Metrics & Observability
    METRICS_SCRAPE_TOKEN: Optional[str] = None

    # AI Providers (Loaded lazily, no placeholder text)
    OPENAI_API_KEY: Optional[str] = None
    GEMINI_API_KEY: Optional[str] = None
    ANTHROPIC_API_KEY: Optional[str] = None
    TAVILY_API_KEY: Optional[str] = None

    DEFAULT_PROVIDER: str = "mock"
    ENABLE_OPENAI: bool = False
    ENABLE_GEMINI: bool = False
    ENABLE_OLLAMA: bool = False
    OLLAMA_URL: str = "http://localhost:11434"
    CUSTOM_PROVIDER_URL: Optional[str] = None
    CUSTOM_PROVIDER_KEY: Optional[str] = None

    GROQ_API_KEY: Optional[str] = None
    GROQ_BASE_URL: str = "https://api.groq.com/openai/v1"
    ENABLE_GROQ: Optional[bool] = None
    GROQ_DEFAULT_MODEL: str = "auto"

    # BYOK Credential Vault Encryption Key
    CREDENTIAL_ENCRYPTION_KEY: Optional[str] = None

    # ---------------------------------------------------------------------------
    # Clerk Authentication
    #
    # CLERK_PUBLISHABLE_KEY is used to derive the issuer URL and JWKS endpoint.
    # The JWKS endpoint (/.well-known/jwks.json) is public — no secret key is
    # required to fetch it.
    #
    # CLERK_SECRET_KEY is NOT required for JWT verification and should NOT be
    # placed in the API .env unless you explicitly need Clerk backend API calls
    # (e.g., user management, webhooks).  Do NOT expose it to the frontend.
    #
    # CLERK_JWT_ISSUER optionally overrides the issuer derived from the
    # publishable key.  Set this in production for strict validation.
    #
    # CLERK_AUTHORIZED_PARTY optionally enforces the `azp` claim (authorized
    # party), which Clerk sets to the origin of the session.
    #
    # CLERK_JWT_TEST_SECRET enables deterministic HS256 test tokens ONLY when
    # APP_ENV=test.  Never set this in production.
    # ---------------------------------------------------------------------------
    CLERK_PUBLISHABLE_KEY: Optional[str] = None
    CLERK_SECRET_KEY: Optional[str] = None
    CLERK_JWT_ISSUER: Optional[str] = None        # optional: overrides derived issuer
    CLERK_AUTHORIZED_PARTY: Optional[str] = None  # optional: validates azp claim
    CLERK_JWT_TEST_SECRET: Optional[str] = None   # test mode only — never production

    # ---------------------------------------------------------------------------
    # CORS
    # Comma-separated list of allowed origins.
    # Example: CORS_ORIGINS=http://localhost:3000,https://ideagpt.dev
    # ---------------------------------------------------------------------------
    CORS_ORIGINS: str = "http://localhost:3000,http://127.0.0.1:3000,http://localhost:3001,http://127.0.0.1:3001"
    CORS_ORIGIN_REGEX: Optional[str] = None

    @property
    def clerk_issuer(self) -> Optional[str]:
        """
        Returns the Clerk issuer URL.
        Priority: explicit CLERK_JWT_ISSUER → derived from CLERK_PUBLISHABLE_KEY → None
        """
        if self.CLERK_JWT_ISSUER:
            return self.CLERK_JWT_ISSUER
        if self.CLERK_PUBLISHABLE_KEY:
            return _derive_clerk_issuer(self.CLERK_PUBLISHABLE_KEY)
        return None

    @property
    def clerk_jwks_url(self) -> Optional[str]:
        """Returns the Clerk JWKS endpoint URL, or None if unconfigured."""
        issuer = self.clerk_issuer
        if issuer:
            return f"{issuer.rstrip('/')}/.well-known/jwks.json"
        return None

    @property
    def cors_origins_list(self) -> List[str]:
        """Parse the comma-separated CORS_ORIGINS into a list."""
        return [o.strip() for o in self.CORS_ORIGINS.split(",") if o.strip()]

    @property
    def resolved_db_schema(self) -> Optional[str]:
        """
        Return the validated PostgreSQL schema name for environment isolation, or None
        when unset (preserving default `public` / SQLite behavior).
        Strictly validates against SQL identifier rules to prevent injection.
        """
        raw = (self.DB_SCHEMA or "").strip()
        if not raw:
            return None
        if not _SCHEMA_NAME_RE.match(raw):
            raise ValueError(
                f"Invalid DB_SCHEMA='{raw}'. Must match ^[a-zA-Z_][a-zA-Z0-9_]{{0,62}}$."
            )
        return raw

    @property
    def async_database_url(self) -> str:
        """
        Normalize DATABASE_URL for SQLAlchemy async engine (asyncpg or aiosqlite).
        Standard postgresql:// or postgresql+psycopg2:// URLs are safely normalized to postgresql+asyncpg://.
        """
        raw = self.DATABASE_URL or "sqlite+aiosqlite:///./ideagpt.db"
        try:
            from sqlalchemy.engine import make_url
            u = make_url(raw)
            if u.drivername in ("postgresql", "postgres", "postgresql+psycopg2"):
                u = u.set(drivername="postgresql+asyncpg")
            elif u.drivername == "sqlite":
                u = u.set(drivername="sqlite+aiosqlite")
            return u.render_as_string(hide_password=False)
        except Exception:
            return raw

    @property
    def sync_database_url(self) -> str:
        """
        Normalize DATABASE_URL for synchronous tools such as Alembic (psycopg2 or sqlite).
        """
        raw = self.DATABASE_URL or "sqlite:///./ideagpt.db"
        try:
            from sqlalchemy.engine import make_url
            u = make_url(raw)
            if u.drivername in ("postgresql+asyncpg", "postgres", "postgresql"):
                u = u.set(drivername="postgresql+psycopg2")
            elif u.drivername == "sqlite+aiosqlite":
                u = u.set(drivername="sqlite")
            return u.render_as_string(hide_password=False)
        except Exception:
            return raw

    def validate_production_config(self):
        """
        Validates critical configuration parameters when running in production/staging mode.
        Fails fast with RuntimeError if insecure or unknown settings are detected.
        """
        allowed_envs = {"development", "test", "staging", "production"}
        if self.APP_ENV not in allowed_envs:
            raise RuntimeError(
                f"CONFIG ERROR: Invalid APP_ENV='{self.APP_ENV}'. Must be one of {sorted(allowed_envs)}."
            )
        if self.APP_ENV in ("production", "staging"):
            if not self.clerk_issuer:
                raise RuntimeError("PRODUCTION CONFIG ERROR: CLERK_PUBLISHABLE_KEY or CLERK_JWT_ISSUER must be configured in production.")
            if self.CLERK_JWT_TEST_SECRET:
                raise RuntimeError("PRODUCTION CONFIG SECURITY ERROR: CLERK_JWT_TEST_SECRET must NOT be set in production.")
            if "*" in self.cors_origins_list:
                raise RuntimeError("PRODUCTION CONFIG SECURITY ERROR: CORS_ORIGINS cannot contain wildcard '*' in production.")
            if "sqlite" in (self.async_database_url or ""):
                raise RuntimeError("PRODUCTION CONFIG ERROR: SQLite DATABASE_URL cannot be used in production. PostgreSQL is required.")
            if not self.CREDENTIAL_ENCRYPTION_KEY:
                raise RuntimeError("PRODUCTION CONFIG SECURITY ERROR: CREDENTIAL_ENCRYPTION_KEY must be configured in production for BYOK vault security.")
            if self.FORWARDED_ALLOW_IPS.strip() == "*":
                raise RuntimeError("PRODUCTION CONFIG SECURITY ERROR: FORWARDED_ALLOW_IPS cannot be '*' in production. Specify explicit trusted proxy IPs or CIDR subnets.")

    @property
    def resolved_git_sha(self) -> str:
        """Resolve deployment commit SHA from explicit config or platform env vars."""
        explicit = (self.GIT_SHA or "").strip()
        if explicit and explicit.lower() != "unknown":
            return explicit
        return (
            os.getenv("RENDER_GIT_COMMIT")
            or os.getenv("VERCEL_GIT_COMMIT_SHA")
            or os.getenv("RAILWAY_GIT_COMMIT_SHA")
            or "unknown"
        )

    def get_config_status(self) -> dict[str, str]:
        """
        Return the status of key security configuration variables without exposing sensitive secret values.
        """
        return {
            "APP_ENV": self.APP_ENV,
            "VERSION": self.VERSION,
            "GIT_SHA": self.resolved_git_sha,
            "DATABASE_DRIVER": "asyncpg" if "asyncpg" in self.async_database_url else ("aiosqlite" if "sqlite" in self.async_database_url else "other"),
            "CLERK_PUBLISHABLE_KEY": "configured" if self.CLERK_PUBLISHABLE_KEY else "missing",
            "CLERK_JWT_ISSUER": "explicitly_configured" if self.CLERK_JWT_ISSUER else ("derived" if self.clerk_issuer else "missing"),
            "CLERK_SECRET_KEY": "configured" if self.CLERK_SECRET_KEY else "absent",
            "CLERK_JWT_TEST_SECRET": "configured" if self.CLERK_JWT_TEST_SECRET else "absent",
            "CORS_ORIGINS": f"configured ({len(self.cors_origins_list)} origins)" if self.cors_origins_list else "missing",
            "FORWARDED_ALLOW_IPS": self.FORWARDED_ALLOW_IPS,
            "METRICS_SCRAPE_TOKEN": "configured" if self.METRICS_SCRAPE_TOKEN else "absent",
        }


settings = Settings()
try:
    settings.validate_production_config()
except RuntimeError as err:
    import logging
    if settings.APP_ENV in ("production", "staging"):
        # F-04: fail closed at import time so a mis-configured deployed process
        # cannot serve requests with SQLite or insecure configuration.
        logging.getLogger("uvicorn.error").critical(str(err))
        raise
    logging.getLogger("uvicorn.error").error(str(err))

