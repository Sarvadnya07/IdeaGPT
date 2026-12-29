# RENDER_ENVIRONMENT_RELATIONSHIP.md

**Audit:** Render and Vercel environment relationship  
**Mode:** READ-ONLY  
**Date/Time (UTC):** 2026-12-25T18:10:25Z

## 1. Scope

This report records the relationship between the Vercel frontend deployments and the Render backend service, based on previously verified read-only evidence.

## 2. Known Render service

Previously verified Render Preview service:
- Public domain: `https://ideagpt-api-preview.onrender.com`
- Verified health endpoints:
  - `/health/live`
  - `/health/ready`

Previously verified health behavior:
- Health checks returned HTTP 200.
- Database status: connected.
- Database backend: PostgreSQL.
- Redis status: connected.

## 3. Cold-start observation

Previously observed cold-start behavior:
- First `/health` request timed out at about 25 seconds.
- Later requests succeeded quickly.
- This indicates a cold start after idle periods.

## 4. Git SHA observability

Previously observed:
- `/health/live` returned `git_sha: "unknown"`

This means the deployed backend commit was not clearly observable through the health endpoint at the time of previous inspection.

## 5. Production backend status

This audit did not verify a separate Render Production service.

Known status:
- Preview backend: verified
- Production backend: not verified in this audit

## 6. Environment relationship conclusions

- The frontend Preview environment previously pointed at the Render Preview backend.
- The frontend Production environment previously lacked a configured API URL.
- There is no verified Production backend endpoint in this audit.

## 7. Limitations

- No `RENDER_API_KEY` was available.
- Render service config, logs, start command, branch, and environment could not be inspected.
- Database and Redis identity could not be independently verified beyond health-check responses.

Classification used:
- Verified: health responses and preview endpoint
- Not accessible: Render config/metadata
- Not verified: Production backend existence and isolation details

## 8. What this means

- The observed frontend-to-backend relationship is currently Preview-oriented.
- Production backend architecture must be confirmed before configuring Production `NEXT_PUBLIC_API_URL`.
- Cold-start behavior is an operational risk worth tracking.
- Unknown git SHA reduces deployment traceability for the backend.
