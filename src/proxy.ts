import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/constants";

/** Quick cookie check before a page loads; AdminOnly verifies the token with the backend. */
export function proxy(request: NextRequest) {
  const signedIn = request.cookies.has(SESSION_COOKIE);
  const onLogin = request.nextUrl.pathname === "/login";

  if (!signedIn && !onLogin)
    return NextResponse.redirect(new URL("/login", request.url));
  if (signedIn && onLogin)
    return NextResponse.redirect(new URL("/dashboard", request.url));
  return NextResponse.next();
}

// Login plus every admin page; add new admin routes here.
export const config = {
  matcher: [
    "/login",
    "/dashboard/:path*",
    "/devices/:path*",
    "/readings/:path*",
    "/alerts/:path*",
    "/maintenance/:path*",
    "/rates/:path*",
    "/audit-logs/:path*",
  ],
};
