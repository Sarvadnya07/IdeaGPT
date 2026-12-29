# FINAL REGRESSION REPORT — IdeaGPT (post-ID-01)

Date: 2026-12-25
Status: SUPERSEDED by `PHASE_0_SYSTEM_BASELINE.md` for the current branch snapshot.

This document still contains historical local check results, but the current Git state,
frontend tests, and backend tests on `fix/ghcr-oci-label` have moved since it was written.

Current authoritative baseline: `PHASE_0_SYSTEM_BASELINE.md`.

## 1. Current Git state (as originally written)

| Item | Value |
|---|---|
| Branch | `fix/ghcr-oci-label` |
| HEAD | `0c31f926171126124913701a5692d30afb2136e0` |
| Modified tracked | 75 (`apps/web/lib/api/base-url.ts` + 74 pre-existing) |
| Untracked | 82 before this report set (81 previous + `apps/web/tests/api-base-url.test.ts`) |
| Staged | 0 |
| Deleted tracked | 0 |
| Status lines | 157 |
| Diff stat | 75 files changed, 4143 insertions(+), 2711 deletions(-) |
| Stash | `stash@{0}: ... Checkpoint C recovery Phase 1 snapshot ...` (intact) |

The 74 pre-existing modified files were not changed by this pass. After adding the new report files, the untracked count increases by the number of new report files; no tracked file changes.

## 2. Frontend checks (as originally written)

| Command | Exit | Result |
|---|---:|---|
| `pnpm --filter web exec vitest run tests/api-base-url.test.ts` | 0 | 1 file, 12 tests passed |
| `pnpm --filter web run typecheck` | 0 | pass |
| `pnpm --filter web run lint` | 0 | pass |
| `pnpm --filter web run test` | 0 | 25 files, 201 tests passed |
| `pnpm --filter web run build` | 0 | Next.js 16.5.3 (Turbopack), build success, 30 routes, loaded `Environments: .env.local` |

Historical comparison: previous pass had 201 tests passed and the same 5 gates. No change in totals. Build still prints warning from Vite config loader (non-failing). Test stderr includes expected error-path logs from tests (`queue unavailable`, `Create failed`, jsdom navigation notices); no test failed.

Local production build notes:
- Because `.env.local` contains `http://localhost:8000/api/v1`, Next.js inlined the literal into the client chunk. The runtime guard from ID-01 is present in the bundle and rejects loopback at runtime; earlier check found the guard message string in the built chunk.
- 30 routes in local build vs 21 static pages in deployed Preview build: explained by uncommitted working-tree pages (e.g. `/about`, `/pricing`, `/faq`, `/changelog`, `/api-docs` are untracked).

## 3. Backend checks (as originally written)

Commands run from `apps/api`:

| Command | Exit | Result |
|---|---:|---|
| `node run-python.js -m mypy app` | 0 | Success: no issues in 158 source files |
| `node run-python.js -m flake8 app tests --count --select=E9,F63,F7,F82 --show-source --statistics` | 0 | 0 findings (CI gate) |
| `node run-python.js -m alembic heads` | 0 | `e3f4a5b6c7d8 (head)` |
| `node run-python.js -m pytest tests -q` | 0 | 322 passed, 4 skipped |

Historical comparison: previous pass had 322 passed, 4 skipped; same result now. Full-style flake8 was previously 961 findings with exit 1; not rerun this pass (CI-scoped gate passes).

## 4. Dependency audits (as originally written)

| Command | Result |
|---|---|
| `pnpm audit --audit-level=high` | 9 vulnerabilities: 2 low, 7 moderate; exit 0 (no high/critical) |
| `node run-python.js -m pip_audit --version` | `No module named pip_audit`; audit NOT run (tool not installed) |

No dependency was installed or changed.

## 5. Live health checks (read-only, Preview backend)

Base `https://ideagpt-api-preview.onrender.com`:

| Endpoint | Result |
|---|---|
| `GET /health` (first) | timed out after 25s (cold start) |
| `GET /health` (retry) | 200 healthy, 0.66s |
| `GET /health/live` | 200, `git_sha: "unknown"`, 4.25s |
| `GET /health/ready` | 200, DB PostgreSQL connected, Redis connected, 1.63s |

This is a live Preview API check. It does not verify the Preview frontend or authenticated flows.

## 6. Preview frontend deployment check

- `idea-gpt-web` project, branch `fix/ghcr-oci-label`, HEAD `0c31f92` has a Ready Preview deployment (`idea-gpt-g7xfik2og-sarvadnya07s-projects.vercel.app`); build logs show successful compile and 21/21 static pages.
- Preview `NEXT_PUBLIC_API_URL` verified as `https://ideagpt-api-preview.onrender.com/api/v1` (redacted parse; no credentials).
- Built Preview app could not be fetched: Vercel SSO protection returns 302 to login. Runtime bundle verification is blocked.
- Preview deployment does NOT include the uncommitted ID-01 change.

## 7. Regressions

- No test or build regression from the ID-01 change was found.
- Known behavior change from ID-01 remains: production loopback/malformed URLs now return `""` and show the configuration error instead of attempting the bad URL.
- Newly found defect ID-01B is an incompleteness in the ID-01 guard (`[::ffff:127.0.0.2]` etc.), not a regression of prior behavior.
- No source file was modified during this verification pass.

## 8. Summary

Local quality gates pass (frontend 201 tests, backend 322 passed / 4 skipped, typecheck, mypy, lint, build). Preview API health is reachable with DB/Redis connected, with a cold-start timeout on the first request. Preview frontend bundle and live authenticated flows remain unverified. Production `idea-gpt-web` is missing `NEXT_PUBLIC_API_URL` in its Production scope.
