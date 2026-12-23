# Tenant Isolation Certification (Phase 4)

**Date:** 2026-12-23
**Status:** **PASS (API/DB/unit layer)** / **BLOCKED (live two-account browser Clerk)**

## 1. Verified Isolation Controls
- `tests/test_auth.py` (`test_13`–`test_17`):
  - User A cannot read User B's project — **PASS**
  - User A cannot update User B's project — **PASS**
  - User A cannot delete User B's project — **PASS**
  - User A cannot read User B's ideas — **PASS**
  - User A cannot trigger evaluation on User B's idea — **PASS**
- `tests/test_security_hardening.py`: `test_cross_tenant_project_isolation`, `test_users_cannot_escalate_role_via_patch_me` — **PASS**
- `apps/api/app/services/credential_vault_service.py`: all queries scoped by `ProviderCredential.user_id == user.id`.
- `apps/api/app/services/ai_task_service.py`: all lookups scoped by `AiTask.user_id == user.id`; creation enforces `assert_tenant_links`.
- `apps/api/app/api/routes/evaluation_routes.py`: unsafe `= None` auth default removed from both compare routes.

## 2. Remaining Gate
- Live browser two-account isolation (`STAGING_CLERK_EMAIL_A` vs `STAGING_CLERK_EMAIL_B`) against deployed staging API + DB remains **BLOCKED** pending staging deployment and Clerk test accounts.
