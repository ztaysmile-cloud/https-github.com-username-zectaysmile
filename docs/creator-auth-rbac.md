# Creator Authentication & RBAC — Foundation

## Scope

This increment defines server-side identity contracts and a deny-by-default role/capability policy. It does not authenticate users yet. No identity provider, account, owner subject, database, or secret has been configured.

## Trust boundary

- A Creator ID is a display identifier, not proof of identity.
- A role must come from a trusted server-side account binding, never from client input.
- The identity provider must assert a verified identity.
- The creator binding must be verified server-side before a principal is returned.
- With no configured session provider, requests are unauthenticated and denied.
- Never store passwords, API keys, OAuth client secrets, wallet keys, or seed phrases in source control.

## Roles

- owner: full platform-owner capability set.
- admin: agent and skills administration; no publishing, payment, wallet transaction, or system configuration.
- agent: scoped read and preview operations.
- viewer: read-only dashboard access.

## Approval-sensitive capabilities

These capabilities always require a separate, fresh Approval Gate before execution, even for the owner: paid provider execution, content publishing, wallet transactions, and consequential system configuration.

Authorization only indicates that a principal may request an operation. It is not approval to execute it.

## Not implemented yet

- Identity-provider integration and sign-in UI.
- Persistent, verified binding between provider subject and Creator ID.
- Session storage, rotation, revocation, and CSRF protections.
- Owner enrollment/recovery and multi-factor authentication.
- Approval records and execution enforcement.
- Database-backed role management and audit events.

## Next decision required

Select the sign-in provider and owner account binding method before wiring a real login flow. Do not assign ZSAI-000001-01 to an account until ownership has been verified.
