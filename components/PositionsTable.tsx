"use client";

import { useEffect, useState } from "react";
import type { Position, PositionsResponse } from "@/lib/types";
import { ago, price, r, signClass } from "@/lib/format";

// Open positions table. Polls the positions API; sizes and PnL are in R units.
export default function PositionsTable() {
  const [positions, setPositions] = useState<Position[]>([]);

  useEffect(() => {
    let alive = true;
    async function load() {
      try {
        const res = await fetch("/api/positions", { cache: "no-store" });
        if (!res.ok) return;
        const data: PositionsResponse = await res.json();
        if (alive) setPositions(data.positions);
      } catch {
        // ignore, keep last snapshot
      }
    }
    load();
    const t = setInterval(load, 6000);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, []);

  const totalR = positions.reduce((a, p) => a + p.unrealizedR, 0);

  return (
    <section className="panel flex flex-col">
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <span className="panel-title">Open positions</span>
        <span className={`font-mono text-xs tabular ${signClass(totalR)}`}>
          {r(totalR)} unrealized
        </span>
      </div>

      <div className="grid grid-cols-12 gap-2 border-b border-line px-4 py-2 font-mono text-[10px] uppercase tracking-wider text-cream-dim">
        <div className="col-span-3">Symbol</div>
        <div className="col-span-1">Side</div>
        <div className="col-span-1 text-right">Size</div>
        <div className="col-span-2 text-right">Entry</div>
        <div className="col-span-2 text-right">Mark</div>
        <div className="col-span-1 text-right">uR</div>
        <div className="col-span-2 text-right">Stop</div>
      </div>

      {positions.length === 0 ? (
        <div className="px-4 py-10 text-center font-mono text-xs text-cream-dim">
          flat. no open risk.
        </div>
      ) : (
        positions.map((p) => (
          <div
            key={p.id}
            className="grid grid-cols-12 items-center gap-2 border-b border-line/60 px-4 py-2.5 font-mono text-xs tabular hover:bg-panel-2"
          >
            <div className="col-span-3 truncate text-cream">
              {p.symbol}
              <span className="ml-2 text-[10px] text-cream-dim">
                {ago(p.openedAt)}
              </span>
            </div>
            <div className="col-span-1">
              <span
                className={`text-[10px] font-semibold ${
                  p.side === "LONG" ? "text-long" : "text-short"
                }`}
              >
                {p.side === "LONG" ? "L" : "S"}
              </span>
            </div>
            <div className="col-span-1 text-right text-cream">
              {p.sizeR.toFixed(2)}R
            </div>
            <div className="col-span-2 text-right text-cream-dim">
              {price(p.entry)}
            </div>
            <div className="col-span-2 text-right text-cream">
              {price(p.mark)}
            </div>
            <div className={`col-span-1 text-right ${signClass(p.unrealizedR)}`}>
              {p.unrealizedR > 0 ? "+" : ""}
              {p.unrealizedR.toFixed(2)}
            </div>
            <div className="col-span-2 text-right text-short/80">
              {price(p.stop)}
            </div>
          </div>
        ))
      )}
    </section>
  );
}
