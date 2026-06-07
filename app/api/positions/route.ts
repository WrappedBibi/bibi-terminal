import { NextResponse } from "next/server";
import { makePositions } from "@/lib/mock";
import type { PositionsResponse } from "@/lib/types";

// Returns the currently open positions held by the desk.
export const dynamic = "force-dynamic";

export async function GET() {
  const now = Date.now();
  const payload: PositionsResponse = {
    positions: makePositions(now),
    asOf: now,
  };
  return NextResponse.json(payload, {
    headers: { "Cache-Control": "no-store" },
  });
}
