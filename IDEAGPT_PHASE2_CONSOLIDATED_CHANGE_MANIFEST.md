# IdeaGPT — Phase 2 Consolidated Change Manifest

**Date:** 2026-12-26  
**Base (`origin/main`):** `c3637e9d5079e33e1358aca1fd1a10761e341b97`  
**Original Repo Branch:** `fix/ghcr-oci-label` (`7c1c18841d064ebac648e035f3a366398f986468`, untouched, `0` staged, `stash@{0}` intact)

---

## Exact 8 Files Included in PR (`fix/phase2-consolidated-defects`)

1. `apps/api/app/evaluation/engine.py` (`+38 / -14`) — `DEF-06`
2. `apps/api/tests/test_domain_aware_evaluation.py` (new) — `DEF-06`
3. `apps/web/app/(dashboard)/projects/[slug]/analysis/page.tsx` (`+33 / -3`) — `DEF-01`, `DEF-05`, `DEF-09`
4. `apps/web/app/(dashboard)/projects/[slug]/history/page.tsx` (`+7 / -1`) — `DEF-08`
5. `apps/web/app/(dashboard)/projects/[slug]/idea/page.tsx` (`+35 / -7`) — `DEF-02`
6. `apps/web/app/(dashboard)/projects/[slug]/page.tsx` (`+64 / -5`) — `DEF-04`
7. `apps/web/hooks/useIdea.ts` (`+13 / -1`) — `DEF-03`
8. `apps/web/tests/phase2-defect-regressions.test.ts` (new) — `DEF-03` (+ `DEF-07`)

**Total tracked diff:** `6 files changed, 189 insertions(+), 30 deletions(-)` + 2 new test files.

**Existing Worktrees Preserved Untouched:**
- `C:\Users\ASUS\ideagpt-release-a` (`3d6e070`)
- `C:\Users\ASUS\ideagpt-release-b` (`206aae1`)
- `C:\Users\ASUS\Desktop\01_STUDY_AND_DEVELOPMENT\STUDY\DEVELOPMENT\PROJECTS\IdeaGPT\.worktrees\prod-recovery` (`d281f67`)
