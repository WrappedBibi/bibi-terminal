# Bibi Desk · Terminal

A monitoring terminal for **Bibi Desk**, an autonomous crypto trading system
driven by the open-source [Kronos](https://github.com/shiyu-coder/Kronos)
financial forecasting model. This repo is the read-only frontend. It watches the
desk: live Kronos signals, equity net of fees, open positions, and per-symbol
forecasts.

It pairs with the **bibi-desk** Python engine (the part that actually forecasts,
sizes, and executes). This terminal does not place trades. It reads state and
shows it.

> Not financial advice. Mock data ships in this repo so the UI is fully
> browsable without a backend.

## What it shows

- **Top bar** with a live pulse and connection status.
- **Kronos signal feed**: streaming signals (symbol, direction, expected return
  E[r], sigma, edge, confidence, horizon, age). New signals flash in.
- **Equity curve** net of fees, with drawdown shaded beneath the line.
- **Open positions** table: side, size in R, entry, mark, unrealized R, stop.
- **Desk KPIs**: hit rate, Sharpe, profit factor, expectancy R, open risk.
- **Kronos forecast panel**: recent candles plus the model forecast path and a
  1-sigma confidence cone for a selected symbol.

## Stack

- Next.js 14 (App Router) + React 18 + TypeScript 5
- Tailwind CSS for styling
- lightweight-charts for the equity curve
- lucide-react for icons
- JetBrains Mono for all numerics

## Data

In production the terminal subscribes to the bibi-desk engine. Here, four Next
API routes serve realistic mock payloads so nothing external is required:

| Route               | Returns                                            |
| ------------------- | -------------------------------------------------- |
| `/api/signals`      | recent Kronos signal feed (polled, emulates a stream) |
| `/api/equity`       | 90 day equity curve net of fees plus max drawdown  |
| `/api/positions`    | currently open positions, sizes and PnL in R       |
| `/api/forecast`     | per-symbol candles plus forecast path and band     |

To wire a real backend, point these routes (or a thin proxy) at the engine and
keep the response shapes in `lib/types.ts`.

## Develop

```bash
npm install
npm run dev      # http://localhost:3000
```

## Build

```bash
npm run build
npm run start
npm run typecheck
```

## Screenshots

Placeholder. Add `docs/terminal.png` once running locally.

## Layout

```
app/
  layout.tsx          root layout, fonts, metadata
  page.tsx            desk overview, composes the panels
  globals.css         palette, grid background, panel styles
  api/                mock data routes (signals, equity, positions, forecast)
components/
  TopBar.tsx          desk name, live pulse, clock
  KpiRow.tsx          desk KPI strip
  SignalFeed.tsx      live Kronos signal feed
  EquityCurve.tsx     equity curve with drawdown shading
  PositionsTable.tsx  open positions in R units
  ForecastPanel.tsx   per-symbol Kronos forecast cone
  Footer.tsx          links and attribution
lib/
  types.ts            shared domain types
  mock.ts             mock data generators
  format.ts           number, percent, R, and time formatters
```

## Links

- Site: [wrappedbibi.com](https://wrappedbibi.com)
- Engine: github.com/wrappedbibi/bibi-desk
