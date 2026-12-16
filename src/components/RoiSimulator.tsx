"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Coins,
  TrendingUp,
  RefreshCw,
  ArrowRight,
  Loader2,
  BarChart3,
} from "lucide-react";
import { computeBenchmarkComparison } from "@/lib/algorithm";
import { formatInrCompact, formatInrFull } from "@/lib/format";
import type { Property } from "@/lib/types";

interface RoiSimulatorProps {
  property?: Property;
  allowRateEditing?: boolean;
}

type ScenarioKey = "conservative" | "base" | "bull";

export function RoiSimulator({
  property,
  allowRateEditing = false,
}: RoiSimulatorProps) {
  const minTicket = property?.minInvestmentInr ?? 4_500_000;
  const maxFloorPlanPrice = property?.floorPlans?.length
    ? Math.max(...property.floorPlans.map((fp) => fp.priceInr))
    : 0;
  const maxCapital = Math.max(50_000_000, minTicket * 2, maxFloorPlanPrice);
  const [amountInr, setAmountInr] = useState<number>(
    Math.max(minTicket, property ? minTicket : 4_500_000)
  );

  useEffect(() => {
    if (!property) return;
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<{ priceInr?: number }>).detail;
      if (detail?.priceInr && Number.isFinite(detail.priceInr)) {
        setAmountInr(Math.max(minTicket, detail.priceInr));
      }
    };
    window.addEventListener("valera:select-ticket", handler);
    return () => window.removeEventListener("valera:select-ticket", handler);
  }, [property, minTicket]);
  const [years, setYears] = useState<number>(property?.holdingPeriodYears ?? 5);
  const [rentalYieldPct, setRentalYieldPct] = useState<number>(
    property?.rentalYieldPct ?? 6.5
  );
  const [appreciationPct, setAppreciationPct] = useState<number>(
    property?.appreciationPct ?? 12.0
  );
  const [reinvestYield, setReinvestYield] = useState<boolean>(true);
  const [includeStampDuty, setIncludeStampDuty] = useState<boolean>(true);
  const [scenario, setScenario] = useState<ScenarioKey>("base");
  const [hoverYear, setHoverYear] = useState<number | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [investMessage, setInvestMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const benchmarks = useMemo(
    () =>
      computeBenchmarkComparison({
        principal: amountInr,
        years,
        rentalYieldPct,
        appreciationPct,
        reinvestYield,
        includeStampDuty,
      }),
    [amountInr, years, rentalYieldPct, appreciationPct, reinvestYield, includeStampDuty]
  );

  const projection = benchmarks[scenario];
  const fdFinal =
    benchmarks.fixedDepositValues[benchmarks.fixedDepositValues.length - 1] ||
    amountInr;
  const niftyFinal =
    benchmarks.niftyValues[benchmarks.niftyValues.length - 1] || amountInr;

  const maxWealth = Math.max(
    1,
    ...projection.yearlyBreakdown.map((r) => r.totalWealth)
  );

  const activeRow =
    hoverYear !== null
      ? projection.yearlyBreakdown.find((r) => r.year === hoverYear) ??
        projection.yearlyBreakdown[projection.yearlyBreakdown.length - 1]
      : projection.yearlyBreakdown[projection.yearlyBreakdown.length - 1];

  async function handleReserveAllocation() {
    if (!property) return;
    setSubmitting(true);
    setInvestMessage(null);
    try {
      const res = await fetch("/api/investments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId: property.id,
          amountInr,
          holdingYears: years,
          reinvestYield,
        }),
      });
      const data = await res.json();
      if (res.status === 401) {
        window.dispatchEvent(new Event("valera:open-auth"));
        setInvestMessage({
          type: "error",
          text: "Please sign in (or click 1-Click Demo Login) to add this allocation to your portfolio.",
        });
        return;
      }
      if (!res.ok) {
        setInvestMessage({
          type: "error",
          text: data.error || "Unable to reserve allocation.",
        });
        return;
      }
      setInvestMessage({
        type: "success",
        text: `Reserved ${formatInrCompact(amountInr)} in ${property.title}. Projected wealth: ${formatInrCompact(projection.finalTotalWealth)}.`,
      });
      window.dispatchEvent(new Event("valera:portfolio-changed"));
    } catch {
      setInvestMessage({
        type: "error",
        text: "Network error while saving allocation.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="valera-surface rounded-3xl border border-[#D9B664]/25 p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D9B664]">
            Valera Quantitative ROI &amp; Stress-Test Engine
          </span>
          <h3 className="font-display mt-0.5 text-2xl font-semibold text-white">
            {property
              ? `${property.assetClass} Wealth Projection Model`
              : "Real Estate Compounding vs FD & Nifty 50"}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-full border border-white/10 bg-[#050A08] p-1 text-[11px] font-semibold">
            {(
              [
                ["conservative", "Conservative"],
                ["base", "Base Target"],
                ["bull", "Catalyst Bull"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setScenario(key)}
                className={`rounded-full px-3 py-1 transition ${
                  scenario === key
                    ? "bg-emerald-500 text-zinc-950"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="num-tabular rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-1.5 text-right">
            <span className="block text-[9px] uppercase tracking-wider text-emerald-300">
              Effective IRR
            </span>
            <span className="text-base font-bold text-emerald-400">
              {projection.effectiveIrrPct}% p.a.
            </span>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Controls */}
        <div className="space-y-5 lg:col-span-5">
          <div>
            <div className="mb-1.5 flex items-center justify-between text-sm">
              <span className="text-zinc-300">Investment Capital</span>
              <span className="num-tabular font-bold text-[#E6CA82]">
                {formatInrCompact(amountInr)}
              </span>
            </div>
            {property && property.floorPlans.length > 0 && (
              <div className="mb-2 flex flex-wrap gap-1.5">
                {property.floorPlans.map((fp) => (
                  <button
                    key={fp.label}
                    type="button"
                    onClick={() => setAmountInr(Math.max(minTicket, fp.priceInr))}
                    className={`num-tabular rounded-lg px-2 py-1 text-[10px] font-semibold transition ${
                      amountInr === fp.priceInr
                        ? "border border-[#D9B664] bg-[#D9B664]/20 text-[#E6CA82]"
                        : "border border-white/10 bg-[#050A08] text-zinc-400 hover:text-white"
                    }`}
                  >
                    {fp.label.split("(")[0].trim()} • {formatInrCompact(fp.priceInr)}
                  </button>
                ))}
              </div>
            )}
            <input
              type="range"
              min={minTicket}
              max={maxCapital}
              step={100_000}
              value={amountInr}
              onChange={(e) => setAmountInr(Number(e.target.value))}
              className="w-full accent-emerald-500"
            />
            <div className="mt-1 flex justify-between text-[11px] text-zinc-500">
              <span>Min {formatInrCompact(minTicket)}</span>
              <span>{formatInrCompact(maxCapital)}</span>
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between text-sm">
              <span className="text-zinc-300">Holding Horizon</span>
              <span className="num-tabular font-bold text-white">{years} Years</span>
            </div>
            <input
              type="range"
              min={1}
              max={15}
              step={1}
              value={years}
              onChange={(e) => setYears(Number(e.target.value))}
              className="w-full accent-[#D9B664]"
            />
            <div className="mt-1 flex justify-between text-[11px] text-zinc-500">
              <span>1 Year</span>
              <span>15 Years</span>
            </div>
          </div>

          {allowRateEditing && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="mb-1 flex justify-between text-xs text-zinc-300">
                  <span>Rental Yield</span>
                  <span className="num-tabular font-semibold text-emerald-400">
                    {rentalYieldPct}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={14}
                  step={0.2}
                  value={rentalYieldPct}
                  onChange={(e) => setRentalYieldPct(Number(e.target.value))}
                  className="w-full accent-emerald-500"
                />
              </div>
              <div>
                <div className="mb-1 flex justify-between text-xs text-zinc-300">
                  <span>Appreciation</span>
                  <span className="num-tabular font-semibold text-[#E6CA82]">
                    {appreciationPct}%
                  </span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={25}
                  step={0.5}
                  value={appreciationPct}
                  onChange={(e) => setAppreciationPct(Number(e.target.value))}
                  className="w-full accent-[#D9B664]"
                />
              </div>
            </div>
          )}

          <div className="space-y-2.5">
            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-[#050A08] px-3.5 py-2.5">
              <div className="flex items-center gap-2.5">
                <RefreshCw className="h-4 w-4 text-emerald-400" />
                <div>
                  <span className="block text-xs font-semibold text-white">
                    Reinvest Net Rental Yield ({projection.netRentalYieldPct}% net)
                  </span>
                  <span className="block text-[10px] text-zinc-400">
                    Deducts 0.6% management/CAM reserve from {projection.rentalYieldPct}% gross
                  </span>
                </div>
              </div>
              <input
                type="checkbox"
                checked={reinvestYield}
                onChange={(e) => setReinvestYield(e.target.checked)}
                className="h-4 w-4 accent-emerald-500"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-[#050A08] px-3.5 py-2.5">
              <div>
                <span className="block text-xs font-semibold text-white">
                  Include UP Stamp Duty &amp; Registry (7%)
                </span>
                <span className="block text-[10px] text-zinc-400">
                  Total cash outlay:{" "}
                  <strong className="num-tabular text-zinc-200">
                    {formatInrCompact(projection.totalCashOutlayInr)}
                  </strong>{" "}
                  • Real IRR (after 5.5% CPI):{" "}
                  <strong className="num-tabular text-emerald-400">
                    {projection.realInflationAdjIrrPct}%
                  </strong>
                </span>
              </div>
              <input
                type="checkbox"
                checked={includeStampDuty}
                onChange={(e) => setIncludeStampDuty(e.target.checked)}
                className="h-4 w-4 accent-[#D9B664]"
              />
            </label>
          </div>

          {/* Asset Class Benchmark Comparison */}
          <div className="rounded-xl border border-white/10 bg-[#050A08] p-3.5">
            <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              <BarChart3 className="h-3.5 w-3.5 text-[#E6CA82]" />
              {years}-Year Wealth Benchmark
            </div>
            <div className="num-tabular space-y-2 text-xs">
              <div>
                <div className="flex justify-between">
                  <span className="font-semibold text-emerald-300">
                    Valera ({scenario})
                  </span>
                  <span className="font-bold text-white">
                    {formatInrCompact(projection.finalTotalWealth)} (
                    {projection.wealthMultiple}x)
                  </span>
                </div>
                <div className="mt-1 h-1.5 w-full rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-[#D9B664]"
                    style={{ width: "100%" }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-zinc-400">
                  <span>Nifty 50 Index (12%)</span>
                  <span>{formatInrCompact(niftyFinal)}</span>
                </div>
                <div className="mt-1 h-1.5 w-full rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-sky-400/70"
                    style={{
                      width: `${Math.min(
                        100,
                        (niftyFinal / Math.max(1, projection.finalTotalWealth)) * 100
                      )}%`,
                    }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-zinc-400">
                  <span>Bank FD (7%)</span>
                  <span>{formatInrCompact(fdFinal)}</span>
                </div>
                <div className="mt-1 h-1.5 w-full rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-zinc-500"
                    style={{
                      width: `${Math.min(
                        100,
                        (fdFinal / Math.max(1, projection.finalTotalWealth)) * 100
                      )}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {property && (
            <div className="space-y-2.5">
              <button
                type="button"
                disabled={submitting}
                onClick={handleReserveAllocation}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-400 px-4 py-3 text-sm font-bold text-zinc-950 shadow-lg shadow-emerald-500/20 transition hover:brightness-110 disabled:opacity-60"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Coins className="h-4 w-4" />
                )}
                Reserve {formatInrCompact(amountInr)} in Portfolio
              </button>

              {investMessage && (
                <div
                  className={`rounded-xl border px-3.5 py-2.5 text-xs ${
                    investMessage.type === "success"
                      ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
                      : "border-amber-500/40 bg-amber-500/10 text-amber-200"
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                    <div>
                      <p>{investMessage.text}</p>
                      {investMessage.type === "success" && (
                        <Link
                          href="/portfolio"
                          className="mt-1.5 inline-flex items-center gap-1 font-semibold text-[#E6CA82] hover:underline"
                        >
                          Open Investor Portfolio <ArrowRight className="h-3 w-3" />
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Interactive Stacked Growth Chart */}
        <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#050A08] p-4 sm:p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-xs font-medium text-zinc-400">
                Year {activeRow.year} Snapshot ({scenario.toUpperCase()})
              </span>
              <div className="num-tabular mt-0.5 flex items-baseline gap-2">
                <span className="text-xl font-bold text-white">
                  {formatInrFull(activeRow.totalWealth)}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400">
                  <TrendingUp className="h-3.5 w-3.5" />+
                  {formatInrCompact(activeRow.netGain)} gain
                </span>
              </div>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-zinc-400">
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm bg-zinc-600" />
                Principal
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" />
                Appreciation
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#D9B664]" />
                Rental Yield
              </span>
            </div>
          </div>

          <div className="mt-6 flex h-56 items-end gap-1.5 sm:gap-2.5">
            {projection.yearlyBreakdown.map((row) => {
              const principalH = (row.investedCapital / maxWealth) * 100;
              const appreciationOnly = Math.max(
                0,
                row.propertyValue - row.investedCapital
              );
              const appH = (appreciationOnly / maxWealth) * 100;
              const rentalOnly = Math.max(
                0,
                row.totalWealth - row.propertyValue
              );
              const rentH = (rentalOnly / maxWealth) * 100;
              const isHighlighted = activeRow.year === row.year;

              return (
                <div
                  key={row.year}
                  onMouseEnter={() => setHoverYear(row.year)}
                  onMouseLeave={() => setHoverYear(null)}
                  className="group flex h-full flex-1 cursor-pointer flex-col items-center justify-end"
                >
                  <div
                    className={`flex w-full max-w-[38px] flex-col-reverse overflow-hidden rounded-t-md transition-all ${
                      isHighlighted ? "ring-1 ring-[#E6CA82]" : "opacity-90"
                    }`}
                    style={{ height: `${Math.max(8, principalH + appH + rentH)}%` }}
                  >
                    <div
                      className="w-full bg-zinc-600"
                      style={{
                        height: `${(principalH / (principalH + appH + rentH)) * 100}%`,
                      }}
                    />
                    <div
                      className="w-full bg-emerald-500"
                      style={{
                        height: `${(appH / (principalH + appH + rentH)) * 100}%`,
                      }}
                    />
                    <div
                      className="w-full bg-[#D9B664]"
                      style={{
                        height: `${(rentH / (principalH + appH + rentH)) * 100}%`,
                      }}
                    />
                  </div>
                  <span
                    className={`mt-2 text-[10px] font-medium ${
                      isHighlighted ? "text-[#E6CA82]" : "text-zinc-500"
                    }`}
                  >
                    Y{row.year}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 text-[10px] text-zinc-400">
            <span>
              <strong className="text-zinc-200">Methodology Source:</strong> ANAROCK
              Noida Report, Cushman &amp; Wakefield, 99acres &amp; MagicBricks +
              UP Stamp Duty (7%) &amp; 0.6% CAM reserve.
            </span>
          </div>
          <div className="num-tabular mt-3 grid grid-cols-3 gap-2 text-xs">
            <div>
              <span className="block text-zinc-500">Asset Value (Y{activeRow.year})</span>
              <span className="font-semibold text-emerald-300">
                {formatInrCompact(activeRow.propertyValue)}
              </span>
            </div>
            <div>
              <span className="block text-zinc-500">Annual Rental (Y{activeRow.year})</span>
              <span className="font-semibold text-[#E6CA82]">
                {formatInrCompact(activeRow.annualRentalIncome)}/yr
              </span>
            </div>
            <div>
              <span className="block text-zinc-500">Cumul. Rental</span>
              <span className="font-semibold text-white">
                {formatInrCompact(activeRow.cumulativeRentalIncome)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
