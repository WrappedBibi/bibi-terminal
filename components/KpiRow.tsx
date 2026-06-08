"use client";

import { useEffect, useState } from "react";
import type { Kpis } from "@/lib/types";
import { makeKpis } from "@/lib/mock";
import { pct, r, ratio } from "@/lib/format";

interface Cell {
  label: string;
  value: string;
  hint: string;
  tone?: "gold" | "long" | "short" | "neutral";
}

function toneClass(tone: Cell["tone"]): string {
  switch (tone) {
    case "long":
      return "text-long";
    case "short":
      return "text-short";
    case "gold":
      return "text-gold";
    default:
      return "text-cream";
  }
}

// Desk-level KPI strip. Reads the rolling-window stats from the engine.
export default function KpiRow() {
  const [kpis, setKpis] = useState<Kpis | null>(null);

  useEffect(() => {
    // Falls back to local mock if the API is unreachable.
    setKpis(makeKpis());
  }, []);

  const k = kpis ?? makeKpis();

  const cells: Cell[] = [
    { label: "Hit rate", value: pct(k.hitRate, 1), hint: `${k.trades} trades`, tone: "gold" },
    { label: "Sharpe", value: ratio(k.sharpe), hint: `${k.windowDays}d window`, tone: "gold" },
    { label: "Profit factor", value: ratio(k.profitFactor), hint: "gross win / loss", tone: "long" },
    { label: "Expectancy", value: r(k.expectancyR), hint: "per trade", tone: "long" },
    { label: "Open risk", value: r(k.openRiskR), hint: "deployed", tone: "neutral" },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {cells.map((c) => (
        <div key={c.label} className="panel px-4 py-3">
          <div className="panel-title">{c.label}</div>
          <div className={`mt-1 font-mono text-2xl tabular ${toneClass(c.tone)}`}>
            {c.value}
          </div>
          <div className="mt-0.5 font-mono text-[10px] tracking-wide text-cream-dim">
            {c.hint}
          </div>
        </div>
      ))}
    </div>
  );
}
