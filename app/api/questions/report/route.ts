import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { z } from "zod";

const reportSchema = z.object({
  questionId: z.string(),
  issueType: z.string(),
  description: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = reportSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid data" }, { status: 400 });
    }

    const report = await prisma.questionReport.create({
      data: {
        userId: session.user.id,
        questionId: parsed.data.questionId,
        issueType: parsed.data.issueType,
        description: parsed.data.description,
      },
    });

    return NextResponse.json({ success: true, id: report.id });
  } catch (error) {
    console.error("[QuestionReport] Error:", error);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
