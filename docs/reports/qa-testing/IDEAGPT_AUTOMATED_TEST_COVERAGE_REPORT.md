# IdeaGPT — Automated Test Coverage Report

**Date:** 2026-12-26

| Layer | Suite | Executed | Passed | Failed | Skipped | Status |
|---|---|---:|---:|---:|---:|---|
| Backend Unit + Integration | `pytest` (`41` files) | `361` | `357` | `0` | `4` | `VERIFIED` (`98.9%` pass incl. skips; `100%` of executed passing) |
| Frontend Unit + Component | `vitest` (`25` files) | `209` | `209` | `0` | `0` | `VERIFIED` (`100%`) |
| Backend Static Typing | `mypy app` (`158` files) | `158` | `158` | `0` | `0` | `VERIFIED` |
| Backend Lint | `flake8` critical | All | All | `0` | `0` | `VERIFIED` |
| Frontend Typecheck + Lint | `tsc --noEmit` + `eslint .` | All | All | `0` | `0` | `VERIFIED` |
| Frontend Prod Build | `next build` | `30` static pages | `30` | `0` | `0` | `VERIFIED` |
| E2E (Preview & Prod) | Browser CRUD + DB isolation | Core journey | All | `0` | `0` | `VERIFIED` |
| Cross-Browser / Axe / Load | Playwright / axe / k6 | `0` | `0` | `0` | — | `NOT TESTED` |
