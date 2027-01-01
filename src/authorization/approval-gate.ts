import type { Capability } from "./permissions";

const approvalRequiredCapabilities = new Set<Capability>([
  "provider:paid-execution",
  "content:publish",
  "wallet:transact",
  "system:configure",
]);

export function requiresApproval(capability: Capability): boolean {
  return approvalRequiredCapabilities.has(capability);
}

/**
 * Fail closed until a durable, server-side approval store and one-time
 * execution binding are implemented. A client-provided boolean/token is
 * deliberately not accepted as proof of approval.
 */
export class ApprovalGateUnavailableError extends Error {
  readonly code = "APPROVAL_GATE_NOT_CONFIGURED";

  constructor() {
    super("Sensitive execution is blocked: durable Approval Gate is not configured.");
    this.name = "ApprovalGateUnavailableError";
  }
}

export function assertApprovalGateReady(capability: Capability): void {
  if (requiresApproval(capability)) {
    throw new ApprovalGateUnavailableError();
  }
}
