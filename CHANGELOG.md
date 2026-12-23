# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- GitHub Actions `backend-artifact` job building and publishing immutable `sha-` container images to GHCR on `main`/`master`.
- Nightly and manual Playwright E2E workflow (`.github/workflows/e2e.yml`).
- Deployment `GIT_SHA` and `version` traceability across `/health/live`, `/health/config`, Prometheus `ideagpt_build_info` gauge, and JSON request logs.
- MIT `LICENSE` and lightweight `.github/ISSUE_TEMPLATE/` forms (`bug_report.md`, `feature_request.md`, `config.yml`).
- Complete enterprise-grade documentation ecosystem.
- Turborepo monorepo setup bridging Next.js and FastAPI.
- Core landing page with dynamic, premium animations.
- Initial API routes for `/api/v1/projects/submit`.
- Shared UI, config, and prompt packages.

### Changed

- Hardened CI/CD workflows (`ci.yml`, `codeql.yml`, `dependency-review.yml`) with 40-character SHA action pinning, `.turbo` caching, `flake8`/`mypy` checks, and `continue-on-error` audit reporting.
- Expanded `.github/dependabot.yml` `npm` ecosystem scope to `/` (full monorepo).
- Aligned `infrastructure/docker/Dockerfile.api` with `apps/api/Dockerfile` and synced `api/pyproject.toml` with `apps/api/pyproject.toml`.
- Updated `.github/PULL_REQUEST_TEMPLATE.md` and `CONTRIBUTING.md` with GitHub Flow, atomic commit, and `git revert` recovery guidance.
- Re-architected backend to use highly scalable FastAPI Python implementation.
- Standardized TypeScript configurations across frontend apps and packages.

### Fixed

- Fixed `infrastructure/docker/Dockerfile.web` standalone build by setting `BUILD_STANDALONE=true` and `DOCKER_BUILD=true`.
- Untracked `.freebuff/project-id` from Git index.
- Initial repository configuration alignment for pnpm workspaces.

## [1.0.0] - Planned Initial Release

### Added

- Core IdeaGPT reasoning engine integration.
- Full authentication flow.
- Project visualization and roadmap generation dashboard.
