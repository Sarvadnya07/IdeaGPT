# PRODUCTION_ENVIRONMENT_AUDIT.md

**Audit:** Vercel Production environment configuration  
**Mode:** READ-ONLY  
**Date/Time (UTC):** 2026-12-25T18:10:25Z  
**Project in scope:** `idea-gpt-web` (canonical frontend project)

## 1. What was inspected

- Vercel Production environment variable metadata for the canonical frontend project
- Scope of `NEXT_PUBLIC_API_URL` across Development, Preview, and Production
- Presence of other environment variables relevant to the frontend

## 2. Scope table

| Project | Development | Preview | Production |
|---------|-------------|---------|------------|
| `idea-gpt-web` | Not confirmed in this audit | Previously `NEXT_PUBLIC_API_URL` present | `NEXT_PUBLIC_API_URL` absent |

Notes:
- Production scope previously contained Clerk-related variables only.
- Preview scope previously contained `NEXT_PUBLIC_API_URL`.
- `NEXT_PUBLIC_API_URL` was not present in Production for `idea-gpt-web`.

## 3. Verified endpoint

Verified Preview API endpoint (from previous verification):
- `https://ideagpt-api-preview.onrender.com/api/v1`

This endpoint was used as a reference point only. It was not assumed to be the Production backend.

## 4. Production API configuration status

- Production `NEXT_PUBLIC_API_URL` is missing.
- Because of that, Production builds may resolve the configured API base URL incorrectly.
- API-backed features depend on this variable.
- The application must not silently fall back to the frontend origin.

## 5. Limitations

- Environment values are not printed here.
- This audit did not add, edit, or delete any Vercel environment variable.
- The intended Production API endpoint remains unverified from this audit alone.

## 6. Conclusion

Production API URL is missing in the canonical production project.

Do not configure a Production value until the intended Production backend is identified and verified.
