import { NextResponse } from "next/server";
import { makeSignalFeed } from "@/lib/mock";
import type { SignalsResponse } from "@/lib/types";

// Returns the recent Kronos signal feed. The client polls this on an interval
// to emulate a live stream. In the real desk this is a websocket subscription.
export const dynamic = "force-dynamic";

export async function GET() {
  const now = Date.now();
  const payload: SignalsResponse = {
    signals: makeSignalFeed(16, now),
    asOf: now,
  };
  return NextResponse.json(payload, {
    headers: { "Cache-Control": "no-store" },
  });
}
