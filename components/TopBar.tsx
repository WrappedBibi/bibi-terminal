"use client";

import { useEffect, useState } from "react";
import { Activity } from "lucide-react";
import { clock } from "@/lib/format";

type Status = "online" | "degraded" | "offline";

// Top bar with the desk name, a live pulse, connection status, and a clock.
export default function TopBar({ status = "online" }: { status?: Status }) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const dot =
    status === "online"
      ? "bg-long"
      : status === "degraded"
        ? "bg-gold"
        : "bg-short";

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-ink/80 backdrop-blur">
      <div className="mx-auto flex max-w-[1320px] items-center justify-between px-5 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-7 w-7 items-center justify-center rounded-md border border-gold/40 bg-panel">
            <span className="font-mono text-sm font-bold text-gold">B</span>
          </div>
          <div className="leading-tight">
            <div className="text-sm font-semibold tracking-wide text-cream">
              Bibi Desk <span className="text-cream-dim">·</span>{" "}
              <span className="text-gold">Terminal</span>
            </div>
            <div className="font-mono text-[10px] tracking-widest text-cream-dim">
              KRONOS SIGNAL ENGINE
            </div>
          </div>
        </div>

        <div className="flex items-center gap-5">
          <div className="hidden items-center gap-2 sm:flex">
            <span className="relative flex h-2.5 w-2.5">
              <span
                className={`absolute inline-flex h-full w-full rounded-full ${dot} animate-pulse-ring`}
              />
              <span
                className={`relative inline-flex h-2.5 w-2.5 rounded-full ${dot}`}
              />
            </span>
            <span className="font-mono text-xs uppercase tracking-wider text-cream-dim">
              {status}
            </span>
          </div>

          <div className="hidden items-center gap-1.5 text-cream-dim sm:flex">
            <Activity size={14} className="text-gold" />
            <span className="font-mono text-xs tabular">live feed</span>
          </div>

          <div className="font-mono text-xs tabular text-cream">
            {now === null ? "--:--:--" : clock(now)}{" "}
            <span className="text-cream-dim">UTC+0</span>
          </div>
        </div>
      </div>
    </header>
  );
}
