"""
Unit tests for PostgreSQL schema isolation configuration and Alembic targeting.
No live Supabase connection or cloud mutation is performed.
"""

from pathlib import Path

import pytest

from app.core.config import Settings
from app.core.database import build_pg_server_settings, is_supabase_pooler_host


def _load_alembic_env_helper():
    """Extract build_schema_include_name without executing Alembic CLI runtime."""
    env_path = Path(__file__).resolve().parent.parent / "alembic" / "env.py"
    source = env_path.read_text(encoding="utf-8")
    ns: dict = {}
    start = source.index("def build_schema_include_name(")
    end = source.index("\n\ndef run_migrations_online(")
    exec(source[start:end], ns)
    return ns["build_schema_include_name"]


def test_resolved_db_schema_defaults_to_none_when_unset():
    s = Settings(DB_SCHEMA=None)
    assert s.resolved_db_schema is None

    s_empty = Settings(DB_SCHEMA="   ")
    assert s_empty.resolved_db_schema is None


@pytest.mark.parametrize("schema", ["preview", "production", "public", "_env_2"])
def test_resolved_db_schema_accepts_valid_identifiers(schema: str):
    s = Settings(DB_SCHEMA=f" {schema} ")
    assert s.resolved_db_schema == schema


@pytest.mark.parametrize(
    "bad_schema",
    [
        "preview; DROP TABLE users",
        "123invalid",
        "bad-name",
        "public,preview",
        'quote"name',
        "a" * 64,
    ],
)
def test_resolved_db_schema_rejects_invalid_or_unsafe_names(bad_schema: str):
    s = Settings(DB_SCHEMA=bad_schema)
    with pytest.raises(ValueError, match="Invalid DB_SCHEMA"):
        _ = s.resolved_db_schema


def test_build_pg_server_settings_restricts_search_path_strictly():
    default_settings = build_pg_server_settings(30000, db_schema=None)
    assert default_settings == {"statement_timeout": "30000"}
    assert "search_path" not in default_settings

    preview_settings = build_pg_server_settings(30000, db_schema="preview")
    assert preview_settings == {
        "statement_timeout": "30000",
        "search_path": "preview",
    }

    prod_settings = build_pg_server_settings(30000, db_schema="production")
    assert prod_settings == {
        "statement_timeout": "30000",
        "search_path": "production",
    }


def test_alembic_include_name_isolates_target_schema():
    build_schema_include_name = _load_alembic_env_helper()

    assert build_schema_include_name(None) is None

    preview_filter = build_schema_include_name("preview")
    assert preview_filter("preview", "schema", {}) is True
    assert preview_filter("production", "schema", {}) is False
    assert preview_filter("public", "schema", {}) is False
    assert preview_filter("users", "table", {"schema_name": "preview"}) is True

    prod_filter = build_schema_include_name("production")
    assert prod_filter("production", "schema", {}) is True
    assert prod_filter("preview", "schema", {}) is False
    assert prod_filter("public", "schema", {}) is False


@pytest.mark.parametrize(
    "host",
    [
        "pooler.supabase.com",
        "aws-0-ap-south-1.pooler.supabase.com",
        "AWS-0-US-EAST-1.POOLER.SUPABASE.COM.",
    ],
)
def test_is_supabase_pooler_host_accepts_valid_hosts(host: str):
    assert is_supabase_pooler_host(host) is True


@pytest.mark.parametrize(
    "host",
    [
        None,
        "",
        "   ",
        "supabase.com",
        "evil-pooler.supabase.com",
        "notpooler.supabase.com",
        "pooler.supabase.com.evil.example",
        "evil.example/pooler.supabase.com",
    ],
)
def test_is_supabase_pooler_host_rejects_malicious_or_lookalike_hosts(host: str | None):
    assert is_supabase_pooler_host(host) is False
