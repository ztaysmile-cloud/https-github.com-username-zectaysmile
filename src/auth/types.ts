export type CreatorRole = "owner" | "admin" | "agent" | "viewer";

export interface AuthenticatedIdentity {
  subject: string;
  email?: string;
  emailVerified: boolean;
  provider: string;
}

export interface CreatorPrincipal {
  identity: AuthenticatedIdentity;
  creatorId: string;
  role: CreatorRole;
  creatorBindingVerified: boolean;
}

export interface SessionProvider {
  getPrincipal(): Promise<CreatorPrincipal | null>;
}
