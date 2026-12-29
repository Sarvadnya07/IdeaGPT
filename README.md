<div align="center">
  <div style="display: flex; justify-content: center; align-items: center; gap: 12px; margin-bottom: 16px;">
    <div style="background: #101012; border: 1px solid #00C29A; border-radius: 12px; width: 48px; height: 48px; display: flex; justify-content: center; align-items: center;">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#00C29A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>
    </div>
    <h1 style="margin: 0; font-size: 2.5rem; font-weight: 800; letter-spacing: -0.04em;">IdeaGPT</h1>
  </div>

  <p><strong>AI-Powered Product Validation &amp; Technical Planning Workspace</strong></p>
  <p>Turn raw startup concepts into evidence-tagged evaluations, side-by-side comparisons, architecture blueprints, PRDs, pitch decks, and phased roadmaps inside isolated project workspaces.</p>

  <p>
    <a href="https://idea-gpt-web.vercel.app">Live App</a> ·
    <a href="https://idea-gpt-web.vercel.app/docs">Docs</a> ·
    <a href="https://idea-gpt-web.vercel.app/api-docs">API Docs</a> ·
    <a href="https://idea-gpt-web.vercel.app/changelog">Changelog</a> ·
    <a href="https://github.com/Sarvadnya07/IdeaGPT/issues">Issues</a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/Python-3.12-3776AB?style=flat-square&logo=python&logoColor=white" alt="Python 3.12" />
    <img src="https://img.shields.io/badge/FastAPI-0.141-009688?style=flat-square&logo=fastapi&logoColor=white" alt="FastAPI" />
    <img src="https://img.shields.io/badge/Next.js-16.5-000000?style=flat-square&logo=next.js&logoColor=white" alt="Next.js 16" />
    <img src="https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/PostgreSQL-15+-336791?style=flat-square&logo=postgresql&logoColor=white" alt="PostgreSQL" />
    <img src="https://img.shields.io/badge/License-MIT-FBBF24?style=flat-square" alt="MIT License" />
  </p>
</div>

---

## Overview

**IdeaGPT** consolidates early-stage product validation and technical planning into one tenant-isolated workspace for **startup founders**, **product managers**, **engineers**, **indie hackers**, and **innovation teams**.

Instead of scattering research across notes, spreadsheets, and ad-hoc chat prompts, each project keeps ideas, evaluations, comparisons, roadmaps, architecture diagrams, and exportable reports together with explicit source tagging.

### Evidence Taxonomy

Grounded research and evaluation claims are labeled to separate sourced data from model assumptions:

| Tag | Meaning |
| :--- | :--- |
| **`FACT`** | Verified or externally grounded claim |
| **`ESTIMATE`** | Calculated or projected figure |
| **`INFERENCE`** | Model-derived conclusion |
| **`RECOMMENDATION`** | Suggested next action or decision step |

> **Verification notice:** AI-generated outputs are decision-support materials, not legal, financial, or engineering guarantees. Independently verify market sizing, regulatory claims, and technical choices before committing capital or shipping to production.

---

## Features

### Core Workspace
- **Project Workspaces:** Paginated, searchable, pinnable, and archivable workspaces isolated per authenticated user.
- **Idea Definition & Autosave:** Structured problem/solution/market/execution form with debounced persistence and hydration protection.
- **Automated Idea Evaluation:** Deterministic multi-dimensional scoring, strengths/weaknesses, and async task polling.
- **Side-by-Side Comparison:** Matrix benchmarking for **2–5 ideas** with rankings, score deltas, and dimensional breakdowns.
- **Reports & Exports:** Formatted preview, clipboard copy, and **Markdown (`.md`)** / **JSON (`.json`)** exports.

### Planning & Technical Tools
- **Roadmaps:** Milestone timelines, objectives, and task status tracking backed by PostgreSQL.
- **Tech Stack Architect:** 5-layer stack recommendations across Frontend, Backend, Database, AI, and DevOps.
- **Blueprint Studio:** System topologies, Mermaid diagrams, API registries, and data models.
- **PRD & Pitch Deck Generators:** Structured requirement documents and 10-slide outlines with export support.

### Simulations, Strategy & Operations
- **Strategy Lab:** Assumption priority tables, scenario simulation, trade-off matrices, and decision gates.
- **Investor Analysis:** Valuation framing, unit economics, moat assessment, and red-flag checks.
- **AI Mentor:** Structured interview and critique workflows.
- **Recruiter Sim:** Hiring blueprints, role specs, and interview scorecards.
- **GitHub Lab:** Repository scaffolding blueprints, directory layout, CI/CD, and Dockerfile generation.
- **Platform Ops (`/analytics`):** Evaluation score distributions, dimensional averages, and provider telemetry.

### AI Routing & BYOK
- **Provider-Agnostic Orchestrator:** Supports **Groq**, **OpenAI**, **Google Gemini**, and **Ollama**, plus **Tavily** for web-grounded research.
- **Encrypted BYOK Vault (`/settings`):** Store personal API keys encrypted server-side at rest with connectivity testing and masked key hints.

### Public Pages
- `/` (Landing), `/about`, `/pricing` *(configuration-only; online billing is not yet enabled)*, `/faq`, `/changelog`, `/docs`, `/api-docs`, `/security`, `/privacy`, `/terms`.

---

## Screenshots & Demo

| Landing Hero | Capabilities & Workflow |
| :---: | :---: |
| <img src="./docs/direction-a-acceptance/screenshots/1440x900-section-hero.png" alt="IdeaGPT Landing Hero" width="100%" /> | <img src="./docs/direction-a-acceptance/screenshots/1440x900-section-capabilities.png" alt="IdeaGPT Capabilities" width="100%" /> |

| Product Showcase | Mobile Responsive View |
| :---: | :---: |
| <img src="./docs/direction-a-acceptance/screenshots/1440x900-section-showcase.png" alt="IdeaGPT Product Showcase" width="100%" /> | <img src="./docs/direction-a-acceptance/screenshots/390x844-section-hero.png" alt="IdeaGPT Mobile Hero" width="45%" /> |

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js 16.5 (App Router, Turbopack), React 19, TypeScript 5.9, Tailwind CSS v4, Radix UI, Framer Motion, TanStack React Query v5, Zustand, Sonner, Lucide Icons, Mermaid |
| **Backend** | FastAPI 0.141, Python 3.12, SQLAlchemy 2.1 (`asyncpg` / `aiosqlite`), Alembic, Pydantic v2, `slowapi`, `structlog`, `cryptography`, `PyJWT` |
| **Data & Auth** | PostgreSQL 15+, Redis, Clerk (RS256 JWKS) |
| **Testing & Tooling** | Turborepo, pnpm 12.23, Vitest, Testing Library, Playwright, ESLint, Prettier, Husky |

---

## Quick Start

### Prerequisites
- **Node.js** `>=22.13.0`
- **pnpm** `12.23.0` (`corepack enable`)
- **Python** `3.12` (`>=3.12,<3.13`)
- **Docker & Docker Compose** *(optional, for local PostgreSQL 15+ and Redis)*

### Setup & Run

```bash
# 1. Clone the repository
git clone https://github.com/Sarvadnya07/IdeaGPT.git
cd IdeaGPT

# 2. Install workspace dependencies and bootstrap .env / Python venv
pnpm install
pnpm setup

# 3. (Optional) Start local PostgreSQL & Redis and run migrations
pnpm db:up
pnpm db:migrate

# 4. Start Next.js (web) and FastAPI (api) concurrently
pnpm dev
```

- **Web UI:** [http://localhost:3000](http://localhost:3000)
- **FastAPI Server:** [http://localhost:8000](http://localhost:8000)
- **OpenAPI / Swagger UI:** [http://localhost:8000/docs](http://localhost:8000/docs)

Run a single app if needed: `pnpm --filter web dev` or `pnpm --filter api dev`.

---

## Developer Commands

| Command | Action |
| :--- | :--- |
| `pnpm setup` | Bootstrap virtualenv, dependencies, and local `.env` files |
| `pnpm dev` | Start full-stack dev servers via Turborepo |
| `pnpm build` | Build workspace packages and Next.js production app |
| `pnpm test` | Run unified unit test suite (Vitest + Pytest) |
| `pnpm test:integration` | Run PostgreSQL integration tests |
| `pnpm test:e2e` | Run Playwright end-to-end tests |
| `pnpm typecheck` | Run TypeScript (`tsc --noEmit`) and backend static checks |
| `pnpm lint` | Run ESLint and Python linting |
| `pnpm format` | Format repository files with Prettier |
| `pnpm verify:env` | Verify local toolchain, venv, and env configuration |
| `pnpm db:up` / `pnpm db:down` | Start or stop local Docker PostgreSQL & Redis services |
| `pnpm db:migrate` | Apply Alembic database migrations |
| `pnpm clean` / `pnpm clean:deep` | Remove build artifacts and test caches |

---

## Configuration

Copy `.env.example` into the app-specific files below (never commit real secrets):

**Frontend (`apps/web/.env.local`)**
```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
```

**Backend (`apps/api/.env`)**
```env
APP_ENV=development
DATABASE_URL=postgresql+asyncpg://ideagpt:password@localhost:5432/ideagpt
REDIS_URL=redis://localhost:6379/0
CORS_ORIGINS=http://localhost:3000
CLERK_SECRET_KEY=sk_test_...
CLERK_JWT_ISSUER=
GROQ_API_KEY=gsk_...
OPENAI_API_KEY=
GEMINI_API_KEY=
TAVILY_API_KEY=
ENABLE_OLLAMA=false
OLLAMA_URL=http://localhost:11434
```

See [`.env.example`](./.env.example) for the complete list including rate-limit variables.

---

## Folder Structure

```text
IdeaGPT/
├── apps/
│   ├── api/                    # FastAPI backend (Python 3.12, SQLAlchemy, Alembic)
│   │   ├── alembic/            # Database migrations
│   │   ├── app/                # Routes, services, AI gateway, schemas, models
│   │   └── pyproject.toml      # Backend dependencies & metadata
│   └── web/                    # Next.js 16 App Router frontend (TypeScript)
│       ├── app/                # Public routes, auth routes, dashboard & project routes
│       ├── components/         # Layout, landing, shared, UI, and domain components
│       ├── hooks/              # React Query & feature hooks
│       ├── lib/                # API client, pricing config, utilities
│       ├── styles/             # Design system docs & token definitions
│       ├── tests/              # Vitest unit & component tests
│       └── e2e/                # Playwright end-to-end tests
├── packages/
│   ├── typescript-config/      # Shared TypeScript configs (@ideagpt/typescript-config)
│   └── ui/                     # Shared UI primitives (@ideagpt/ui)
├── docs/                       # Guides, ADRs, architecture, security, UI system docs
├── infrastructure/             # Dockerfiles and deployment configs
├── scripts/                    # Setup, clean, env check, integration test scripts
├── docker-compose.yml          # Local PostgreSQL & Redis stack
├── turbo.json                  # Turborepo task pipeline
└── pnpm-workspace.yaml         # pnpm monorepo workspace config
```

---

## Documentation

| Guide | Path |
| :--- | :--- |
| Setup Guide | [docs/SETUP.md](./docs/SETUP.md) |
| Architecture | [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) |
| API Reference | [docs/API.md](./docs/API.md) |
| Deployment | [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md) |
| Security | [docs/SECURITY.md](./docs/SECURITY.md) |
| Testing | [docs/TESTING.md](./docs/TESTING.md) |
| Design System | [docs/ui-system/](./docs/ui-system/) |
| ADRs | [docs/ADR/](./docs/ADR/) |
| Changelog | [CHANGELOG.md](./CHANGELOG.md) |
| Historical Reports | [docs/reports/INDEX.md](./docs/reports/INDEX.md) |
| Future Scope | [FUTURE_SCOPE.md](./FUTURE_SCOPE.md) |

---

## Security & Scope

- **Authentication:** Managed via Clerk using RS256 JWKS JWT verification; raw passwords are never stored locally.
- **Tenant Isolation:** Authenticated API routes scope queries by verified user identity.
- **BYOK Protection:** Personal API keys are encrypted server-side at rest and masked in the UI.
- **Abuse & Header Hardening:** `slowapi` rate limiting on FastAPI inference routes; CSP, HSTS, `X-Frame-Options: DENY`, and `nosniff` headers in Next.js.
- **Scope Disclosure:** IdeaGPT is an actively developed engineering platform and does **not** claim SOC 2, ISO 27001, HIPAA, or PCI-DSS certification. Do not submit regulated personal health data, payment card numbers, or classified trade secrets into AI prompts.

For vulnerability reporting, see [SECURITY.md](./SECURITY.md).

---

## Contributing

1. Fork the repository and create a feature branch (`git checkout -b feat/your-change`).
2. Keep changes focused and run `pnpm typecheck`, `pnpm lint`, `pnpm test`, and `pnpm build` before opening a PR.
3. Open a pull request describing what changed and how it was verified.

See [CONTRIBUTING.md](./CONTRIBUTING.md) for repository workflow conventions.

---

## License

Distributed under the MIT License. See [LICENSE](./LICENSE) for details.
