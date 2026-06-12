import TopBar from "@/components/TopBar";
import Footer from "@/components/Footer";
import KpiRow from "@/components/KpiRow";
import SignalFeed from "@/components/SignalFeed";
import EquityCurve from "@/components/EquityCurve";
import PositionsTable from "@/components/PositionsTable";
import ForecastPanel from "@/components/ForecastPanel";

// Desk overview. App Router server component composing the live client panels.
export default function Page() {
  return (
    <div className="flex min-h-screen flex-col">
      <TopBar status="online" />

      <main className="mx-auto w-full max-w-[1320px] flex-1 px-5 py-5">
        <div className="mb-5">
          <h1 className="text-lg font-semibold text-cream">Desk overview</h1>
          <p className="font-mono text-xs text-cream-dim">
            Autonomous execution on Kronos forecasts. Risk in R units, equity net
            of fees.
          </p>
        </div>

        <div className="mb-5">
          <KpiRow />
        </div>

        <div className="mb-5 grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <EquityCurve />
          </div>
          <div className="lg:col-span-1">
            <SignalFeed />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <ForecastPanel />
          </div>
          <div className="lg:col-span-1">
            <PositionsTable />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
