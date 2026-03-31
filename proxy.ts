import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

const rateLimitStore = new Map<string, { count: number; resetAt: number }>();
let rateLimitCounter = 0;
const AUTH_RATE_LIMIT = 10;
const REGISTER_RATE_LIMIT = 5;
const RATE_LIMIT_WINDOW_MS = 60_000;

function getRateLimitKey(ip: string, endpoint: string): string {
  return `${ip}:${endpoint}`;
}

function checkRateLimit(ip: string, endpoint: string, limit: number): boolean {
  const now = Date.now();
  const key = getRateLimitKey(ip, endpoint);
  const entry = rateLimitStore.get(key);

  rateLimitCounter++;
  if (rateLimitCounter % 100 === 0) {
    for (const [storedKey, value] of rateLimitStore) {
      if (value.resetAt < now) rateLimitStore.delete(storedKey);
    }
  }

  if (!entry || entry.resetAt < now) {
    rateLimitStore.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }

  if (entry.count >= limit) {
    return false;
  }

  entry.count++;
  return true;
}

export async function proxy(request: NextRequest) {
  const { method, nextUrl } = request;
  const pathname = nextUrl.pathname;
  const isGuestDemoApi = pathname.startsWith("/api/guest-demo/");

  if (pathname === "/api/health" || pathname === "/api/pricing" || pathname === "/api/promo" || isGuestDemoApi) {
    return NextResponse.next();
  }

  if (pathname.startsWith("/api/auth/") && pathname !== "/api/auth/register") {
    if (method === "POST") {
      const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
      if (pathname === "/api/auth/callback/credentials") {
        if (!checkRateLimit(ip, "auth-login", AUTH_RATE_LIMIT)) {
          return NextResponse.json(
            { error: "Too many requests" },
            { status: 429, headers: { "Retry-After": "60" } }
          );
        }
      }
    }
    return NextResponse.next();
  }

  if (pathname === "/api/auth/register" && method === "POST") {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    if (!checkRateLimit(ip, "auth-register", REGISTER_RATE_LIMIT)) {
      return NextResponse.json(
        { error: "Too many requests" },
        { status: 429, headers: { "Retry-After": "60" } }
      );
    }
  }

  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });

  if (token && (pathname === "/login" || pathname === "/register")) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  if (token && token.isActive === false && !pathname.startsWith("/api/auth")) {
    const res = NextResponse.redirect(new URL("/login?error=Deactivated", request.url));
    res.cookies.delete("next-auth.session-token");
    res.cookies.delete("__Secure-next-auth.session-token");
    return res;
  }

  if (pathname.startsWith("/api/") && !pathname.startsWith("/api/auth/") && !isGuestDemoApi) {
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (pathname.startsWith("/api/admin/") && token.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  const isMutation = ["POST", "PUT", "PATCH", "DELETE"].includes(method);
  const needsCsrf = isMutation && (!pathname.startsWith("/api/auth/") || pathname === "/api/auth/register");

  if (needsCsrf) {
    const origin = request.headers.get("origin");
    const referer = request.headers.get("referer");
    const appOrigin = process.env.NEXTAUTH_URL;

    if (!appOrigin) {
      if (process.env.NODE_ENV === "production") {
        console.error("CSRF: NEXTAUTH_URL not set in production - blocking mutation");
        return new NextResponse("Server configuration error", { status: 500 });
      }
      return NextResponse.next();
    }

    const appOriginNormalized = new URL(appOrigin).origin;

    if (origin) {
      if (origin !== appOriginNormalized) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    } else if (referer) {
      if (!referer.startsWith(appOriginNormalized)) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    } else {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/api/:path*", "/login", "/register"],
};
