# Application source

This directory is reserved for the Zectaysmile AI application implementation.

The repository currently has no confirmed application framework or runtime. Do not add framework-specific code until the existing application source and stack are identified. Planned modules are `agents/`, `auth/`, `authorization/`, `approvals/`, `billing/`, `audit/`, `integrations/`, and `shared/` as described in [`docs/creator-system-architecture.md`](../docs/creator-system-architecture.md).

All consequential actions must be guarded by server-side authorization and an explicit Approval Gate. Use mock adapters for local tests; do not invoke paid providers without approval.
