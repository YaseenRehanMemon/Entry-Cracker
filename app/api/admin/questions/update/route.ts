import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { z } from "zod";

const updateSchema = z.object({
  questionId: z.string(),
  questionText: z.string(),
  explanation1: z.string().nullable().optional(),
  explanation2: z.string().nullable().optional(),
  options: z.array(z.object({
    id: z.string().optional(), // Optional - we match by key
    key: z.string(), // A, B, C, D
    text: z.string(),
    isCorrect: z.boolean(),
  })),
  reportId: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = updateSchema.safeParse(body);

    if (!parsed.success) {
      console.error("[QuestionUpdate] Validation error:", parsed.error.issues);
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const { questionId, options, reportId, ...qData } = parsed.data;

    // Transaction to update question and options
    await prisma.$transaction(async (tx) => {
      // 1. Update Question metadata
      await tx.question.update({
        where: { id: questionId },
        data: qData,
      });

      // 2. Get existing options for this question
      const existingOptions = await tx.option.findMany({
        where: { questionId },
      });

      // 3. Update options by key (A, B, C, D) instead of ID
      for (const opt of options) {
        const existingOpt = existingOptions.find(o => o.key === opt.key);
        if (existingOpt) {
          await tx.option.update({
            where: { id: existingOpt.id },
            data: {
              text: opt.text,
              isCorrect: opt.isCorrect,
            },
          });
        }
      }

      // 4. If a report ID was provided, mark it as resolved
      if (reportId) {
        const dbTx = tx as any;
        await (dbTx.questionReport || dbTx.QuestionReport).update({
          where: { id: reportId },
          data: { status: "RESOLVED" },
        });
      }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[QuestionUpdate] Error:", error);
    return NextResponse.json({ error: "Failed to update question" }, { status: 500 });
  }
}
