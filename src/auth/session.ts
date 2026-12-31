import "server-only";
import { auth } from "../../auth";
import type { CreatorPrincipal } from "./types";

/**
 * A Google sign-in is not automatically a Creator/Owner grant.
 * Owner access requires a server-side Google subject binding and an
 * operator-confirmed MFA policy before this function returns a principal.
 */
export async function getCreatorPrincipal(): Promise<CreatorPrincipal | null> {
  const session = await auth();
  const user = session?.user;

  if (!user?.googleSub || user.authProvider !== "google") return null;
  if (process.env.AUTH_MFA_POLICY_CONFIRMED !== "true") return null;

  const ownerGoogleSub = process.env.AUTH_OWNER_GOOGLE_SUB;
  if (!ownerGoogleSub || user.googleSub !== ownerGoogleSub) return null;

  return {
    identity: {
      subject: user.googleSub,
      email: user.email ?? undefined,
      emailVerified: true,
      provider: "google",
    },
    creatorId: process.env.AUTH_CREATOR_ID ?? "ZSAI-000001-01",
    role: "owner",
    creatorBindingVerified: true,
  };
}
