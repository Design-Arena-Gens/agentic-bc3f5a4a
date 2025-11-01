import { NextRequest, NextResponse } from "next/server";
import { runDailyPipeline } from "@/lib/pipeline";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300; // allow up to 5 minutes

export async function GET() {
  try {
    const result = await runDailyPipeline();
    return NextResponse.json({ ok: true, result });
  } catch (error: any) {
    return NextResponse.json({ ok: false, error: error?.message || "unknown" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  return GET();
}
