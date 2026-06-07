// Shared domain types for the Bibi Desk terminal.
// These mirror the payloads emitted by the bibi-desk Python engine
// (Kronos signal head, risk manager, and execution layer).

export type Direction = "LONG" | "SHORT";

export interface Signal {
  id: string;
  symbol: string;
  direction: Direction;
  // Expected return over the forecast horizon, as a fraction (0.012 = 1.2%).
  expectedReturn: number;
  // Forecast standard deviation (sigma) of the return, same units as E[r].
  sigma: number;
  // Edge after costs, expressed in units of R (risk).
  edge: number;
  // Model confidence in [0, 1].
  confidence: number;
  // Kronos forecast horizon, e.g. "15m", "1h", "4h".
  horizon: string;
  // Unix epoch milliseconds.
  ts: number;
}

export interface Position {
  id: string;
  symbol: string;
  side: Direction;
  // Position size in units of R (risk), where 1R is the per-trade risk budget.
  sizeR: number;
  entry: number;
  mark: number;
  stop: number;
  // Unrealized PnL in units of R.
  unrealizedR: number;
  openedAt: number;
}

export interface EquityPoint {
  ts: number;
  // Cumulative equity net of fees, indexed to a 100.0 start.
  equity: number;
  // Running peak equity, used to derive drawdown shading.
  peak: number;
}

export interface Kpis {
  hitRate: number;
  sharpe: number;
  profitFactor: number;
  // Expectancy per trade in units of R.
  expectancyR: number;
  // Total open risk currently deployed, in units of R.
  openRiskR: number;
  // Trades counted in the rolling window.
  trades: number;
  windowDays: number;
}

export interface ForecastCandle {
  ts: number;
  open: number;
  high: number;
  low: number;
  close: number;
}

export interface ForecastBandPoint {
  ts: number;
  median: number;
  upper: number;
  lower: number;
}

export interface Forecast {
  symbol: string;
  horizon: string;
  generatedAt: number;
  // Recent realized candles leading into the forecast.
  history: ForecastCandle[];
  // Kronos forecast path with a confidence band.
  path: ForecastBandPoint[];
  expectedReturn: number;
  confidence: number;
}

export interface SignalsResponse {
  signals: Signal[];
  asOf: number;
}

export interface EquityResponse {
  points: EquityPoint[];
  maxDrawdown: number;
}

export interface PositionsResponse {
  positions: Position[];
  asOf: number;
}
