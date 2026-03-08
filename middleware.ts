import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

// --- Rate limiting store (in-memory, per-worker) ---
const rateLimitStore = new Map<string, { count: number; resetAt: number }>();
let rateLimitCounter = 0;
const AUTH_RATE_LIMIT = 10; // max requests per window
const REGISTER_RATE_LIMIT = 5;
const RATE_LIMIT_WINDOW_MS = 60_000; // 1 minute

function getRateLimitKey(ip: string, endpoint: string): string {
  return `${ip}:${endpoint}`;
}

function checkRateLimit(ip: string, endpoint: string, limit: number): boolean {
  const now = Date.now();
  const key = getRateLimitKey(ip, endpoint);
  const entry = rateLimitStore.get(key);

  // Prune expired entries deterministically every 100 calls
  rateLimitCounter++;
  if (rateLimitCounter % 100 === 0) {
    for (const [k, v] of rateLimitStore) {
      if (v.resetAt < now) rateLimitStore.delete(k);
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

/*
 * Route protection truth table:
 * ┌──────────────────────────────────┬───────────┬─────┬──────┐
 * │ Route                            │ RateLimit │ JWT │ CSRF │
 * ├──────────────────────────────────┼───────────┼─────┼──────┤
 * │ /api/health                      │     -     │  -  │  -   │
 * │ /api/auth/* (NextAuth-managed)   │  login ✓  │  -  │  -   │
 * │ /api/auth/register (custom)      │     ✓     │  -  │  ✓   │
 * │ /api/admin/*                     │     -     │ ✓+A │  ✓   │
 * │ /api/* (all other)               │     -     │  ✓  │  ✓   │
 * └──────────────────────────────────┴───────────┴─────┴──────┘
 *  ✓+A = JWT required + ADMIN role check
 */
export async function middleware(request: NextRequest) {
  const { method, nextUrl } = request;
  const pathname = nextUrl.pathname;

  // --- Skip NextAuth-managed auth routes and public endpoints ---
  if (pathname === "/api/health" || pathname === "/api/pricing") {
    return NextResponse.next();
  }

  if (pathname.startsWith("/api/auth/") && pathname !== "/api/auth/register") {
    // Rate limiting on login (POST only)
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

  // Rate limit /api/auth/register separately (still subject to CSRF below)
  if (pathname === "/api/auth/register" && method === "POST") {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    if (!checkRateLimit(ip, "auth-register", REGISTER_RATE_LIMIT)) {
      return NextResponse.json(
        { error: "Too many requests" },
        { status: 429, headers: { "Retry-After": "60" } }
      );
    }
  }

  // --- JWT authentication for API routes (skip auth routes) ---
  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });

  // Redirect authenticated users away from auth pages
  if (token && (pathname === "/login" || pathname === "/register")) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // Redirect deactivated users to login
  if (token && token.isActive === false && !pathname.startsWith("/api/auth")) {
    const res = NextResponse.redirect(new URL("/login?error=Deactivated", request.url));
    // Clear the session cookie (optional but recommended)
    res.cookies.delete("next-auth.session-token");
    res.cookies.delete("__Secure-next-auth.session-token");
    return res;
  }

  if (pathname.startsWith("/api/") && !pathname.startsWith("/api/auth/")) {
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (pathname.startsWith("/api/admin/")) {
      if (token.role !== "ADMIN") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    }
  }

  // --- CSRF protection for mutation requests ---
  const isMutation = ["POST", "PUT", "PATCH", "DELETE"].includes(method);

  const needsCsrf = isMutation && (!pathname.startsWith("/api/auth/") || pathname === "/api/auth/register");

  if (needsCsrf) {
    const origin = request.headers.get("origin");
    const referer = request.headers.get("referer");
    const appOrigin = process.env.NEXTAUTH_URL;

    if (!appOrigin) {
      if (process.env.NODE_ENV === "production") {
        console.error("CSRF: NEXTAUTH_URL not set in production — blocking mutation");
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
