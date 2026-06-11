"use client";

import { useEffect, useMemo, useState } from "react";
import type { Forecast } from "@/lib/types";
import { SUPPORTED_SYMBOLS } from "@/lib/mock";
import { pct, price } from "@/lib/format";

// Kronos forecast panel. Shows recent candles for the selected symbol plus the
// model forecast path with a widening confidence band, drawn as inline SVG so
// it stays light and matches the desk palette exactly.
export default function ForecastPanel() {
  const [symbol, setSymbol] = useState<string>(SUPPORTED_SYMBOLS[0] ?? "BTCUSDT");
  const [data, setData] = useState<Forecast | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    async function load() {
      try {
        const res = await fetch(`/api/forecast?symbol=${symbol}`, {
          cache: "no-store",
        });
        const json: Forecast = await res.json();
        if (alive) setData(json);
      } catch {
        // ignore
      } finally {
        if (alive) setLoading(false);
      }
    }
    load();
    return () => {
      alive = false;
    };
  }, [symbol]);

  return (
    <section className="panel flex flex-col">
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <span className="panel-title">Kronos forecast</span>
        <div className="flex items-center gap-3">
          {data && (
            <span className="font-mono text-xs tabular text-cream-dim">
              E[r]{" "}
              <span className="text-long">{pct(data.expectedReturn, 2)}</span>
              <span className="mx-2 text-line">|</span>
              conf{" "}
              <span className="text-gold">
                {Math.round(data.confidence * 100)}%
              </span>
            </span>
          )}
          <select
            value={symbol}
            onChange={(e) => setSymbol(e.target.value)}
            className="rounded border border-line bg-panel-2 px-2 py-1 font-mono text-xs text-cream outline-none focus:border-gold/60"
          >
            {SUPPORTED_SYMBOLS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="px-2 py-2">
        {loading || !data ? (
          <div className="flex h-[260px] items-center justify-center font-mono text-xs text-cream-dim">
            loading forecast…
          </div>
        ) : (
          <ForecastChart data={data} />
        )}
      </div>

      {data && (
        <div className="border-t border-line px-4 py-2 font-mono text-[10px] tracking-wide text-cream-dim">
          horizon {data.horizon} · last {price(data.history[data.history.length - 1].close)} · band = 1σ Kronos cone
        </div>
      )}
    </section>
  );
}

const W = 720;
const H = 260;
const PAD = { top: 16, right: 56, bottom: 16, left: 8 };

function ForecastChart({ data }: { data: Forecast }) {
  const geom = useMemo(() => {
    const hist = data.history;
    const path = data.path;

    const lows = [
      ...hist.map((c) => c.low),
      ...path.map((p) => p.lower),
    ];
    const highs = [
      ...hist.map((c) => c.high),
      ...path.map((p) => p.upper),
    ];
    const min = Math.min(...lows);
    const max = Math.max(...highs);
    const range = max - min || 1;

    const totalCols = hist.length + path.length;
    const innerW = W - PAD.left - PAD.right;
    const innerH = H - PAD.top - PAD.bottom;
    const colW = innerW / totalCols;

    const yOf = (v: number) =>
      PAD.top + innerH - ((v - min) / range) * innerH;
    const xOf = (i: number) => PAD.left + i * colW + colW / 2;

    const candles = hist.map((c, i) => ({
      x: xOf(i),
      up: c.close >= c.open,
      openY: yOf(c.open),
      closeY: yOf(c.close),
      highY: yOf(c.high),
      lowY: yOf(c.low),
    }));

    const bandTop = path.map((p, i) => `${xOf(hist.length + i)},${yOf(p.upper)}`);
    const bandBottom = [...path]
      .map((p, i) => `${xOf(hist.length + i)},${yOf(p.lower)}`)
      .reverse();
    const startX = xOf(hist.length - 1);
    const startY = yOf(hist[hist.length - 1].close);
    const bandPoly = [
      `${startX},${startY}`,
      ...bandTop,
      ...bandBottom,
    ].join(" ");

    const medianLine = [
      `${startX},${startY}`,
      ...path.map((p, i) => `${xOf(hist.length + i)},${yOf(p.median)}`),
    ].join(" ");

    const splitX = xOf(hist.length) - colW / 2;
    const lastClose = hist[hist.length - 1].close;

    return {
      candles,
      bandPoly,
      medianLine,
      colW,
      splitX,
      lastY: startY,
      lastClose,
      min,
      max,
      yOf,
    };
  }, [data]);

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full"
      preserveAspectRatio="none"
      role="img"
      aria-label={`Kronos forecast for ${data.symbol}`}
    >
      {/* forecast region divider */}
      <line
        x1={geom.splitX}
        x2={geom.splitX}
        y1={PAD.top}
        y2={H - PAD.bottom}
        stroke="#23262F"
        strokeDasharray="3 3"
      />

      {/* confidence band */}
      <polygon points={geom.bandPoly} fill="rgba(216,168,75,0.10)" stroke="none" />

      {/* history candles */}
      {geom.candles.map((c, i) => {
        const color = c.up ? "#5FB58A" : "#D2715E";
        const bodyTop = Math.min(c.openY, c.closeY);
        const bodyH = Math.max(1.5, Math.abs(c.closeY - c.openY));
        const bw = Math.max(1.5, geom.colW * 0.55);
        return (
          <g key={i}>
            <line
              x1={c.x}
              x2={c.x}
              y1={c.highY}
              y2={c.lowY}
              stroke={color}
              strokeWidth={1}
            />
            <rect
              x={c.x - bw / 2}
              y={bodyTop}
              width={bw}
              height={bodyH}
              fill={color}
              opacity={0.92}
            />
          </g>
        );
      })}

      {/* forecast median path */}
      <polyline
        points={geom.medianLine}
        fill="none"
        stroke="#D8A84B"
        strokeWidth={1.75}
        strokeDasharray="5 3"
      />

      {/* last price marker line */}
      <line
        x1={PAD.left}
        x2={W - PAD.right}
        y1={geom.lastY}
        y2={geom.lastY}
        stroke="#9C7C39"
        strokeWidth={0.75}
        strokeDasharray="2 4"
        opacity={0.5}
      />
      <text
        x={W - PAD.right + 6}
        y={geom.lastY + 3}
        fill="#D8A84B"
        fontSize={10}
        fontFamily="var(--font-mono)"
      >
        {price(geom.lastClose)}
      </text>
    </svg>
  );
}
