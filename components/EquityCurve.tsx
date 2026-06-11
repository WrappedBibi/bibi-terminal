"use client";

import { useEffect, useRef, useState } from "react";
import {
  ColorType,
  createChart,
  LineStyle,
  type IChartApi,
  type UTCTimestamp,
} from "lightweight-charts";
import type { EquityResponse } from "@/lib/types";
import { pct } from "@/lib/format";

// Equity curve net of fees with a drawdown area shaded beneath the line.
// Uses lightweight-charts v4: an area series for equity and a baseline series
// anchored at zero to render drawdown (percent below running peak) as a fill.
export default function EquityCurve() {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const [maxDd, setMaxDd] = useState<number | null>(null);
  const [last, setLast] = useState<number | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const chart = createChart(containerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: "transparent" },
        textColor: "#9A9588",
        fontFamily: "var(--font-mono)",
        fontSize: 11,
        attributionLogo: false,
      },
      grid: {
        vertLines: { color: "rgba(35,38,47,0.4)" },
        horzLines: { color: "rgba(35,38,47,0.4)" },
      },
      rightPriceScale: { borderColor: "#23262F" },
      timeScale: { borderColor: "#23262F", timeVisible: false },
      crosshair: {
        vertLine: {
          color: "#D8A84B",
          width: 1,
          style: LineStyle.Dashed,
          labelBackgroundColor: "#9C7C39",
        },
        horzLine: {
          color: "#D8A84B",
          width: 1,
          style: LineStyle.Dashed,
          labelBackgroundColor: "#9C7C39",
        },
      },
      handleScroll: false,
      handleScale: false,
    });
    chartRef.current = chart;

    // Drawdown band: percent of equity below its running peak, shaded red.
    const ddSeries = chart.addBaselineSeries({
      baseValue: { type: "price", price: 0 },
      topLineColor: "rgba(210,113,94,0.0)",
      topFillColor1: "rgba(210,113,94,0.0)",
      topFillColor2: "rgba(210,113,94,0.0)",
      bottomLineColor: "rgba(210,113,94,0.0)",
      bottomFillColor1: "rgba(210,113,94,0.18)",
      bottomFillColor2: "rgba(210,113,94,0.04)",
      priceScaleId: "dd",
      lastValueVisible: false,
      priceLineVisible: false,
    });
    chart.priceScale("dd").applyOptions({
      scaleMargins: { top: 0.72, bottom: 0 },
      visible: false,
    });

    // Equity line with a faint gold fill.
    const eqSeries = chart.addAreaSeries({
      lineColor: "#D8A84B",
      topColor: "rgba(216,168,75,0.18)",
      bottomColor: "rgba(216,168,75,0.0)",
      lineWidth: 2,
      priceLineVisible: false,
      lastValueVisible: true,
    });

    let disposed = false;

    async function load() {
      let data: EquityResponse;
      try {
        const res = await fetch("/api/equity", { cache: "no-store" });
        data = await res.json();
      } catch {
        return;
      }
      if (disposed) return;

      const eqData = data.points.map((p) => ({
        time: Math.floor(p.ts / 1000) as UTCTimestamp,
        value: p.equity,
      }));
      const ddData = data.points.map((p) => ({
        time: Math.floor(p.ts / 1000) as UTCTimestamp,
        value: (p.equity / p.peak - 1) * 100,
      }));

      eqSeries.setData(eqData);
      ddSeries.setData(ddData);
      chart.timeScale().fitContent();

      setMaxDd(data.maxDrawdown);
      setLast(data.points[data.points.length - 1]?.equity ?? null);
    }

    load();

    const ro = new ResizeObserver((entries) => {
      for (const e of entries) {
        chart.applyOptions({
          width: e.contentRect.width,
          height: e.contentRect.height,
        });
      }
    });
    ro.observe(containerRef.current);

    return () => {
      disposed = true;
      ro.disconnect();
      chart.remove();
      chartRef.current = null;
    };
  }, []);

  const totalReturn = last !== null ? last / 100 - 1 : null;

  return (
    <section className="panel flex flex-col">
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <span className="panel-title">Equity curve · net of fees</span>
        <div className="flex items-center gap-4 font-mono text-xs tabular">
          <span className="text-cream-dim">
            ret{" "}
            <span className="text-long">
              {totalReturn === null ? "n/a" : pct(totalReturn, 1)}
            </span>
          </span>
          <span className="text-cream-dim">
            max dd{" "}
            <span className="text-short">
              {maxDd === null ? "n/a" : pct(maxDd, 1)}
            </span>
          </span>
        </div>
      </div>
      <div ref={containerRef} className="h-[300px] w-full px-1 py-1" />
    </section>
  );
}
