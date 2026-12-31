# Zectaysmile AI — Creator System Foundation

## Status
Initial architecture scaffold. This repository did not contain an application implementation when inspected. No framework, runtime, database, authentication provider, or deployment target is assumed.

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

## Suggested repository layout (framework-neutral)
```text
src/
  README.md
  agents/
    core/
    research/
    data/
    video/
  auth/
  authorization/
  approvals/
  billing/
  audit/
  integrations/
  shared/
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

## Implementation sequence
1. Confirm application framework and existing source location.
2. Implement authentication and verified creator identity.
3. Implement server-side RBAC and tests.
4. Implement approval records and guarded action execution.
5. Implement provider-cost estimation and separate billing categories.
6. Add the four agent modules behind scoped interfaces.
7. Add audit logging, security tests, and deployment configuration.
8. Review a pull request before merging or deploying.

## Current limitations
This scaffold is documentation only. It does not yet implement authentication, RBAC, wallet connectivity, billing, agent runtime, approval enforcement, or deployment. Those require the actual application stack and integration details.
