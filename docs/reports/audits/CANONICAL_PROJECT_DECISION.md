# CANONICAL_PROJECT_DECISION.md

**Audit:** Canonical Vercel project decision  
**Mode:** READ-ONLY  
**Date/Time (UTC):** 2026-12-25T18:10:25Z  
**Decision status:** Provisional cloud decision; not yet approved for action

## 1. Decision

Canonical production frontend project: **`idea-gpt-web`**

Secondary project: **`ideagpt`**

## 2. Why `idea-gpt-web` is canonical

- The IdeaGPT frontend application lives in `apps/web`.
- `idea-gpt-web` uses `apps/web` as its root directory.
- `idea-gpt-web` is the project associated with the public domain `https://idea-gpt-web.vercel.app/`.
- `idea-gpt-web` Preview environment previously contained the frontend API URL variable.
- `ideagpt` uses the repository root, shows backend-shaped environment variables, and does not match the frontend build layout.

## 3. Why `ideagpt` is secondary

- Same repository connection.
- Different root directory.
- Different environment shape.
- Public `ideagpt.vercel.app` previously returned HTTP 500.
- No frontend `NEXT_PUBLIC_API_URL` previously observed.

This suggests `ideagpt` is a duplicate or misconfigured project rather than the intended production frontend project.

## 4. Risks of incorrect choice

If the wrong project is treated as canonical:
- Production deployments may go to the wrong project.
- Environment variables may be configured in the wrong scope.
- Domain and routing expectations may not match the active deployment.
- Teams may lose track of which project is authoritative.

## 5. Action on the secondary project

This audit does not modify `ideagpt`.

Any cleanup, disconnection, or retirement of `ideagpt` requires separate explicit approval.

## 6. Status

Decision reached from available read-only evidence, but not yet executed.

Outstanding dependencies:
- ID-06: confirm intended Production API endpoint
- ID-07: decide on duplicate project handling
- ID-08: resolve Preview SSO access for validation

## 7. Note

Do not treat this report as a configuration change. It is an evidence-backed decision record only.
