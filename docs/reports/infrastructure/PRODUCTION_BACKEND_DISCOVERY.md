# PRODUCTION_BACKEND_DISCOVERY.md

**Audit:** Production backend discovery  
**Mode:** READ-ONLY  
**Date/Time (UTC):** 2026-12-25T18:10:25Z

## 1. Goal

Identify the actual Production backend architecture for IdeaGPT without changing any configuration.

## 2. What is known

- Canonical frontend project: `idea-gpt-web`
- Production `NEXT_PUBLIC_API_URL`: missing
- Preview API endpoint previously verified: `https://ideagpt-api-preview.onrender.com/api/v1`
- Render Preview backend previously verified healthy

## 3. What was not verified

- A separate Render Production service
- A dedicated Production API endpoint
- Production database or Redis identity
- Production backend commit SHA visibility

## 4. Finding

The Production backend endpoint is not verified in this audit.

The Preview API endpoint cannot be assumed to be the Production backend.

## 5. Required evidence

To confirm a Production backend, the following is needed:
- A verified Production Render service or equivalent production API endpoint
- HTTPS availability
- Confirmation that the endpoint is the intended Production backend
- Confirmation that it ends with `/api/v1` and is compatible with the frontend

## 6. Conclusion

Production API: **not verified**

Do not configure `NEXT_PUBLIC_API_URL` until the Production backend is confirmed.
