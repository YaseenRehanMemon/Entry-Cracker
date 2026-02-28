import { NextRequest, NextResponse } from "next/server";

// --- Rate limiting store (in-memory, per-worker) ---
const rateLimitStore = new Map<string, { count: number; resetAt: number }>();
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

  // Prune expired entries periodically (every 100th call)
  if (Math.random() < 0.01) {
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

export function middleware(request: NextRequest) {
  const { method, nextUrl } = request;
  const pathname = nextUrl.pathname;

  // --- Rate limiting on auth endpoints (POST only) ---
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

    if (pathname === "/api/auth/register") {
      if (!checkRateLimit(ip, "auth-register", REGISTER_RATE_LIMIT)) {
        return NextResponse.json(
          { error: "Too many requests" },
          { status: 429, headers: { "Retry-After": "60" } }
        );
      }
    }
  }

  // --- CSRF protection for mutation requests ---
  const isMutation = ["POST", "PUT", "PATCH", "DELETE"].includes(method);

  if (isMutation && !pathname.startsWith("/api/auth/")) {
    const origin = request.headers.get("origin");
    const referer = request.headers.get("referer");
    const appOrigin = process.env.NEXTAUTH_URL;

    if (!appOrigin) {
      // If NEXTAUTH_URL is not set, skip CSRF check (dev environment)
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
      // No Origin or Referer header — reject
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: "/api/:path*",
};
