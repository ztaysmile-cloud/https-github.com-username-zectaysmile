# Persistent Approval Gate — setup

## Selected zero-cost-first option

Use Neon Postgres Free with the serverless HTTP driver. Neon currently lists its Free plan at $0/month with no credit card required, subject to usage limits. The app uses the database only from server-side Node.js routes. Never expose DATABASE_URL to browser code.

Free-plan limits can change; check the official plan page before creating a project:
https://neon.com/docs/introduction/plans

## One-time setup

1. Create a Neon account and a Postgres project using the Free plan only. Do not select a paid plan or enable paid add-ons.
2. In the Neon SQL Editor, run the complete file:
   database/migrations/0001_approval_records.sql
3. Copy the pooled connection string from Neon.
4. Add it as the server-side environment variable DATABASE_URL in the hosting provider's environment settings. Do not use a NEXT_PUBLIC_ prefix and do not paste the value into chat or commit it.
5. Keep the deployment on the existing feature branch until CI and a controlled test are complete.

## API

- GET /api/approvals — list the latest 50 approval records for the signed-in Creator.
- POST /api/approvals — create a pending approval request. The payload is hashed and expires after 15 minutes.
- POST /api/approvals/{id}/decision — approve or reject a pending, unexpired request.
- Server-side action handlers must call consumeApprovalForExecution immediately before the actual action. It atomically checks the Creator, capability, action, exact payload hash, status and expiry, then consumes the approval once.

The audit table records request, decision and consumption events. The application exposes no update/delete API for audit events.

## Safety boundary

The repository currently has no actual publishing, paid-provider, wallet-transaction or system-configuration execution routes. The new storage and request/decision APIs are foundations only. Do not connect a live executor until its handler calls consumeApprovalForExecution and tests verify the exact action/payload binding. Existing sensitive execution authorization remains fail-closed.

The app does not automatically verify MFA at each login. AUTH_MFA_POLICY_CONFIRMED remains an operator attestation and must only be true after confirming Google 2-Step Verification is enabled.
