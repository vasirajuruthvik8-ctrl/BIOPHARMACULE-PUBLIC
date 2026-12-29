import type { NextAuthConfig } from "next-auth";

/**
 * Edge-safe auth config — no providers that touch Prisma/bcrypt here.
 * Used directly by middleware.ts (Edge Runtime). The full config in auth.ts
 * extends this with the Credentials provider, and is only ever imported by
 * the API route handler and Server Components/Actions (Node.js runtime).
 */
export const authConfig: NextAuthConfig = {
  pages: {
    signIn: "/admin/login",
  },
  providers: [],
  callbacks: {
    async jwt({ token, user }) {
      if (user) token.id = user.id;
      return token;
    },
    async session({ session, token }) {
      if (session.user) session.user.id = token.id as string;
      return session;
    },
  },
};
