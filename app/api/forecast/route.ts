import { NextResponse } from "next/server";
import { makeForecast, SUPPORTED_SYMBOLS } from "@/lib/mock";

// Returns a Kronos forecast (history candles plus a forward path with a
// confidence band) for the requested symbol. Defaults to BTCUSDT.
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const requested = searchParams.get("symbol") ?? "BTCUSDT";
  const symbol = SUPPORTED_SYMBOLS.includes(requested) ? requested : "BTCUSDT";
  const payload = makeForecast(symbol);
  return NextResponse.json(payload, {
    headers: { "Cache-Control": "no-store" },
  });
}
