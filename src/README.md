# Application source

Zectaysmile AI uses one mobile-first Next.js App Router + TypeScript codebase, delivered as a responsive web application and PWA for iPhone, iPad, Android, and desktop browsers.

## Main areas
- `app/` — routes, layouts, responsive UI, and PWA manifest.
- `auth/` — Creator identity and session helpers.
- `agents/` — planned Core, Research, Data, and Video modules.
- `authorization/` — planned server-side RBAC and policy enforcement.
- `approvals/` — planned per-action Approval Gate.
- `billing/` — planned separation of platform credits and provider costs.
- `audit/` — planned security and action records.
- `integrations/` — authorized external data/provider adapters.
- `shared/` — shared types and utilities.

## Development guardrails
- Keep the UI responsive and touch-friendly; test iPhone/iPad first, then Android and desktop.
- Read-only is the default for data and wallet connections.
- Enforce permissions on the server/API boundary, not only in the UI.
- Every consequential action requires a fresh, explicit Approval Gate.
- Use mocks for local development. Do not invoke paid providers without approval.
- Never commit credentials, API keys, private keys, or seed phrases.

The current source is a foundation only. Planned modules above must not be described as implemented until their code and tests exist.
