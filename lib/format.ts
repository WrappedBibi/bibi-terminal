// Number and percentage formatters used across the terminal.
// Numbers render in a monospace face so columns stay aligned.

export function pct(value: number, digits = 2): string {
  const sign = value > 0 ? "+" : "";
  return `${sign}${(value * 100).toFixed(digits)}%`;
}

export function r(value: number, digits = 2): string {
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(digits)}R`;
}

export function num(value: number, digits = 2): string {
  return value.toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

// Price formatting that adapts decimals to the magnitude of the asset.
export function price(value: number): string {
  if (value >= 1000) return num(value, 1);
  if (value >= 1) return num(value, 2);
  if (value >= 0.01) return num(value, 4);
  return num(value, 6);
}

export function fixed(value: number, digits = 2): string {
  return value.toFixed(digits);
}

export function ratio(value: number, digits = 2): string {
  return value.toFixed(digits);
}

// Short clock time, e.g. "14:32:07".
export function clock(ts: number): string {
  const d = new Date(ts);
  return d.toLocaleTimeString("en-GB", { hour12: false });
}

// Compact relative age, e.g. "3s", "12m", "2h".
export function ago(ts: number, now = Date.now()): string {
  const s = Math.max(0, Math.floor((now - ts) / 1000));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  return `${Math.floor(h / 24)}d`;
}

// Color class for a signed value, gold-neutral at zero.
export function signClass(value: number): string {
  if (value > 0) return "text-long";
  if (value < 0) return "text-short";
  return "text-cream-dim";
}
