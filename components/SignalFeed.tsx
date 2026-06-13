"use client";

import { useEffect, useRef, useState } from "react";
import type { Signal, SignalsResponse } from "@/lib/types";
import { ago, num, pct, signClass } from "@/lib/format";

const POLL_MS = 4000;

// Live Kronos signal feed. Polls the signals API and prepends genuinely new
// signals, flashing them in. Emulates a streaming subscription.
export default function SignalFeed() {
  const [signals, setSignals] = useState<Signal[]>([]);
  const [tick, setTick] = useState(0);
  const seen = useRef<Set<string>>(new Set());

  useEffect(() => {
    let alive = true;

    async function load() {
      try {
        const res = await fetch("/api/signals", { cache: "no-store" });
        if (!res.ok) return;
        const data: SignalsResponse = await res.json();
        if (!alive) return;
        setSignals((prev) => {
          const fresh = data.signals.filter((s) => !seen.current.has(s.id));
          fresh.forEach((s) => seen.current.add(s.id));
          if (fresh.length === 0) return prev;
          const merged = [...fresh, ...prev].slice(0, 40);
          return merged;
        });
      } catch {
        // Offline mode: keep showing the last feed.
      }
    }

    load();
    const poll = setInterval(load, POLL_MS);
    // Re-render once a second so relative timestamps stay current.
    const clockT = setInterval(() => setTick((t) => t + 1), 1000);
    return () => {
      alive = false;
      clearInterval(poll);
      clearInterval(clockT);
    };
  }, []);

  return (
    <section className="panel flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <span className="panel-title">Kronos signal feed</span>
        <span className="font-mono text-[10px] text-cream-dim">
          {signals.length} buffered
        </span>
      </div>

      <div className="grid grid-cols-12 gap-2 border-b border-line px-4 py-2 font-mono text-[10px] uppercase tracking-wider text-cream-dim">
        <div className="col-span-3">Symbol</div>
        <div className="col-span-2">Side</div>
        <div className="col-span-2 text-right">E[r]</div>
        <div className="col-span-2 text-right">Edge</div>
        <div className="col-span-2 text-right">Conf</div>
        <div className="col-span-1 text-right">Age</div>
      </div>

      <div className="scroll-thin max-h-[420px] flex-1 overflow-y-auto" key={tick === -1 ? 0 : undefined}>
        {signals.length === 0 ? (
          <div className="px-4 py-10 text-center font-mono text-xs text-cream-dim">
            awaiting signals…
          </div>
        ) : (
          signals.map((s, i) => <Row key={s.id} s={s} fresh={i === 0} />)
        )}
      </div>
    </section>
  );
}

function Row({ s, fresh }: { s: Signal; fresh: boolean }) {
  const isLong = s.direction === "LONG";
  return (
    <div
      className={`grid grid-cols-12 items-center gap-2 border-b border-line/60 px-4 py-2 font-mono text-xs tabular hover:bg-panel-2 ${
        fresh ? "animate-flash" : ""
      }`}
    >
      <div className="col-span-3 truncate text-cream">{s.symbol}</div>
      <div className="col-span-2">
        <span
          className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
            isLong ? "bg-long/15 text-long" : "bg-short/15 text-short"
          }`}
        >
          {s.direction}
        </span>
        <span className="ml-1 text-[10px] text-cream-dim">{s.horizon}</span>
      </div>
      <div className={`col-span-2 text-right ${signClass(s.expectedReturn)}`}>
        {pct(s.expectedReturn, 2)}
      </div>
      <div className="col-span-2 text-right text-gold">{num(s.edge, 2)}</div>
      <div className="col-span-2 text-right text-cream">
        {num(s.confidence * 100, 0)}%
      </div>
      <div className="col-span-1 text-right text-cream-dim">{ago(s.ts)}</div>
    </div>
  );
}
