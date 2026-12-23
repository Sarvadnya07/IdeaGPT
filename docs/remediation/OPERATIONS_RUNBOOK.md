# Operations Runbook (Phase 9)

## 1. Health & Observability Endpoints
- **Liveness:** `GET /health/live` (and `/api/health/live`) — fast process check returning `{ status: "live", service, version, git_sha }`. No DB/vendor dependencies.
- **Readiness:** `GET /health/ready` (and `/api/health/ready`) — checks database availability before routing traffic.
- **Metrics / Diagnostics:** Protected by `verify_metrics_auth` (constant-time `hmac.compare_digest` for `METRICS_SCRAPE_TOKEN` or valid Clerk JWT).

## 2. Operational Procedures

### Application Restart
1. Trigger rolling restart via container host (`railway restart` or platform UI).
2. Confirm `GET /health/live` returns HTTP 200 with expected `git_sha`.
3. Confirm `GET /health/ready` returns HTTP 200.

### Failed Deployment Rollback
1. Re-deploy previous immutable GHCR image tag (`ghcr.io/<owner>/ideagpt-api:sha-<prev_sha>`).
2. Roll back Vercel frontend deployment to the previous verified production deployment.
3. Verify `/health/live`, `/health/ready`, and authenticated dashboard load.
4. Note: Never run destructive Alembic downgrades against production data without a verified backup.

### Database Connectivity Failure
1. Inspect managed PostgreSQL status and connection limits (`DB_POOL_SIZE`, `DB_MAX_OVERFLOW`).
2. Check API structured JSON logs by `x-request-id` for `SQLAlchemyError` / `TimeoutError`.
3. Confirm `GET /health/ready` fails closed (does not return fake 200).

### AI Provider Outage
1. Check `ideagpt_ai_tasks` metrics and provider health endpoint.
2. Gateway automatically quarantines failing models (404/403) and routes to healthy configured providers.
3. Confirm user-facing errors classify outages transparently without fabricating AI output.

### Credential Rotation (`CREDENTIAL_ENCRYPTION_KEY`, `CLERK_SECRET_KEY`, `GROQ_API_KEY`)
1. Generate new cryptographically strong secret in secret manager (never commit to git).
2. Update environment variable in container host and trigger rolling restart.
3. For `CREDENTIAL_ENCRYPTION_KEY`: plan a dual-key migration window (`MultiFernet`) to re-encrypt existing `provider_credentials` rows before retiring the old key.
4. Verify `GET /health/ready` and a synthetic authenticated BYOK verify call.

### Backup & Restoration
- Backup: `pg_dump --format=custom --no-owner --no-privileges "$DATABASE_URL" > ideagpt-$(date -u +%Y%m%dT%H%M%SZ).dump`
- Restore (isolated target): `pg_restore --clean --if-exists --no-owner --no-privileges -d "$RESTORE_DATABASE_URL" <file>.dump`
- Verify: `alembic current` matches expected head and row counts match source.
