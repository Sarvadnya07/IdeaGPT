# PRODUCTION_BACKEND_DECISION.md

**Audit:** Production backend decision  
**Mode:** READ-ONLY  
**Date/Time (UTC):** 2026-12-25T18:10:25Z

## 1. Decision category

**C. NO PRODUCTION API FOUND**

## 2. Reasoning

- No Production API endpoint was verified in this audit.
- The Preview API endpoint is known, but it is a Preview backend.
- The canonical production frontend project lacks `NEXT_PUBLIC_API_URL`.
- There is no verified Production backend endpoint to use.

## 3. Restriction

The Preview API must not be assumed to be the Production backend.

## 4. Required next evidence

- A verified Production backend endpoint
- Confirmation that it is the intended Production backend
- Confirmation of HTTPS, path compatibility, and environment separation

## 5. Conclusion

Production backend is not verified. Do not configure Production `NEXT_PUBLIC_API_URL` until verification is complete.
