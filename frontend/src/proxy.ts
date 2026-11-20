import { NextResponse, type NextRequest } from "next/server";

const AUTH_PAGES = ["/login", "/signup", "/forgot-password", "/email-verification", "/oauth/callback"];

// Runs before every page request.
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isLoggedIn = request.cookies.has("token");
  const isAuthPage = AUTH_PAGES.includes(pathname);

  if (pathname.startsWith("/shared/")) return NextResponse.next();

  // Logged out + protected page -> login
  if (!isLoggedIn && !isAuthPage) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  // Logged in + login/signup page -> dashboard
  if (isLoggedIn && isAuthPage) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ["/((?!_next|.*\\..*).*)"] };
