export interface OwnerPolicyInput {
  provider?: string;
  subject?: string;
  emailVerified?: boolean;
  configuredOwnerSubject?: string;
  mfaPolicyConfirmed: boolean;
  creatorId?: string;
}

/**
 * Pure fail-closed policy. MFA confirmation is an operator attestation:
 * Google OIDC does not expose a universal per-login MFA proof to this app.
 */
export function isConfiguredOwner(input: OwnerPolicyInput): boolean {
  return input.provider === "google"
    && typeof input.subject === "string"
    && input.subject.length > 0
    && typeof input.configuredOwnerSubject === "string"
    && input.configuredOwnerSubject.length > 0
    && input.subject === input.configuredOwnerSubject
    && input.emailVerified === true
    && input.mfaPolicyConfirmed
    && typeof input.creatorId === "string"
    && input.creatorId.trim().length > 0;
}
