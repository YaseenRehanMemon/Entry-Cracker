import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getStreakData, updateDailyGoal } from "@/lib/streaks";

// GET streak data for user
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const streakData = await getStreakData(session.user.id);
    return NextResponse.json(streakData);
  } catch (error) {
    console.error("[GET /api/streaks]", error);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}

// POST update daily goal
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { dailyGoal } = body;

    if (!dailyGoal || typeof dailyGoal !== "number" || dailyGoal < 1 || dailyGoal > 1000) {
      return NextResponse.json(
        { error: "Daily goal must be between 1 and 1000" },
        { status: 400 }
      );
    }

    await updateDailyGoal(session.user.id, dailyGoal);
    const streakData = await getStreakData(session.user.id);

    return NextResponse.json(streakData);
  } catch (error) {
    console.error("[POST /api/streaks]", error);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
