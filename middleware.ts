import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const { pathname } = req.nextUrl;
    const token = req.nextauth.token;

    if (
      (pathname.startsWith("/admin") || pathname.startsWith("/api/admin")) &&
      token?.role !== "ADMIN"
    ) {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
);

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/library/:path*",
    "/books/:path*",
    "/analytics/:path*",
    "/saved/:path*",
    "/mock-tests/:path*",
    "/test/:path*",
    "/admin/:path*",
    "/api/admin/:path*",
    "/api/books/:path*",
    "/api/chapters/:path*",
    "/api/practice/:path*",
    "/api/test/:path*",
  ],
};
