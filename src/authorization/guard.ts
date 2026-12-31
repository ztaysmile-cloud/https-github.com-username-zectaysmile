import "server-only";
import { getCreatorPrincipal } from "@/auth/session";
import { hasCapability, type Capability, requiresApproval } from "./permissions";

export type AuthorizationResult =
  | { allowed: true; principal: NonNullable<Awaited<ReturnType<typeof getCreatorPrincipal>>>; approvalRequired: boolean }
  | { allowed: false; reason: "unauthenticated" | "forbidden" };

export async function authorizeCapability(capability: Capability): Promise<AuthorizationResult> {
  const principal = await getCreatorPrincipal();
  if (!principal) return { allowed: false, reason: "unauthenticated" };
  if (!hasCapability(principal.role, capability)) return { allowed: false, reason: "forbidden" };
  return { allowed: true, principal, approvalRequired: requiresApproval(capability) };
}
