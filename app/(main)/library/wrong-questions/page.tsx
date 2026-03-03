import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import EmptyState from "@/components/ui/EmptyState";
import { AlertCircle } from "lucide-react";
import WrongQuestionsClient from "./WrongQuestionsClient";

export default async function WrongQuestionsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");

  // Get count of wrong questions (not mastered)
  const wrongCount = await prisma.userAttempt.count({
    where: {
      userId: session.user.id,
      isCorrect: false,
      masteredAt: null,
    },
  });

  // Get recent wrong questions for initial display
  const recentWrongAttempts = await prisma.userAttempt.findMany({
    where: {
      userId: session.user.id,
      isCorrect: false,
      masteredAt: null,
    },
    include: {
      question: {
        include: {
          chapter: {
            include: {
              book: {
                include: {
                  subject: { include: { exam: true } },
                },
              },
            },
          },
          options: true,
          tags: { include: { tag: true } },
        },
      },
    },
    orderBy: { createdAt: "asc" },
    take: 50,
  });

  // Get stats
  const totalWrongAttempts = await prisma.userAttempt.count({
    where: {
      userId: session.user.id,
      isCorrect: false,
    },
  });

  const masteredCount = await prisma.userAttempt.count({
    where: {
      userId: session.user.id,
      isCorrect: false,
      masteredAt: { not: null },
    },
  });

  // Get unique wrong questions count
  const wrongQuestionsRaw = await prisma.$queryRaw<
    { questionId: string }[]
  >`
    SELECT DISTINCT "questionId"
    FROM "UserAttempt"
    WHERE "userId" = ${session.user.id}
      AND "isCorrect" = false
      AND "masteredAt" IS NULL
  `;

  const uniqueWrongQuestions = wrongQuestionsRaw.length;

  if (wrongQuestionsRaw.length === 0) {
    return (
      <div>
        <h1 className="text-h1 text-text-primary mb-6">Wrong Questions</h1>
        <EmptyState
          icon={AlertCircle}
          title="No wrong questions"
          description="Great job! You haven't answered any questions incorrectly."
          action={{ label: "Start Practicing", href: "/library" }}
        />
      </div>
    );
  }

  return (
    <WrongQuestionsClient
      initialQuestions={recentWrongAttempts}
      stats={{
        totalWrongAttempts,
        masteredCount,
        uniqueWrongQuestions,
        totalAttempts: totalWrongAttempts + (await prisma.userAttempt.count({ where: { userId: session.user.id, isCorrect: true } })),
      }}
    />
  );
}
