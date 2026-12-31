
import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

const publicRoutes = [
  "/login",
  "/register",
  "/api/auth",
  "/api/auth/profile-status",
  "/api/auth/complete-profile",
  "/favicon.ico",
];

const vendorRoutes = [
  "/create-edit-store",
  "/create-item",
];

function matchesRoute(pathname, routes) {
  return routes.some(
    (route) =>
      pathname === route || pathname.startsWith(`${route}/`)
  );
}

export async function proxy(request) {
  const { pathname, search } = request.nextUrl;

  // Let NextAuth handle its own endpoints.
  if (pathname.startsWith("/api/auth")) {
    return NextResponse.next();
  }

  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  });
  if (
    token &&
    !token.roleSelected && pathname !== "/complete-profile"
  ) {
    return NextResponse.redirect(
      new URL("/complete-profile", request.url)
    );
  }
  const isPublicRoute = matchesRoute(pathname, publicRoutes);
  // if (token && token.roleSelected ) {
  //   return NextResponse.redirect(new URL("/", request.url))
  // }

  // Public pages
  if (isPublicRoute) {
    if (
      token &&
      ["/login", "/register"].includes(pathname)
    ) {

      if (token.role) {
        return NextResponse.redirect(
          new URL(
            token.role === "VENDOR"
              ? "/create-edit-store"
              : "/",
            request.url
          )
        );
      }
    }

    return NextResponse.next();
  }

  // Require authentication for other pages.
  if (!token) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname + search);

    return NextResponse.redirect(loginUrl);
  }

  // Incomplete profile: allow the registration page only.

  // Vendor-only pages
  if (
    matchesRoute(pathname, vendorRoutes) &&
    token.role !== "VENDOR"
  ) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
};
