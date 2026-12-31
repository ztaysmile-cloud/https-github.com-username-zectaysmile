import type { CreatorRole } from "@/auth/types";

export type Capability =
  | "creator:read" | "creator:manage" | "agents:read" | "agents:manage"
  | "skills:manage" | "data:read" | "video:preview"
  | "provider:paid-execution" | "content:publish" | "wallet:transact"
  | "system:configure";

const roleCapabilities: Record<CreatorRole, readonly Capability[]> = {
  owner: ["creator:read", "creator:manage", "agents:read", "agents:manage", "skills:manage", "data:read", "video:preview", "provider:paid-execution", "content:publish", "wallet:transact", "system:configure"],
  admin: ["creator:read", "agents:read", "agents:manage", "skills:manage", "data:read", "video:preview"],
  agent: ["agents:read", "data:read", "video:preview"],
  viewer: ["creator:read", "agents:read"],
};

export function hasCapability(role: CreatorRole, capability: Capability): boolean {
  return roleCapabilities[role]?.includes(capability) ?? false;
}

export function requiresApproval(capability: Capability): boolean {
  return capability === "provider:paid-execution"
    || capability === "content:publish"
    || capability === "wallet:transact"
    || capability === "system:configure";
}
