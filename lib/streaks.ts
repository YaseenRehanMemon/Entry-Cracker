import { prisma } from "@/lib/db";
import { startOfDay, endOfDay, differenceInDays } from "date-fns";

export interface StreakData {
  currentStreak: number;
  longestStreak: number;
  todayCount: number;
  dailyGoal: number;
  goalReached: boolean;
  lastActiveDate: string | null;
}

/**
 * Calculate user's streak data
 */
export async function getStreakData(userId: string): Promise<StreakData> {
  const today = startOfDay(new Date());

  // Get user's daily goal
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { dailyGoal: true },
  });

  const dailyGoal = user?.dailyGoal ?? 20;

  // Count questions attempted today
  const todayCount = await prisma.userAttempt.count({
    where: {
      userId,
      createdAt: {
        gte: today,
      },
    },
  });

  // Get all distinct dates when user attempted questions
  const attemptDates = await prisma.$queryRaw<
    { date: Date }[]
  >`
    SELECT DISTINCT DATE("createdAt") as date
    FROM "UserAttempt"
    WHERE "userId" = ${userId}
    ORDER BY date DESC
  `;

  // Calculate current streak (consecutive days including today)
  let currentStreak = 0;
  let longestStreak = 0;
  let lastActiveDate: string | null = null;

  if (attemptDates.length > 0) {
    lastActiveDate = attemptDates[0].date.toISOString();

    // Calculate current streak
    let expectedDate = today;
    for (const row of attemptDates) {
      const attemptDate = startOfDay(row.date);
      const diff = differenceInDays(expectedDate, attemptDate);

      if (diff === 0 || diff === 1) {
        currentStreak++;
        expectedDate = attemptDate;
      } else {
        break;
      }
    }

    // Calculate longest streak
    let tempStreak = 1;
    longestStreak = 1;

    for (let i = 1; i < attemptDates.length; i++) {
      const currentDate = startOfDay(attemptDates[i].date);
      const prevDate = startOfDay(attemptDates[i - 1].date);
      const diff = differenceInDays(prevDate, currentDate);

      if (diff === 1) {
        tempStreak++;
        longestStreak = Math.max(longestStreak, tempStreak);
      } else {
        tempStreak = 1;
      }
    }
  }

  return {
    currentStreak,
    longestStreak,
    todayCount,
    dailyGoal,
    goalReached: todayCount >= dailyGoal,
    lastActiveDate,
  };
}

/**
 * Check if user has practiced today
 */
export async function hasPracticedToday(userId: string): Promise<boolean> {
  const today = startOfDay(new Date());

  const attempt = await prisma.userAttempt.findFirst({
    where: {
      userId,
      createdAt: {
        gte: today,
      },
    },
  });

  return !!attempt;
}

/**
 * Update user's daily goal
 */
export async function updateDailyGoal(
  userId: string,
  goal: number
): Promise<void> {
  await prisma.user.update({
    where: { id: userId },
    data: { dailyGoal: goal },
  });
}
