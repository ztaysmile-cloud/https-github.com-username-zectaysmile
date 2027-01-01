import "server-only";
import { getCreatorPrincipal } from "@/auth/session";
import type { Capability } from "./permissions";
import {
  consumeApprovalForExecution,
  isApprovalSensitiveCapability,
} from "./approval-store";
import { requiresApproval } from "./approval-gate";

export type AuthorizationResult =
  | {
      allowed: true;
      principal: NonNullable<Awaited<ReturnType<typeof getCreatorPrincipal>>>;
      approvalRequired: boolean;
    }
  | { allowed: false; reason: "unauthenticated" | "forbidden" };

export async function authorizeCapability(
  capability: Capability,
): Promise<AuthorizationResult> {
  const principal = await getCreatorPrincipal();
  if (!principal) return { allowed: false, reason: "unauthenticated" };

  const { hasCapability } = await import("./permissions");
  if (!hasCapability(principal.role, capability)) {
    return { allowed: false, reason: "forbidden" };
  }

  return { allowed: true, principal, approvalRequired: requiresApproval(capability) };
}

export type ApprovalExecutionProof = {
  id: string;
  action: string;
  payload: Record<string, unknown>;
};

/**
 * Call immediately before a sensitive server-side action. The approval is
 * atomically consumed and bound to the exact capability, action and payload.
 * Calls without a valid proof fail closed.
 */
export async function authorizeCapabilityExecution(
  capability: Capability,
  approval?: ApprovalExecutionProof,
): Promise<
  | AuthorizationResult
  | { allowed: false; reason: "approval_required" | "approval_gate_unavailable" }
> {
  const authorization = await authorizeCapability(capability);
  if (!authorization.allowed) return authorization;
  if (!requiresApproval(capability)) {
    return { ...authorization, approvalRequired: false };
  }
  if (!approval || !isApprovalSensitiveCapability(capability)) {
    return { allowed: false, reason: "approval_required" };
  }

  try {
    const consumed = await consumeApprovalForExecution({
      id: approval.id,
      creatorId: authorization.principal.creatorId,
      capability,
      action: approval.action,
      payload: approval.payload,
    });
    if (!consumed) return { allowed: false, reason: "approval_required" };
  } catch {
    return { allowed: false, reason: "approval_gate_unavailable" };
  }

  return { ...authorization, approvalRequired: false };
}
