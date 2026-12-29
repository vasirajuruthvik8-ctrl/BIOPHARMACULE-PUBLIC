import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/lib/auth.config";

const { auth } = NextAuth(authConfig);

const PUBLIC_ADMIN_PATHS = ["/admin/login", "/admin/forgot-password", "/admin/reset-password"];
const CANONICAL_HOST = "biopharmacule.com";

export default auth((req) => {
  const { pathname, search } = req.nextUrl;

  // req.nextUrl.hostname/.origin are unreliable here: Vercel's edge rewrites
  // them to the project's internal default alias regardless of which public
  // hostname the request actually came in on. The raw Host header is the
  // one that matches the browser's address bar.
  const host = req.headers.get("host") ?? CANONICAL_HOST;
  const realOrigin = `https://${host}`;

  // The project is reachable on several Vercel-generated aliases (this
  // project's default alias, per-deployment hash URLs, etc). Auth cookies
  // are locked to the exact hostname that set them, so bouncing between
  // aliases silently drops the session -- funnel everything in production
  // to one canonical host so that never happens. Preview deployments are
  // left alone so they still work standalone.
  if (process.env.VERCEL_ENV === "production" && host !== CANONICAL_HOST) {
    return NextResponse.redirect(new URL(`${pathname}${search}`, `https://${CANONICAL_HOST}`));
  }

  const isLoggedIn = !!req.auth;
  const isPublicAdminPath = PUBLIC_ADMIN_PATHS.some((path) => pathname.startsWith(path));

  if (pathname.startsWith("/admin") && !isPublicAdminPath && !isLoggedIn) {
    return NextResponse.redirect(new URL("/admin/login", realOrigin));
  }

  if (pathname === "/admin/login" && isLoggedIn) {
    return NextResponse.redirect(new URL("/admin", realOrigin));
  }
});

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.png|robots.txt|sitemap.xml).*)"],
};
