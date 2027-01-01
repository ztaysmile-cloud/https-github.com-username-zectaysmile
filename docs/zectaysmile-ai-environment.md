# Zectaysmile AI Environment — Foundation

## Scope
Build a web-first responsive PWA environment for iPhone, iPad, Android and desktop. This branch is the isolated implementation workspace: `feature/creator-system-foundation`.

## Architecture modules
1. AI Core and Agent Orchestration — task routing, lifecycle, bounded execution and failure handling.
2. Shared Knowledge — Notion-backed knowledge with explicit read/write scopes and source provenance.
3. API Gateway — server-side integrations, secret isolation, rate limits, schema validation and allowlists.
4. Web3 Monitor — read-only wallet, chain, NFT and contract observation. No signing or transaction submission.
5. Creative Studio — image/video preparation and previews; publishing remains separately gated.
6. Security and Approval — RBAC, explicit approvals, audit events, revocation and emergency stop.

## Platform services
- Agent Orchestrator
- Shared Memory
- Role-based access control (Owner, Admin, Agent, Viewer)
- Approval Engine
- Monitoring and append-only audit trail
- Cost and quota monitoring

## Non-negotiable safety and cost controls
- Default to read-only and least privilege.
- Require explicit user approval for publishing, paid services, credit use, wallet signing, transactions, permission escalation and destructive changes.
- Never store provider secrets in client code or commit secrets to Git.
- No paid trials, purchases, auto top-ups, production transactions or deployment without separate approval.
- Use mock data and local tests before external integrations.
- Keep Main untouched. Changes must remain on this feature branch until separately reviewed and approved.

## Current implementation status
The Environment page is an architecture overview and preview only. It does not imply that orchestration, Notion sync, API gateway, monitoring or approval enforcement are already operational. Existing Google authentication and creator principal checks remain separate; MFA must be verified by the identity provider/policy, not inferred from a user-facing checkbox.

## Next engineering stages
1. Define typed agent/task/event contracts and state machine.
2. Implement server-side authorization and approval records.
3. Add mock-backed task orchestration and audit logging.
4. Add integration adapters with read-only scopes and secret management.
5. Add unit, integration, accessibility and security tests.
6. Review all diffs and test results before any merge or deployment.
