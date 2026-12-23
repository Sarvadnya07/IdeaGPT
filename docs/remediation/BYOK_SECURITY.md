# BYOK Credential Security (Phase 6)

## 1. Implementation Verified
- Service: `apps/api/app/services/credential_vault_service.py`
- Routes: `apps/api/app/api/routes/credential_routes.py` (`/api/v1/ai/credentials`)
- **Encryption at Rest:** Uses `cryptography.fernet.Fernet` (AES-128-CBC + HMAC-SHA256 authenticated encryption with unique random 128-bit IV per ciphertext).
- **Key Derivation:** SHA-256 digest of `CREDENTIAL_ENCRYPTION_KEY`, URL-safe base64 encoded for Fernet.
- **Fail-Closed Production:** Raises `RuntimeError` if `APP_ENV == "production"` and `CREDENTIAL_ENCRYPTION_KEY` is unset or blank. Development fallback is strictly gated out of production.
- **Secret Redaction:** `mask_api_key()` returns only `prefix...suffix` hints (e.g., `gsk_...9a4b`); plaintext keys are never returned by list/create endpoints.
- **Tenant Isolation:** Every lookup, upsert, revoke, and delete filters by `ProviderCredential.user_id == user.id`.

## 2. Hardening Applied
- Redacted raw exception text on decryption failure (`logger.error("Failed to decrypt credential for user %s: %s", user_id, type(exc).__name__)`) to avoid accidental leakage of secret fragments or ciphertext details in logs.

## 3. Recommended Follow-Ups (P1/P2)
- Add explicit `@limiter.limit(...)` rate limiting to `POST /ai/credentials` and `POST /ai/credentials/{provider}/verify` (outbound provider verification).
- Document key-rotation workflow (dual-key `MultiFernet` decryption during rotation windows) when rotating `CREDENTIAL_ENCRYPTION_KEY`.
