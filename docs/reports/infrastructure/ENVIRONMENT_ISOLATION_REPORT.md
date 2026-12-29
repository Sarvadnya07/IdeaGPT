# ENVIRONMENT_ISOLATION_REPORT.md

**Audit:** Environment isolation between Preview and Production  
**Mode:** READ-ONLY  
**Date/Time (UTC):** 2026-12-25T18:10:25Z

## 1. Scope

Assess whether Preview and Production use separate resources.

## 2. What could be checked

- Frontend environment variables by scope
- Render Preview backend health and endpoint
- Public domain behavior

## 3. What could not be checked

- Render service-level environment variables
- Database and Redis identity beyond health responses
- Full backend environment separation metadata

## 4. Isolation status

| Resource | Status |
|----------|--------|
| Frontend API URL by scope | Verified different availability by scope |
| Render Preview backend | Verified |
| Render Production backend | Not verified |
| Database identity | Not fully verified |
| Redis identity | Not fully verified |
| Clerk app isolation | Not verified here |
| AI provider config isolation | Not verified here |
| CORS origin lists | Verified for Preview origins only |
| Rate-limit namespaces | Not verified |
| Background task queues | Not verified |

## 5. Risk

- If Preview and Production share backend resources without clear separation, data or config cross-contamination is possible.
- Because Production backend details are unverified, isolation cannot be fully confirmed.

## 6. Conclusion

Environment isolation is partially evidenced for the frontend and Render Preview backend only. Production isolation details are not verified in this audit.
