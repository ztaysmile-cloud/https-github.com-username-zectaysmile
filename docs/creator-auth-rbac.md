# Creator Authentication & RBAC — Security Foundation

## Identity trust boundary

- Google sign-in is authentication only; it does not automatically grant Creator or Owner permissions.
- Owner access is granted only when the signed-in Google OIDC subject exactly matches the server-only `AUTH_OWNER_GOOGLE_SUB`.
- Google must report the email as verified.
- `AUTH_MFA_POLICY_CONFIRMED=true` is an operator attestation that the owner's Google Account 2-Step Verification (or Workspace enforcement) was independently checked. It is not automatic per-login MFA detection.
- `AUTH_CREATOR_ID` must be explicitly configured. The proposed Creator ID is not silently assigned as a default.
- Missing or mismatched configuration fails closed.
- Never accept role, Creator ID, owner subject, approval state, or capabilities from client input.

## Required server-only environment variables

- `AUTH_GOOGLE_ID`
- `AUTH_GOOGLE_SECRET`
- `AUTH_SECRET` — unique random secret, at least 32 characters.
- `AUTH_OWNER_GOOGLE_SUB` — exact Google OIDC subject verified by the owner.
- `AUTH_CREATOR_ID` — Creator ID after owner identity is verified.
- `AUTH_MFA_POLICY_CONFIRMED=true` only after independently checking MFA.

Do not commit values, expose them through `NEXT_PUBLIC_*`, or send secrets in chat.

## Roles and authorization

Roles and capabilities are evaluated on the server. The current foundation grants the Owner principal only after all identity checks pass. Future admin/agent/viewer principals must be loaded from a trusted server-side binding or database, never from client-controlled claims.

## Approval Gate

The following capabilities are sensitive and require a fresh, action-scoped approval:
- Paid external provider execution.
- Public content publishing.
- Wallet transactions.
- Consequential system configuration.

The execution-boundary helper fails closed for these capabilities. It deliberately does not trust a client boolean or caller-supplied token. A durable approval store, authenticated approval endpoint, expiry, one-time consumption, audit log, and action/payload binding are not yet configured. Therefore sensitive execution remains blocked; this commit does not claim a complete operational approval workflow.

Read-only and preview capabilities do not require Approval Gate approval, but still require ordinary authorization.

## MFA limitation

Google OIDC exposes verified-email and stable-subject claims, but does not provide this app a universal proof that every login completed a second-factor challenge. MFA must be enabled and independently checked in Google Account Security or enforced by Workspace policy. The environment flag is an explicit operator attestation, not automatic detection.

## Not yet production-ready

- OAuth client creation, redirect URI verification, and secret configuration.
- Verified owner-subject enrollment and MFA check in the real Google account.
- Persistent identity/role bindings and revocation.
- Durable approval requests, approvals, replay protection, audit persistence, and execution integration.
- End-to-end tests for OAuth callback, sessions, logout, and protected routes.
- Deployment hardening, HTTPS domain configuration, and operational monitoring.
