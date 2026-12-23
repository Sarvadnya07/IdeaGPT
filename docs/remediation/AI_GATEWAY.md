# AI Gateway & Provider Reliability (Phase 5)

## 1. Architecture Verified
- Central registry: `apps/api/app/ai/gateway/registry.py` (`GatewayProviderRegistry`).
- Registered adapters: `groq`, `gemini`, `ollama`, `openai`, `tavily`, `mock`.
- Capability router: `apps/api/app/ai/gateway/router.py` (`CapabilityRouter`) with allowlist validation, capability matching, deterministic scoring, and explicit fallback metadata.
- Dynamic model quarantine evicts models returning 404/403 or fatal errors for a configurable TTL.
- Retries & error classification: `AIRetryPolicy` + typed `AIException`, `AIUnavailableException`, `AIQuotaExceededException`, `AIInvalidModelException`.
- Legacy `app/ai/providers` is confined to orchestrator imports by `tests/test_architecture_fitness.py`.

## 2. Defect Found & Fixed
- **False Cold-Start Availability (`apps/api/app/ai/gateway/registry.py`):**
  - `STATIC_BASELINE_MODELS` hardcoded `configured=True, available=True` for Groq and Tavily models, and `_last_models_fetch` was initialized to `time.time()`.
  - On cold start (for the first 60 seconds), `/ai/models` would advertise Groq and Tavily as configured and available even when API keys were missing.
  - **Fix:** Marked all `STATIC_BASELINE_MODELS` entries as `configured=False, available=False`, initialized `_cached_models = []`, and set `_last_models_fetch = 0.0` so the first discovery call queries real adapter configuration and health. Also added `-> None` return annotation on `__init__`.

## 3. Verification
- `tests/test_ai_runtime_truth.py`, `tests/test_ai_foundation.py`, `tests/test_ai_gateway_evidence.py`, `tests/test_ai_gateway_providers.py`, `tests/test_ai_gateway_router.py`, `tests/test_ai_gateway_security.py`, `tests/test_ai_gateway_security_hardening.py` all pass.
- Note: Live provider inference tests (Groq/OpenAI/Gemini/Tavily) are skipped when API keys are absent (4 skipped in baseline pytest).

## 4. Known Debt
- `app/ai/orchestrator/orchestrator.py` remains large (~942 LOC with inline fallback payload factories); decomposition should follow characterization testing (tracked as P2).
