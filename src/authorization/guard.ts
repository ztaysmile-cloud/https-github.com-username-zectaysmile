import "server-only";
import { getCreatorPrincipal } from "@/auth/session";
import type { Capability } from "./permissions";
import { assertApprovalGateReady, requiresApproval } from "./approval-gate";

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

/**
 * Use this at the execution boundary, not merely when rendering UI.
 * Sensitive actions remain blocked until a durable approval backend exists.
 */
export async function authorizeCapabilityExecution(
  capability: Capability,
): Promise<AuthorizationResult | { allowed: false; reason: "approval_gate_unavailable" }> {
  const authorization = await authorizeCapability(capability);
  if (!authorization.allowed) return authorization;

  try {
    assertApprovalGateReady(capability);
  } catch {
    return { allowed: false, reason: "approval_gate_unavailable" };
  }

  return { ...authorization, approvalRequired: false };
}
