// Mock data generators for the Bibi Desk terminal.
// In production these payloads come from the bibi-desk Python engine over
// websocket/REST. Here we synthesize realistic shapes so the UI is fully
// browsable without a backend. Generation is deterministic per seed where it
// matters (equity curve) and time-varying where liveness is wanted (signals).

import type {
  Direction,
  EquityPoint,
  Forecast,
  ForecastBandPoint,
  ForecastCandle,
  Kpis,
  Position,
  Signal,
} from "./types";

const SYMBOLS = [
  { sym: "BTCUSDT", px: 64200 },
  { sym: "ETHUSDT", px: 3380 },
  { sym: "SOLUSDT", px: 168 },
  { sym: "BNBUSDT", px: 592 },
  { sym: "AVAXUSDT", px: 27.4 },
  { sym: "LINKUSDT", px: 14.2 },
  { sym: "ARBUSDT", px: 0.84 },
  { sym: "INJUSDT", px: 21.7 },
];

const HORIZONS = ["15m", "1h", "4h"];

// Small seeded PRNG (mulberry32) so the equity curve is stable across reloads.
function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(arr: T[], rnd = Math.random): T {
  return arr[Math.floor(rnd() * arr.length)];
}

function gauss(rnd = Math.random): number {
  // Box-Muller, one sample.
  const u = 1 - rnd();
  const v = rnd();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

let signalSeq = 0;

// One fresh signal, time-stamped now. The model only fires when edge clears
// the cost hurdle, so edge is biased positive but not guaranteed.
export function makeSignal(now = Date.now()): Signal {
  const s = pick(SYMBOLS);
  const direction: Direction = Math.random() > 0.46 ? "LONG" : "SHORT";
  const sigma = 0.006 + Math.random() * 0.02;
  const er = (0.2 + Math.random() * 1.1) * sigma * (Math.random() > 0.2 ? 1 : -0.4);
  const edge = (er / sigma) * (0.7 + Math.random() * 0.5);
  const confidence = Math.min(0.97, 0.5 + Math.abs(edge) * 0.22 + Math.random() * 0.1);
  signalSeq += 1;
  return {
    id: `sig_${now}_${signalSeq}`,
    symbol: s.sym,
    direction,
    expectedReturn: direction === "LONG" ? er : -er,
    sigma,
    edge,
    confidence,
    horizon: pick(HORIZONS),
    ts: now,
  };
}

// A backlog of signals spanning the last few minutes, newest first.
export function makeSignalFeed(count = 14, now = Date.now()): Signal[] {
  const out: Signal[] = [];
  for (let i = 0; i < count; i++) {
    const sig = makeSignal(now - i * (9000 + Math.floor(Math.random() * 14000)));
    out.push(sig);
  }
  return out.sort((a, b) => b.ts - a.ts);
}

export function makePositions(now = Date.now()): Position[] {
  const chosen = [...SYMBOLS].sort(() => Math.random() - 0.5).slice(0, 4);
  return chosen.map((s, i) => {
    const side: Direction = Math.random() > 0.5 ? "LONG" : "SHORT";
    const drift = gauss() * 0.012;
    const entry = s.px;
    const mark = entry * (1 + drift);
    const sizeR = 0.4 + Math.random() * 1.4;
    const dir = side === "LONG" ? 1 : -1;
    const move = (dir * (mark - entry)) / entry;
    // Stop sits at roughly 1R adverse from entry.
    const stopDist = entry * 0.018;
    const stop = side === "LONG" ? entry - stopDist : entry + stopDist;
    const unrealizedR = (move / 0.018) * sizeR;
    return {
      id: `pos_${i}_${s.sym}`,
      symbol: s.sym,
      side,
      sizeR,
      entry,
      mark,
      stop,
      unrealizedR,
      openedAt: now - (1 + Math.floor(Math.random() * 9)) * 3600_000,
    };
  });
}

// Builds a 90 day equity curve net of fees, indexed to 100. Returns points
// plus the running peak so the chart can shade drawdown beneath the curve.
export function makeEquityCurve(days = 90, seed = 7): { points: EquityPoint[]; maxDrawdown: number } {
  const rnd = mulberry32(seed);
  const points: EquityPoint[] = [];
  let equity = 100;
  let peak = 100;
  let maxDd = 0;
  const start = Date.now() - days * 86_400_000;
  for (let d = 0; d <= days; d++) {
    // Positive expectancy with realistic noise, occasional losing clusters.
    const edge = 0.0016;
    const vol = 0.012;
    const shock = gauss(rnd) * vol;
    const ret = edge + shock - (rnd() > 0.93 ? 0.02 : 0);
    equity *= 1 + ret;
    peak = Math.max(peak, equity);
    const dd = equity / peak - 1;
    maxDd = Math.min(maxDd, dd);
    points.push({ ts: start + d * 86_400_000, equity, peak });
  }
  return { points, maxDrawdown: maxDd };
}

export function makeKpis(): Kpis {
  return {
    hitRate: 0.547,
    sharpe: 1.83,
    profitFactor: 1.61,
    expectancyR: 0.18,
    openRiskR: 3.4,
    trades: 412,
    windowDays: 90,
  };
}

// Synthesizes recent candles plus a Kronos forecast path with a widening band.
export function makeForecast(symbol = "BTCUSDT", now = Date.now()): Forecast {
  const base = SYMBOLS.find((s) => s.sym === symbol)?.px ?? 64200;
  const stepMs = 15 * 60_000;
  const histLen = 32;
  const fwdLen = 16;

  const history: ForecastCandle[] = [];
  let px = base * (1 - 0.01);
  for (let i = histLen; i > 0; i--) {
    const ts = now - i * stepMs;
    const open = px;
    const drift = gauss() * 0.0035;
    const close = open * (1 + drift);
    const high = Math.max(open, close) * (1 + Math.random() * 0.002);
    const low = Math.min(open, close) * (1 - Math.random() * 0.002);
    history.push({ ts, open, high, low, close });
    px = close;
  }

  const last = history[history.length - 1].close;
  const er = 0.004 + Math.random() * 0.006;
  const path: ForecastBandPoint[] = [];
  for (let i = 1; i <= fwdLen; i++) {
    const ts = now + i * stepMs;
    const t = i / fwdLen;
    const median = last * (1 + er * t);
    // Band widens with sqrt(time), classic forecast cone.
    const width = last * 0.0045 * Math.sqrt(i);
    path.push({ ts, median, upper: median + width, lower: median - width });
  }

  return {
    symbol,
    horizon: "4h",
    generatedAt: now,
    history,
    path,
    expectedReturn: er,
    confidence: 0.71,
  };
}

export const SUPPORTED_SYMBOLS = SYMBOLS.map((s) => s.sym);
