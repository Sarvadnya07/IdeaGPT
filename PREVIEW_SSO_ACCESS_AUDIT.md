# PREVIEW_SSO_ACCESS_AUDIT.md

**Audit:** Vercel Preview SSO access  
**Mode:** READ-ONLY  
**Date/Time (UTC):** 2026-12-25T18:10:25Z

## 1. Observed behavior

Previous unauthenticated requests to the Preview deployment URL returned HTTP 302 redirects to Vercel SSO:
- `vercel.com/sso-api` login flow

This blocked CLI/curl-based inspection of the built Preview application.

## 2. What this audit checked

- Whether the Preview deployment can be inspected without authentication
- Whether SSO appears to apply to browser access
- Whether any authorized authentication path is available from this environment

## 3. Findings

- Preview access is protected by Vercel SSO in the observed behavior.
- Unauthenticated HTTP requests do not reach the deployed application.
- This audit did not disable SSO.
- This audit did not create bypass tokens.
- No authorized Vercel/Clerk browser session is available in this environment.

## 4. Impact

- Built bundle inspection requires an authorized session.
- Authenticated end-to-end validation requires the same.
- Automated CLI-level verification is blocked until authorized access is provided.

## 5. Safe access plan

To validate the Preview build safely:
- Use an authorized browser session with appropriate Vercel/Clerk access.
- Inspect the deployed application and built behavior through that authorized session.
- Do not weaken SSO or change deployment protection for this inspection.

## 6. Required input for validation

- An authorized user session, or
- Explicit approval for authenticated validation using an authorized account

## 7. Limitations

- This report does not grant access.
- It does not change deployment protection.
- It records the current blocker and the safe path forward only.
