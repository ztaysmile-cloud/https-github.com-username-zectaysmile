import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    googleEmailVerified?: boolean;
    user: {
      googleSub?: string;
      authProvider?: "google";
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    googleSub?: string;
    authProvider?: "google";
    emailVerified?: boolean;
  }
}
