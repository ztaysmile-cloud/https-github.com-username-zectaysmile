import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Google({
      authorization: {
        params: {
          prompt: "select_account",
          scope: "openid email profile",
        },
      },
    }),
  ],
  pages: { signIn: "/login" },
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 8,
  },
  callbacks: {
    async signIn({ account, profile }) {
      if (account?.provider !== "google") return false;
      const googleProfile = profile as
        | { email_verified?: boolean; sub?: string }
        | undefined;
      return Boolean(googleProfile?.sub && googleProfile.email_verified === true);
    },
    async jwt({ token, account, profile }) {
      if (account?.provider === "google" && profile) {
        const googleProfile = profile as {
          sub?: string;
          email_verified?: boolean;
        };
        token.googleSub = googleProfile.sub;
        token.authProvider = "google";
        token.emailVerified = googleProfile.email_verified === true;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.googleSub =
          typeof token.googleSub === "string" ? token.googleSub : undefined;
        session.user.authProvider =
          token.authProvider === "google" ? "google" : undefined;
        session.user.googleEmailVerified = token.emailVerified === true;
      }
      return session;
    },
  },
});
