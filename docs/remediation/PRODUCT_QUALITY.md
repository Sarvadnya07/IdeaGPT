# Product Quality (Phase 13)

## 1. Core Workflow Coverage
Core workflow routes exist and are wired to backend endpoints:
`Idea → Evaluation → Architecture → PRD → Roadmap → Persistent Workspace`
- Dashboard: `/dashboard`
- New project: `/projects/new`
- Workspace tabs: `/projects/[slug]/{idea,analysis,processing,history,reports,roadmap,settings}`
- Compare & Reports: `/compare`, `/reports`, `/analytics`
- Labs & Generators: `/ai-analysis`, `/architecture`, `/prd-generator`, `/roadmap`, `/pitch-deck`, `/strategy-lab`, `/tech-stack`, `/github-lab`, `/investor`, `/mentor`, `/recruiter`
- Settings: `/settings` (BYOK credentials)

## 2. Truthfulness Improvements Applied
- Fixed false cold-start provider availability in `apps/api/app/ai/gateway/registry.py` so unconfigured providers are not advertised as available/configured on cold start.
- Preserved honest provenance labels and fallback distinctions verified by `tests/test_ai_runtime_truth.py`.
