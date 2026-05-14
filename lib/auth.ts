import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "./db";
import { headers } from "next/headers";
import type { AcademicGoal, Role } from "@/types";

export const SESSION_MAX_AGE_SECONDS = 30 * 24 * 60 * 60;
export const SESSION_STALE_MS = SESSION_MAX_AGE_SECONDS * 1000;
export const MAX_ACTIVE_SESSIONS = 3;
const SESSION_REFRESH_MS = 5 * 60 * 1000;

async function getActiveSessionCount(userId: string) {
  const cutoff = new Date(Date.now() - SESSION_STALE_MS);

  await prisma.userSession.deleteMany({
    where: {
      userId,
      lastActiveAt: { lt: cutoff },
    },
  });

  return prisma.userSession.count({
    where: {
      userId,
      lastActiveAt: { gte: cutoff },
    },
  });
}

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Email and password are required");
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
        });

        if (!user || !user.isActive || !user.hashedPassword) {
          throw new Error("Invalid email or password");
        }

        const isValid = await bcrypt.compare(
          credentials.password,
          user.hashedPassword
        );

        if (!isValid) {
          throw new Error("Invalid email or password");
        }

        const siteSettings = await prisma.siteSetting.findMany({
          where: {
            key: {
              in: ["promotion_mode", "all_books_free"],
            },
          },
          select: { key: true, value: true },
        });
        const allBooksFree = siteSettings.some((setting) => setting.key === "all_books_free" && setting.value === "true");

        // Device limit check (skip for admins and free mode)
        if (user.role !== "ADMIN" && !allBooksFree) {
          const activeSessions = await getActiveSessionCount(user.id);

          if (activeSessions >= MAX_ACTIVE_SESSIONS) {
            throw new Error("You are already logged in on three devices. Log out on any to continue.");
          }
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role as Role,
          isActive: user.isActive,
          academicGoals: user.academicGoals as AcademicGoal[],
        };
      },
    }),
  ],
  session: {
    strategy: "jwt",
    maxAge: SESSION_MAX_AGE_SECONDS,
    updateAge: 24 * 60 * 60,
  },
  jwt: {
    maxAge: SESSION_MAX_AGE_SECONDS,
  },
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google") {
        if (!user.email) return false;
        const dbUser = await prisma.user.upsert({
          where: { email: user.email },
          update: {
            name: user.name || "",
            image: user.image,
          },
          create: {
            email: user.email,
            name: user.name || "",
            image: user.image,
            role: "USER",
            isActive: true,
            academicGoals: [],
          },
        });

        if (!dbUser.isActive) {
          return "/login?error=Deactivated";
        }

        const siteSettings = await prisma.siteSetting.findMany({
          where: {
            key: {
              in: ["promotion_mode", "all_books_free"],
            },
          },
          select: { key: true, value: true },
        });
        const allBooksFree = siteSettings.some((setting) => setting.key === "all_books_free" && setting.value === "true");

        // Device limit check for Google sign-in (skip for admins and free mode)
        if (dbUser.role !== "ADMIN" && !allBooksFree) {
          const activeSessions = await getActiveSessionCount(dbUser.id);

          if (activeSessions >= MAX_ACTIVE_SESSIONS) {
            return "/login?error=TooManyDevices";
          }
        }

        user.id = dbUser.id;
        user.role = dbUser.role as Role;
        user.isActive = dbUser.isActive;
        user.academicGoals = dbUser.academicGoals as AcademicGoal[];
      }
      return true;
    },
    async jwt({ token, user, trigger, session }) {
      // Initial sign-in
      if (user) {
        // Create a new session record
        const sessionToken = crypto.randomUUID();
        
        let userAgent = null;
        let ipAddress = null;

        try {
          const h = await headers();
          userAgent = h.get("user-agent");
          ipAddress = h.get("x-forwarded-for")?.split(",")[0] || null;
        } catch {
          // ignore error if headers() is not available in some contexts
        }

        await prisma.userSession.create({
          data: {
            userId: user.id,
            sessionToken,
            userAgent,
            ipAddress,
          },
        });

        token.id = user.id;
        token.role = user.role;
        token.isActive = user.isActive;
        token.academicGoals = user.academicGoals ?? [];
        token.sessionToken = sessionToken;
        token.refreshedAt = Date.now();
        return token;
      }

      if (trigger === "update") {
        if (session?.user?.name) {
          token.name = session.user.name;
        }
        if (session?.academicGoals) {
          token.academicGoals = session.academicGoals as AcademicGoal[];
        }
      }

      // Periodic re-validation (every 5 minutes)
      if (Date.now() - ((token.refreshedAt as number) ?? 0) > SESSION_REFRESH_MS) {
        if (!token.sessionToken) {
          return null as unknown as typeof token;
        }

        const [dbUser, dbSession] = await Promise.all([
          prisma.user.findUnique({
            where: { id: token.id as string },
            select: { role: true, isActive: true, academicGoals: true },
          }),
          prisma.userSession.findUnique({
            where: { sessionToken: token.sessionToken as string },
          }),
        ]);

        if (!dbUser || !dbUser.isActive || !dbSession) {
          return null as unknown as typeof token;
        }

        const staleCutoff = Date.now() - SESSION_STALE_MS;
        const lastActiveAt = dbSession.lastActiveAt.getTime();

        if (lastActiveAt < staleCutoff) {
          await prisma.userSession.delete({
            where: { sessionToken: token.sessionToken as string },
          }).catch(() => {});
          return null as unknown as typeof token;
        }

        if (Date.now() - lastActiveAt > SESSION_REFRESH_MS) {
          await prisma.userSession.update({
            where: { sessionToken: token.sessionToken as string },
            data: { lastActiveAt: new Date() },
          }).catch(() => {});
        }

        token.role = dbUser.role as Role;
        token.isActive = dbUser.isActive;
        token.academicGoals = dbUser.academicGoals as AcademicGoal[];
        token.refreshedAt = Date.now();
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
        session.user.academicGoals = (token.academicGoals as AcademicGoal[]) ?? [];
      }
      return session;
    },
  },
  events: {
    async signOut({ token }) {
      if (token?.sessionToken) {
        await prisma.userSession.delete({
          where: { sessionToken: token.sessionToken as string },
        }).catch(() => {});
      }
    },
  },
  pages: { signIn: "/login" },
  secret: process.env.NEXTAUTH_SECRET,
};

export async function requireAuth() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return { session: null, error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }
  return { session, error: null };
}

export async function requireAdmin() {
  const { session, error } = await requireAuth();
  if (error) return { session: null, error };
  if (session!.user.role !== "ADMIN") {
    return { session: null, error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }
  return { session, error: null };
}
