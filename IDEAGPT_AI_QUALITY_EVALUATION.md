# IdeaGPT — AI Quality Evaluation Report

**Date:** 2026-12-26

- **Current live provider configuration:** `DEFAULT_PROVIDER=mock` on both `ideagpt-api-prod` and `ideagpt-api-preview` (no paid `GROQ_API_KEY` / `OPENAI_API_KEY` / `GEMINI_API_KEY` set).
- **Automated deterministic AI tests (`VERIFIED`):** Covered inside `357 passed, 4 skipped` backend suite (`test_ai_foundation.py`, `test_ai_gateway_evidence.py`, `test_ai_gateway_providers.py`, `test_ai_gateway_router.py`, `test_ai_gateway_security.py`, `test_ai_gateway_security_hardening.py`, `test_ai_runtime_truth.py`, `test_sprint5_ai_platform.py`, `test_sprint6_real_ai_reliability.py`, `test_sprint8_4_groq.py`).
- **Live real-LLM evaluation quality (relevance, hallucination rate, latency, JSON adherence):** **`NOT TESTED`** — requires approved API credentials & spend budget (zero paid API calls made).
- **AI safety note:** CodeQL flagged `1` unreachable statement warning in `apps/api/app/ai/gateway/providers/groq_adapter.py:217` (non-blocking).
