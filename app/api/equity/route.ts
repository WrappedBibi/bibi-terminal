import { NextResponse } from "next/server";
import { makeEquityCurve } from "@/lib/mock";
import type { EquityResponse } from "@/lib/types";

// Returns the 90 day equity curve net of fees plus the max drawdown.
// Seeded so the curve is stable between requests.
export const dynamic = "force-dynamic";

export async function GET() {
  const { points, maxDrawdown } = makeEquityCurve(90, 7);
  const payload: EquityResponse = { points, maxDrawdown };
  return NextResponse.json(payload, {
    headers: { "Cache-Control": "no-store" },
  });
}
