# BASELINE PRESERVATION REPORT — IdeaGPT

Date: 2026-12-25
Workspace: `C:\Users\ASUS\Desktop\01_STUDY_AND_DEVELOPMENT\STUDY\DEVELOPMENT\PROJECTS\IdeaGPT`
Mode: read-only forensic audit (no source, config, env, dependency, DB, or cloud changes)

## 1. Git state captured before investigation

| Item | Value |
|---|---|
| Branch | `fix/ghcr-oci-label` |
| HEAD | `0c31f926171126124913701a5692d30afb2136e0` |
| Staged | 0 files (`git diff --cached --stat` empty) |
| Deleted tracked | 0 |
| Merge conflicts | 0 |
| Modified tracked | 74 (`git ls-files --modified`) |
| Untracked (not ignored) | 72 (`git ls-files --others --exclude-standard`) |
| `git status --short --untracked-files=all` lines | 146 (= 74 `M` + 72 `??`) |
| Stash | `stash@{0}: On fix/ghcr-oci-label: Checkpoint C recovery Phase 1 snapshot: preserve working tree before repair` |
| Diff stat | 74 files changed, 4090 insertions(+), 2709 deletions(-) |

All three counts are consistent:

- `git status --short --untracked-files=all` counts modified + untracked + staged/deleted/renamed entries.
- `git ls-files --modified` counts only tracked files that differ from the index (74).
- `git ls-files --others --exclude-standard` counts files that are neither tracked nor ignored (72).
- 74 + 72 = 146. There are no hidden discrepancies.

## 2. Ignored files relevant to the audit

`git check-ignore -v` confirms:

| File | Ignore rule |
|---|---|
| `apps/web/.env.local` | `.gitignore:48:*.env.*` |
| `apps/web/.env` | `.gitignore:47:*.env` |
| `apps/web/.env.production` | `.gitignore:48:*.env.*` |
| `apps/web/.env.development` | `.gitignore:48:*.env.*` |
| `.env` (root) | `.gitignore:47:*.env` |
| `apps/api/.env` | `.gitignore:47:*.env` |

Files present on disk but ignored: `.env`, `.env.local`, `apps/api/.env`, `apps/web/.env.local`.
Tracked templates: `.env.example`, `apps/api/.env.example`, `apps/web/.env.example`.
Ignored files are excluded from the default `git status --short` output. This is not harmless in general; the environment files were inspected separately (see `SECRET_EXPOSURE_ASSESSMENT.md` and `ENVIRONMENT_SEPARATION_AUDIT.md`).

## 3. Untracked inventory shape (72 files, before this report set)

| Group | Count | Notes |
|---|---:|---|
| Root `*.md` reports / checkpoints | 17 | Includes 9 reports from the earlier audit pass: `FULL_PROJECT_FORENSIC_AUDIT.md`, `MASTER_ISSUE_REGISTER.md`, `ROOT_CAUSE_ANALYSIS.md`, `SECURITY_AUDIT_REPORT.md`, `DEPLOYMENT_AND_INFRASTRUCTURE_AUDIT.md`, `ROUTE_BY_ROUTE_AUDIT.md`, `TESTING_AND_QUALITY_REPORT.md`, `REMEDIATION_ROADMAP.md`, `FINAL_PROJECT_HEALTH_SCORECARD.md`; plus 8 checkpoint/phase files |
| `docs/remediation/` reports | 3 | `CLOUD_BACKEND_DEPLOYMENT_REPORT.md`, `IDEAGPT_MASTER_AUDIT_REPORT.md`, `VERCEL_DEPLOYMENT_REPAIR_REPORT.md` |
| `packages/ui/` | 1 | `ContentSection.tsx` |
| Under `apps/web/` | 51 | New pages, components, hooks, tests, styles, config |

Modified tracked files: 73 under `apps/web/`, plus `.vscode/settings.json`.

## 4. Preservation checks after all audit commands

The audit ran only read/test commands. Frontend checks wrote build output to the ignored `.next/` directory. Post-check state:

| Item | After checks |
|---|---|
| `git status --porcelain --untracked-files=all` lines | 146 |
| `git ls-files --modified` | 74 |
| `git ls-files --others --exclude-standard` | 72 |
| Staged | 0 |
| Stash | unchanged (`stash@{0}` present) |
| Diff stat | unchanged: 74 files, +4090 / -2709 |

`git diff --check` reports one pre-existing trailing-whitespace line inside a user-modified tracked file:
`apps/web/app/(dashboard)/reports/page.tsx:122`. It was not introduced by this audit.

## 5. Files added by this audit (expected new untracked outputs)

This pass writes 9 new report files at the repository root (listed in the delivery message). They were not present at baseline capture. After writing them, the expected untracked count is 81 (72 + 9) and the expected status line count is 155 (74 + 81). No tracked file is changed.

## 6. Constraints observed

- No checkout, restore, reset, clean, stash, stage, commit, or branch operation was run.
- No source, config, `.env`, dependency, migration, database, or cloud setting was changed.
- No secret value was printed; only variable names, file paths, and presence/absence were checked.
