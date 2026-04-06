import { NextRequest, NextResponse } from "next/server";
import { resolvePromoCampaign } from "@/lib/promo-server";

export async function GET(request: NextRequest) {
  try {
    const code = request.nextUrl.searchParams.get("code");
    const promo = await resolvePromoCampaign(code);

    return NextResponse.json({
      valid: Boolean(promo),
      promo,
    });
  } catch {
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
