import Link from "next/link";
import { getDb, mapPropertyRow } from "@/lib/db";
import { ASSET_CLASS_META, formatInrCompact } from "@/lib/format";
import { ASSET_CLASSES } from "@/lib/types";
import { RoiSimulator } from "@/components/RoiSimulator";
import { SmartBudgetPlanner } from "@/components/SmartBudgetPlanner";
import { EmiBankComparison } from "@/components/EmiBankComparison";

export const dynamic = "force-dynamic";

export default function RoiLabPage() {
  const db = getDb();
  const properties = db.prepare("SELECT * FROM properties").all().map(mapPropertyRow);

  const benchmarks = ASSET_CLASSES.map((cls) => {
    const items = properties.filter((p) => p.assetClass === cls);
    const avgIrr =
      items.length > 0
        ? (items.reduce((s, p) => s + p.targetIrr, 0) / items.length).toFixed(1)
        : "0";
    const avgYield =
      items.length > 0
        ? (items.reduce((s, p) => s + p.rentalYieldPct, 0) / items.length).toFixed(1)
        : "0";
    const avgApp =
      items.length > 0
        ? (items.reduce((s, p) => s + p.appreciationPct, 0) / items.length).toFixed(1)
        : "0";
    const minTicket =
      items.length > 0 ? Math.min(...items.map((p) => p.minInvestmentInr)) : 0;
    return { cls, count: items.length, avgIrr, avgYield, avgApp, minTicket };
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <span className="text-xs font-semibold uppercase tracking-widest text-amber-300">
          Valera Quantitative Desk
        </span>
        <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
          Real Estate ROI &amp; Wealth Compounding Lab
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Model rental cashflow vs capital appreciation across Residential, Plots,
          Agriculture Land, Commercial, and Warehouse portfolios.
        </p>
      </div>

      <div className="mb-8">
        <SmartBudgetPlanner properties={properties} />
      </div>

      <RoiSimulator allowRateEditing />

      <div className="mt-8">
        <EmiBankComparison />
      </div>

      {/* Live Asset Class Yield Comparison Matrix */}
      <div className="mt-10 overflow-hidden rounded-2xl border border-white/10 bg-[#0D1714]">
        <div className="border-b border-white/10 px-6 py-4">
          <h2 className="text-lg font-bold text-white">
            Asset Class Yield &amp; Appreciation Benchmark
          </h2>
          <p className="text-xs text-zinc-400">
            Live averages computed from active Valera inventory
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/10 bg-[#070D0B] text-xs uppercase text-zinc-400">
              <tr>
                <th className="px-6 py-3.5">Asset Class</th>
                <th className="px-6 py-3.5">Avg. Rental Yield</th>
                <th className="px-6 py-3.5">Avg. Appreciation</th>
                <th className="px-6 py-3.5">Blended Target IRR</th>
                <th className="px-6 py-3.5">Starting Ticket</th>
                <th className="px-6 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {benchmarks.map((b) => {
                const meta = ASSET_CLASS_META[b.cls];
                return (
                  <tr key={b.cls} className="hover:bg-white/[0.02]">
                    <td className="px-6 py-4 font-semibold text-white">
                      <span
                        className="mr-2 inline-block h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: meta.color }}
                      />
                      {b.cls}
                    </td>
                    <td className="px-6 py-4 font-semibold text-emerald-400">
                      {b.avgYield}% p.a.
                    </td>
                    <td className="px-6 py-4 font-semibold text-amber-300">
                      {b.avgApp}% p.a.
                    </td>
                    <td className="px-6 py-4 font-bold text-white">{b.avgIrr}%</td>
                    <td className="px-6 py-4 text-zinc-300">
                      {formatInrCompact(b.minTicket)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        href={`/explore?assetClass=${encodeURIComponent(b.cls)}`}
                        className="rounded-lg bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500 hover:text-zinc-950"
                      >
                        View {b.count} Deals →
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
