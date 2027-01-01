import "server-only";
import { auth } from "../../auth";
import { isConfiguredOwner } from "./owner-policy";
import type { CreatorPrincipal } from "./types";

/**
 * A successful Google login is not an Owner grant.
 * Owner access requires an exact server-side Google subject binding,
 * verified email, an operator-confirmed MFA policy, and a configured Creator ID.
 */
export async function getCreatorPrincipal(): Promise<CreatorPrincipal | null> {
  const session = await auth();
  const user = session?.user;

  if (!isConfiguredOwner({
    provider: user?.authProvider,
    subject: user?.googleSub,
    emailVerified: session?.googleEmailVerified,
    configuredOwnerSubject: process.env.AUTH_OWNER_GOOGLE_SUB,
    mfaPolicyConfirmed: process.env.AUTH_MFA_POLICY_CONFIRMED === "true",
    creatorId: process.env.AUTH_CREATOR_ID,
  })) {
    return null;
  }

  return {
    identity: {
      subject: user!.googleSub!,
      email: user!.email ?? undefined,
      emailVerified: true,
      provider: "google",
    },
    creatorId: process.env.AUTH_CREATOR_ID!,
    role: "owner",
    creatorBindingVerified: true,
  };
}
