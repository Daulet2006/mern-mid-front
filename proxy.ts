import { NextRequest, NextResponse } from "next/server";

const AUTH_COOKIE_NAME = "pex_token";
const PROTECTED_PREFIXES = ["/dashboard", "/stocks", "/trade", "/profile"];
const AUTH_PAGES = ["/login", "/register"];

const isProtectedPath = (pathname: string): boolean =>
  PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix));

const isAuthPage = (pathname: string): boolean => AUTH_PAGES.includes(pathname);

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const hasSessionCookie = Boolean(req.cookies.get(AUTH_COOKIE_NAME)?.value);

  if (isProtectedPath(pathname) && !hasSessionCookie) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isAuthPage(pathname) && hasSessionCookie) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/stocks/:path*", "/trade/:path*", "/profile/:path*", "/login", "/register"],
};
