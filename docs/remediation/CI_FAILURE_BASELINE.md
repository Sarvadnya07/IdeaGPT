# CI Failure Forensic Baseline

**Date:** 2026-12-23
**Failed Run:** [37307830574](https://github.com/Sarvadnya07/IdeaGPT/actions/runs/37307830574) (pushed to `main`)
**Failed Checkout SHA:** `bc98dc12643dc89890d75aa8ff263ba519712905` (`origin/main`)
**Local Branch:** `fix/prod-readiness-hardening`
**Local HEAD SHA:** `ed6a175edc303385835be5269ebc7b9ec3560361` (+ preserved uncommitted work)

## 1. Did Run `37307830574` Test the Same Source?
**NO.** `origin/main` (`bc98dc1`) is behind `fix/prod-readiness-hardening` (`ed6a175`) by 24 changed files (+416/-242 lines) plus our local uncommitted hardening changes.

## 2. Failure Breakdown for Run `37307830574`
| Job | ID | Failed Step | Skipped Steps | Root Cause |
|---|---|---|---|---|
| **Backend Tests & Migration Check** | `113691677871` | `Alembic Migration Drift Check` | `Run Backend Pytest Suite`, `Python Dependency Audit` | `origin/main` contains **two** migrations sharing `revision = 'e3f4a5b6c7d8'`. |
| **Frontend Tests, Typecheck & Build** | `113691677727` | `Install Monorepo Dependencies` | `Frontend Typecheck`, `Vitest`, `Production Monorepo Build`, `JS Audit` | `origin/main` has `ERR_PNPM_OUTDATED_LOCKFILE` (`typescript: ^7.0.2` vs lockfile `^5.9.3`, missing `typescript-eslint`). |
| **Vercel – `ideagpt`** | `dpl_FYbWCHyuKCUM2s8PJjaNyXLnvjgH` | Build (`● Error`, `0ms`) | — | `rootDirectory: null` (repo root) with root `vercel.json` setting `outputDirectory: ".next"` (wrong for monorepo root) and invalid key `commandForIgnoringBuildStep`. |
| **Vercel – `idea-gpt-web`** | `ETtdDwgsntEBaqTMvGMBTwPQKEyQ` | Blocked | — | Project has `"paused": true` in Vercel (`rootDirectory: "apps/web"` config itself is valid). |
| **Git Hygiene (`.freebuff`)** | — | Checkout warning | — | Tracked gitlink (`mode 160000`, `7d6e6d37...`) at `.freebuff/worktrees/ad86a8f9-b97b-4006-adb0-84c21324421e` with no `.gitmodules`. |
