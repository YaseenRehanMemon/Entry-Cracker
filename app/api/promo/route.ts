import { NextRequest, NextResponse } from "next/server";
import { getSiteSettings } from "@/lib/settings";
import { resolvePromoCampaign } from "@/lib/promo-server";

export async function GET(request: NextRequest) {
  try {
    const code = request.nextUrl.searchParams.get("code");
    const settings = await getSiteSettings();
    const promo = resolvePromoCampaign(code, settings);

    return NextResponse.json({
      valid: Boolean(promo),
      promo,
    });
  } catch {
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
