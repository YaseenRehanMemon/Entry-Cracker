import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { passwordSchema } from "@/lib/validations";
import bcrypt from "bcryptjs";

// GET /api/settings — load user profile + preferences
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        name: true,
        email: true,
        phone: true,
        academicGoals: true,
        notifyWeekly: true,
        notifyNewBooks: true,
        notifyReminder: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ user });
  } catch {
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}

// PATCH /api/settings — update profile or notifications
export async function PATCH(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { section } = body;

    if (section === "profile") {
      const { name, phone, academicGoals } = body;

      if (!name || typeof name !== "string" || name.trim().length < 2) {
        return NextResponse.json({ error: "Name must be at least 2 characters" }, { status: 400 });
      }

      await prisma.user.update({
        where: { id: session.user.id },
        data: {
          name: name.trim(),
          phone: phone?.trim() || null,
          academicGoals: Array.isArray(academicGoals) ? academicGoals : [],
        },
      });

      return NextResponse.json({ success: true });
    }

    if (section === "notifications") {
      const { notifyWeekly, notifyNewBooks, notifyReminder } = body;

      await prisma.user.update({
        where: { id: session.user.id },
        data: {
          notifyWeekly: Boolean(notifyWeekly),
          notifyNewBooks: Boolean(notifyNewBooks),
          notifyReminder: Boolean(notifyReminder),
        },
      });

      return NextResponse.json({ success: true });
    }

    if (section === "password") {
      const { currentPassword, newPassword } = body;

      if (!currentPassword || !newPassword) {
        return NextResponse.json({ error: "Both passwords are required" }, { status: 400 });
      }

      // Validate new password using shared schema
      const passwordValidation = passwordSchema.safeParse(newPassword);
      if (!passwordValidation.success) {
        return NextResponse.json(
          { error: passwordValidation.error.issues[0].message },
          { status: 400 }
        );
      }

      const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { hashedPassword: true },
      });

      if (!user) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
      }

      if (!user.hashedPassword) {
        return NextResponse.json(
          { error: "Accounts created with Google do not have a password. Please contact support to set one." },
          { status: 400 }
        );
      }

      const valid = await bcrypt.compare(currentPassword, user.hashedPassword);
      if (!valid) {
        return NextResponse.json({ error: "Current password is incorrect" }, { status: 400 });
      }

      const hashed = await bcrypt.hash(newPassword, 10);
      await prisma.user.update({
        where: { id: session.user.id },
        data: { hashedPassword: hashed },
      });

      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Invalid section" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
