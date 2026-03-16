import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { z } from "zod";

const reportSchema = z.object({
  chapterId: z.string(),
  issueType: z.string(),
  description: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = reportSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid data" }, { status: 400 });
    }

    const db = prisma as any;
    const modelName = Object.keys(db).find(k => k.toLowerCase() === "chapterreport");
    
    if (!modelName) {
      console.error("[ChapterReport] Model not found in Prisma. Available:", Object.keys(db).filter(k => !k.startsWith("$")));
      return NextResponse.json({ error: "Database model not initialized. Please restart the server." }, { status: 500 });
    }

    const report = await db[modelName].create({
      data: {
        userId: session.user.id,
        chapterId: parsed.data.chapterId,
        issueType: parsed.data.issueType,
        description: parsed.data.description,
      },
    });

    return NextResponse.json({ success: true, id: report.id });
  } catch (error) {
    console.error("[ChapterReport] Error:", error);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
