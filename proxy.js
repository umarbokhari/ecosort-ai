import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/session";

/**
 * Next.js 16 Proxy (formerly middleware.js)
 * Runs before protected pages render:
 * - Redirects unauthenticated visitors from protected routes to /login
 * - Redirects already-logged-in users from /login or /register to /dashboard
 */
const PROTECTED_PREFIXES = ["/dashboard", "/scan", "/scans", "/history", "/settings"];
const AUTH_PAGES = ["/login", "/register"];

export async function proxy(request) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = await verifySessionToken(token);

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
  const isAuthPage = AUTH_PAGES.includes(pathname);

  if (isProtected && !session) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isAuthPage && session) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/scan/:path*",
    "/scans/:path*",
    "/history/:path*",
    "/settings/:path*",
    "/login",
    "/register",
  ],
};
