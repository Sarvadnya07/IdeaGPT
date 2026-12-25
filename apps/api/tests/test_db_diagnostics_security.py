"""
Regression tests for Gate A security fixes in /health/db-diagnostics:
- Never leaks raw exception details / stack traces to clients.
- Uses settings.resolved_db_schema (parameterized) instead of hardcoded 'public'.
"""

import socket
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock, patch

import pytest

from app import main as app_main


def test_main_py_has_no_hardcoded_public_schema_query():
    source = (Path(__file__).resolve().parent.parent / "app" / "main.py").read_text(encoding="utf-8")
    assert "table_schema = 'public'" not in source
    assert "table_schema = :schema" in source


@pytest.mark.asyncio
async def test_db_diagnostics_dns_failure_does_not_leak_exception():
    secret_marker = "INTERNAL_DNS_TRACE_SECRET_12345"
    with (
        patch.dict("os.environ", {"DATABASE_URL": "postgresql+asyncpg://user:pass@db.example.com:5432/postgres"}, clear=False),
        patch.object(app_main, "settings", SimpleNamespace(
            DATABASE_URL="postgresql+asyncpg://user:pass@db.example.com:5432/postgres",
            APP_ENV="production",
            resolved_db_schema="production",
        )),
        patch.object(socket, "getaddrinfo", side_effect=socket.gaierror(secret_marker)),
    ):
        result = await app_main.health_db_diagnostics(_=True)

    assert result["failure_class"] == "A_DNS"
    assert secret_marker not in str(result["dns"])
    assert secret_marker not in str(result["error_details"])
    assert result["error_details"] == "DNS resolution failed. See server logs."


@pytest.mark.asyncio
async def test_db_diagnostics_pg_failure_sanitizes_and_classifies():
    secret_marker = "password authentication failed for secret_internal_user_xyz"
    mock_session = AsyncMock()
    mock_session.execute = AsyncMock(side_effect=RuntimeError(secret_marker))
    mock_cm = MagicMock()
    mock_cm.__aenter__ = AsyncMock(return_value=mock_session)
    mock_cm.__aexit__ = AsyncMock(return_value=None)

    with (
        patch.dict("os.environ", {"DATABASE_URL": "postgresql+asyncpg://user:pass@db.example.com:5432/postgres"}, clear=False),
        patch.object(app_main, "settings", SimpleNamespace(
            DATABASE_URL="postgresql+asyncpg://user:pass@db.example.com:5432/postgres",
            APP_ENV="production",
            resolved_db_schema="production",
        )),
        patch.object(socket, "getaddrinfo", return_value=[(socket.AF_INET, socket.SOCK_STREAM, 6, "", ("127.0.0.1", 5432))]),
        patch("asyncio.open_connection", return_value=(MagicMock(), MagicMock(close=MagicMock(), wait_closed=AsyncMock()))),
        patch("app.core.database.AsyncSessionLocal", return_value=mock_cm),
    ):
        result = await app_main.health_db_diagnostics(_=True)

    assert result["failure_class"] == "E_AUTHENTICATION"
    assert result["auth_query"] == "FAILED"
    assert secret_marker not in str(result["error_details"])
    assert result["error_details"] == "Database diagnostic query failed. See server logs."


@pytest.mark.asyncio
async def test_db_diagnostics_uses_parameterized_resolved_schema():
    calls = []

    async def fake_execute(stmt, params=None):
        calls.append((str(stmt), params))
        res = MagicMock()
        res.scalar.return_value = 1 if "SELECT 1" in str(stmt) else "ok"
        res.all.return_value = [("projects",)]
        return res

    mock_session = AsyncMock()
    mock_session.execute = AsyncMock(side_effect=fake_execute)
    mock_cm = MagicMock()
    mock_cm.__aenter__ = AsyncMock(return_value=mock_session)
    mock_cm.__aexit__ = AsyncMock(return_value=None)

    with (
        patch.dict("os.environ", {"DATABASE_URL": "postgresql+asyncpg://user:pass@db.example.com:5432/postgres"}, clear=False),
        patch.object(app_main, "settings", SimpleNamespace(
            DATABASE_URL="postgresql+asyncpg://user:pass@db.example.com:5432/postgres",
            APP_ENV="production",
            resolved_db_schema="production",
        )),
        patch.object(socket, "getaddrinfo", return_value=[(socket.AF_INET, socket.SOCK_STREAM, 6, "", ("127.0.0.1", 5432))]),
        patch("asyncio.open_connection", return_value=(MagicMock(), MagicMock(close=MagicMock(), wait_closed=AsyncMock()))),
        patch("app.core.database.AsyncSessionLocal", return_value=mock_cm),
    ):
        result = await app_main.health_db_diagnostics(_=True)

    assert result["tables"] == ["projects"]
    schema_calls = [c for c in calls if "information_schema.tables" in c[0]]
    assert len(schema_calls) == 1
    assert "table_schema = :schema" in schema_calls[0][0]
    assert schema_calls[0][1] == {"schema": "production"}
