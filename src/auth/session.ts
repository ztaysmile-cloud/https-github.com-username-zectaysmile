import "server-only";
import type { CreatorPrincipal, SessionProvider } from "./types";

/** The future identity integration must supply this trusted server-side adapter. */
let sessionProvider: SessionProvider | undefined;

export function configureSessionProvider(provider: SessionProvider): void {
  if (process.env.NODE_ENV === "production" && sessionProvider) {
    throw new Error("Session provider is already configured.");
  }
  sessionProvider = provider;
}

export async function getCreatorPrincipal(): Promise<CreatorPrincipal | null> {
  if (!sessionProvider) return null;
  const principal = await sessionProvider.getPrincipal();
  if (!principal) return null;
  if (!principal.identity.subject || !principal.identity.provider) return null;
  if (!principal.identity.emailVerified || !principal.creatorBindingVerified) return null;
  return principal;
}
