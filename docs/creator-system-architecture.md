# Zectaysmile AI — Creator System Foundation

## Status
The repository now contains an initial Next.js App Router + TypeScript application shell on `feature/creator-system-foundation`. The selected product architecture is one responsive Progressive Web App (PWA) for iPhone, iPad, Android, and desktop browsers. This is a development foundation, not a deployed or production-ready platform.

## Approved platform standard
- Frontend framework: Next.js App Router with TypeScript.
- Product delivery: responsive web app + PWA, using one shared codebase.
- Primary devices: iPhone and iPad (Safari; Add to Home Screen).
- Also supported: Android (Chrome/PWA installation) and desktop browsers.
- Design baseline: mobile-first, accessible responsive layouts, touch-friendly controls, and progressive enhancement.
- Avoid separate native apps unless a demonstrated platform limitation requires one and the owner approves the additional scope.
- Keep the framework consistent across all modules. A material stack change requires evidence and explicit approval.

## Product principles
- Thai is the primary product and operating language; support English where appropriate.
- Creator Mode is for the verified platform owner to configure and test agents.
- Platform credits are not charged for local authoring or internal mock tests.
- External provider usage (models, video rendering, cloud, APIs) must be costed separately and gated by explicit approval before chargeable execution.
- Read-only is the default for connected data and wallets.
- Every transaction, publication, paid operation, or other consequential action requires an explicit Approval Gate.
- Never store secrets, private keys, seed phrases, or access tokens in source control.

## Initial system boundaries
1. Creator Authentication — authenticate the human operator; do not treat a typed Creator ID as proof of identity.
2. Creator Identity — proposed display identifier: `ZSAI-000001-01`; it is not yet a registered or verified identity.
3. Authorization / RBAC — define owner and agent permissions server-side; deny by default.
4. Agent orchestration — Core, Research, Data, and Video agents with scoped capabilities.
5. Approval Gate — record action, scope, estimated external cost, approver, decision, and execution outcome.
6. Cost separation — distinguish platform credits, provider charges, and free local/mock operations.
7. Audit trail — record security-relevant decisions without exposing credentials or sensitive payloads.

## Agent roles
- Core Agent: orchestration and routing; cannot bypass approval checks.
- Research Agent: research and verification using authorized sources.
- Data Agent: authorized data/API access; read-only by default.
- Video Agent: prepare previews and production assets; no paid rendering or publishing without approval.

## Current repository shape
```text
src/
  app/
    api/auth/[...nextauth]/route.ts
    creator/page.tsx
    login/page.tsx
    layout.tsx
    page.tsx
    manifest.ts
  auth/
    session.ts
    types.ts
  app/globals.css
auth.ts
public/icon.svg
docs/
  creator-system-architecture.md
```

## Security requirements
- Enforce authorization on the server/API boundary, not only in the UI.
- Use least privilege and deny-by-default policies.
- Require fresh, explicit approval for each consequential operation; approval is scoped and non-transferable.
- Never infer approval from prior approvals for a different action.
- Keep provider credentials in managed environment secrets, never committed files.
- Use mock adapters for tests so local development does not incur provider charges.
- Log approval decisions and execution status, while redacting secrets and sensitive wallet material.
- A successful Google sign-in is not an Owner grant. Owner access requires a verified server-side identity binding and a separately confirmed MFA policy.
- Treat `AUTH_MFA_POLICY_CONFIRMED` as an operator attestation only; it does not automatically inspect or prove Google MFA state.

## Implementation sequence
1. Complete and validate the responsive PWA shell and manifest.
2. Verify Creator Authentication configuration and MFA attestation.
3. Implement server-side RBAC and tests.
4. Implement approval records and guarded action execution.
5. Implement provider-cost estimation and separate billing categories.
6. Add the four agent modules behind scoped interfaces.
7. Add audit logging, security tests, and deployment configuration.
8. Review a pull request before merging or deploying.

## Current limitations
The app shell and Google sign-in flow are present in source, but runtime behavior has not been verified in this session. Owner binding depends on deployment environment variables. RBAC policy enforcement, approval records/enforcement, persistent storage, agent runtime, wallet connectivity, billing, automated tests, provider integrations, and deployment are not yet verified as implemented. No production deployment or paid provider action is authorized by this scaffold.
