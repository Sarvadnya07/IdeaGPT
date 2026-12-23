# Authentication & Multi-Tenancy Security (Phase 4)

## 1. Authentication Lifecycle Verified
- Inspected `apps/api/app/core/security.py` and `apps/api/app/api/dependencies/auth.py`.
- **RS256 Enforcement:** Rejects non-RS256 headers before JWKS lookup; prevents algorithm confusion.
- **JWKS Verification:** Uses `PyJWKClient` with 5-minute TTL cache and automatic re-fetch on `kid` miss.
- **Required Claims:** Enforces `sub`, `exp`, `iat`, `nbf`, and `iss` (mandatory in production). Validates `azp` when `CLERK_AUTHORIZED_PARTY` is configured.
- **Fail-Closed Production Rules:** Missing `CLERK_PUBLISHABLE_KEY` / `CLERK_JWT_ISSUER` raises HTTP 500 instead of bypassing auth. Invalid/expired/forged tokens raise HTTP 401.
- **Isolated Test Mode:** HS256 test tokens accepted only when `APP_ENV == "test"` AND `CLERK_JWT_TEST_SECRET` is explicitly set.
- **User Sync:** `clerk_id`, `email`, and `name` come solely from verified JWT claims; concurrent first-login races handled via `IntegrityError` rollback + re-fetch.

## 2. Fixes Applied
1. Removed misleading `= None` default on `Depends(get_current_user)` in `compare_evaluation_versions` and `compare_idea_evaluation_versions_alias` (`apps/api/app/api/routes/evaluation_routes.py`).
   - Verified no other route in `apps/api/app/api/routes/` has `Depends(get_current_user) = None`.
2. Replaced `token == settings.METRICS_SCRAPE_TOKEN` with `hmac.compare_digest(...)` in `verify_metrics_auth` (`apps/api/app/api/dependencies/auth.py`) to eliminate timing side-channel.

## 3. Multi-Tenancy Verification
- `AiTaskService.get_task_by_id` filters on `AiTask.id == task_id AND AiTask.user_id == user.id`.
- `AiTaskService.create_task` invokes `assert_tenant_links(db, user.id, project_id, idea_id)` before persisting.
- `CredentialVaultService` scopes every read/write/revoke/delete to `ProviderCredential.user_id == user.id`.
- Evaluation compare and export routes scope to `current_user.id` via `evaluation_service.get_evaluation` and `_handle_compare_evaluation_versions`.
- Automated auth & tenant isolation tests pass (`tests/test_auth.py`, `tests/test_evaluation_version_comparison.py`, `tests/test_proxy_and_metrics.py`).

## 4. Remaining Considerations
- Live end-to-end Clerk login against production Clerk instance requires live production credentials (not present in automated CI).
