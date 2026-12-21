"use client";

import { useState } from "react";
import Link from "next/link";
import { X, Scale, ArrowUpRight, Maximize2, Award, Trophy } from "lucide-react";
import { ASSET_CLASS_META, formatInrCompact } from "@/lib/format";
import { calculateRoiProjection } from "@/lib/roi";
import { computeValeraAlphaScore } from "@/lib/algorithm";
import type { Property } from "@/lib/types";

interface CompareDrawerProps {
  items: Property[];
  onRemove: (id: number) => void;
  onClear: () => void;
}

export function CompareDrawer({ items, onRemove, onClear }: CompareDrawerProps) {
  const [expanded, setExpanded] = useState(false);

  if (items.length === 0) return null;

  const bestIrr = Math.max(...items.map((i) => i.targetIrr));
  const bestYield = Math.max(...items.map((i) => i.rentalYieldPct));
  const lowestTicket = Math.min(...items.map((i) => i.minInvestmentInr));
  const bestAlpha = Math.max(
    ...items.map((i) => computeValeraAlphaScore(i).totalScore)
  );

  return (
    <>
      <div className="fixed right-3 bottom-[68px] left-3 z-[450] mx-auto max-h-[55vh] max-w-5xl overflow-y-auto rounded-2xl border border-[#D9B664]/45 bg-[#0A1411]/95 p-4 shadow-2xl backdrop-blur-xl sm:right-4 sm:left-4 lg:bottom-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <Scale className="h-4 w-4 text-[#E6CA82]" />
            <span className="text-xs font-bold uppercase tracking-wider text-white">
              Side-by-Side Wealth Comparison ({items.length}/3)
            </span>
            <span className="hidden text-[11px] text-zinc-400 sm:inline">
              • Benchmark on ₹45 L minimum entry over 5Y
            </span>
          </div>
          <div className="flex items-center gap-3">
            {items.length >= 2 && (
              <>
                <Link
                  href={`/compare?ids=${items.map((i) => i.id).join(",")}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#D9B664] px-3 py-1 text-[11px] font-bold text-zinc-950 transition hover:brightness-110"
                >
                  Open /compare
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
                <button
                  type="button"
                  onClick={() => setExpanded(true)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#D9B664]/50 bg-[#D9B664]/15 px-3 py-1 text-[11px] font-bold text-[#E6CA82] transition hover:bg-[#D9B664] hover:text-zinc-950"
                >
                  <Maximize2 className="h-3 w-3" />
                  Quick Matrix
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClear}
              className="text-xs font-medium text-zinc-400 hover:text-white"
            >
              Clear All
            </button>
          </div>
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {items.map((prop) => {
            const meta = ASSET_CLASS_META[prop.assetClass];
            const sampleProj = calculateRoiProjection({
              principal: Math.max(4_500_000, prop.minInvestmentInr),
              years: 5,
              rentalYieldPct: prop.rentalYieldPct,
              appreciationPct: prop.appreciationPct,
              reinvestYield: true,
            });
            return (
              <div
                key={prop.id}
                className="relative rounded-xl border border-white/10 bg-[#050A08] p-3 text-xs"
              >
                <button
                  type="button"
                  onClick={() => onRemove(prop.id)}
                  aria-label="Remove from compare"
                  className="absolute top-2.5 right-2.5 rounded-md p-1 text-zinc-500 hover:bg-white/5 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>

                <span
                  style={{ color: meta.badgeText }}
                  className="text-[10px] font-bold uppercase tracking-wider"
                >
                  {prop.assetClass}
                </span>
                <div className="mt-0.5 line-clamp-1 pr-6 font-bold text-white">
                  {prop.title}
                </div>

                <div className="mt-2.5 grid grid-cols-2 gap-y-1.5 text-[11px] num-tabular">
                  <span className="text-zinc-400">Target IRR:</span>
                  <span className="text-right font-bold text-emerald-400">
                    {prop.targetIrr}% p.a.
                  </span>
                  <span className="text-zinc-400">Rental / Apprec:</span>
                  <span className="text-right font-semibold text-zinc-200">
                    {prop.rentalYieldPct}% + {prop.appreciationPct}%
                  </span>
                  <span className="text-zinc-400">Min Ticket:</span>
                  <span className="text-right font-semibold text-white">
                    {formatInrCompact(prop.minInvestmentInr)}
                  </span>
                  <span className="text-zinc-400">5Y Est. Wealth:</span>
                  <span className="text-right font-bold text-[#E6CA82]">
                    {formatInrCompact(sampleProj.finalTotalWealth)} (
                    {sampleProj.wealthMultiple}x)
                  </span>
                </div>

                <Link
                  href={`/properties/${prop.slug}`}
                  className="mt-2.5 inline-flex w-full items-center justify-center gap-1 rounded-lg bg-emerald-500/15 py-1.5 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500 hover:text-zinc-950"
                >
                  Open Deal Room <ArrowUpRight className="h-3 w-3" />
                </Link>
              </div>
            );
          })}
        </div>
      </div>

      {/* Full Institutional Comparison Matrix Modal */}
      {expanded && (
        <div className="fixed inset-0 z-[1250] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="relative max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-3xl border border-[#D9B664]/45 bg-[#0A1411] p-5 shadow-2xl sm:p-7">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#E6CA82]">
                  <Scale className="h-3.5 w-3.5" />
                  Luxmi Raadha Institutional Deal Matrix
                </span>
                <h2 className="font-display mt-0.5 text-2xl font-semibold text-white">
                  Side-by-Side Underwriting Comparison
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setExpanded(false)}
                aria-label="Close comparison matrix"
                className="rounded-xl border border-white/10 p-2 text-zinc-400 hover:bg-white/5 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="w-44 py-3 pr-4 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                      Underwriting Metric
                    </th>
                    {items.map((prop) => {
                      const meta = ASSET_CLASS_META[prop.assetClass];
                      return (
                        <th key={prop.id} className="px-3 py-3 align-top">
                          <span
                            style={{ color: meta.badgeText }}
                            className="text-[10px] font-bold uppercase tracking-wider"
                          >
                            {prop.assetClass} • {prop.city}
                          </span>
                          <div className="mt-1 text-sm font-bold text-white">
                            {prop.title}
                          </div>
                          <div className="mt-0.5 text-[11px] font-normal text-zinc-400">
                            {prop.microMarket}
                          </div>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody className="num-tabular divide-y divide-white/5">
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-zinc-400">
                      Luxmi Raadha Alpha Score
                    </td>
                    {items.map((prop) => {
                      const alpha = computeValeraAlphaScore(prop);
                      const isBest = alpha.totalScore === bestAlpha;
                      return (
                        <td key={prop.id} className="px-3 py-3">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-bold ${
                              isBest
                                ? "bg-[#D9B664]/20 text-[#E6CA82] ring-1 ring-[#D9B664]/50"
                                : "text-white"
                            }`}
                          >
                            <Award className="h-3.5 w-3.5" />
                            {alpha.totalScore}/100 ({alpha.tierLabel})
                          </span>
                        </td>
                      );
                    })}
                  </tr>

                  <tr>
                    <td className="py-3 pr-4 font-semibold text-zinc-400">
                      Blended Target IRR
                    </td>
                    {items.map((prop) => {
                      const isBest = prop.targetIrr === bestIrr;
                      return (
                        <td key={prop.id} className="px-3 py-3">
                          <span
                            className={`inline-flex items-center gap-1 font-bold ${
                              isBest ? "text-emerald-400" : "text-white"
                            }`}
                          >
                            {isBest && <Trophy className="h-3.5 w-3.5 text-[#E6CA82]" />}
                            {prop.targetIrr}% p.a.
                          </span>
                        </td>
                      );
                    })}
                  </tr>

                  <tr>
                    <td className="py-3 pr-4 font-semibold text-zinc-400">
                      Gross Rental Yield
                    </td>
                    {items.map((prop) => {
                      const isBest = prop.rentalYieldPct === bestYield && bestYield > 0;
                      return (
                        <td
                          key={prop.id}
                          className={`px-3 py-3 font-semibold ${
                            isBest ? "text-emerald-400" : "text-zinc-200"
                          }`}
                        >
                          {prop.rentalYieldPct}% p.a.
                        </td>
                      );
                    })}
                  </tr>

                  <tr>
                    <td className="py-3 pr-4 font-semibold text-zinc-400">
                      Appreciation Forecast
                    </td>
                    {items.map((prop) => (
                      <td key={prop.id} className="px-3 py-3 font-semibold text-[#E6CA82]">
                        {prop.appreciationPct}% p.a.
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 pr-4 font-semibold text-zinc-400">
                      Entry Rate vs Portal Avg
                    </td>
                    {items.map((prop) => {
                      const alpha = computeValeraAlphaScore(prop);
                      return (
                        <td key={prop.id} className="px-3 py-3">
                          <div className="font-bold text-white">
                            ₹{prop.entryRateInr.toLocaleString("en-IN")}/{prop.unitLabel}
                          </div>
                          <div className="text-[11px] text-emerald-400">
                            Avg ₹{prop.marketBenchmarkInr.toLocaleString("en-IN")} (
                            {alpha.valueDiscountPct}% spread)
                          </div>
                        </td>
                      );
                    })}
                  </tr>

                  <tr>
                    <td className="py-3 pr-4 font-semibold text-zinc-400">
                      Minimum Entry Ticket
                    </td>
                    {items.map((prop) => {
                      const isLowest = prop.minInvestmentInr === lowestTicket;
                      return (
                        <td key={prop.id} className="px-3 py-3">
                          <span
                            className={`font-bold ${
                              isLowest ? "text-emerald-400" : "text-white"
                            }`}
                          >
                            {formatInrCompact(prop.minInvestmentInr)}
                          </span>
                          {isLowest && (
                            <span className="ml-1.5 rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] text-emerald-300">
                              Lowest Entry
                            </span>
                          )}
                        </td>
                      );
                    })}
                  </tr>

                  <tr>
                    <td className="py-3 pr-4 font-semibold text-zinc-400">
                      5Y Compounded Wealth (on Entry)
                    </td>
                    {items.map((prop) => {
                      const baseAmt = Math.max(4_500_000, prop.minInvestmentInr);
                      const proj = calculateRoiProjection({
                        principal: baseAmt,
                        years: 5,
                        rentalYieldPct: prop.rentalYieldPct,
                        appreciationPct: prop.appreciationPct,
                        reinvestYield: true,
                      });
                      return (
                        <td key={prop.id} className="px-3 py-3">
                          <div className="font-bold text-[#E6CA82]">
                            {formatInrCompact(proj.finalTotalWealth)} ({proj.wealthMultiple}x)
                          </div>
                          <div className="text-[11px] text-zinc-400">
                            On {formatInrCompact(baseAmt)} capital
                          </div>
                        </td>
                      );
                    })}
                  </tr>

                  <tr>
                    <td className="py-3 pr-4 font-semibold text-zinc-400">
                      Horizon &amp; Risk Tier
                    </td>
                    {items.map((prop) => (
                      <td key={prop.id} className="px-3 py-3 text-zinc-200">
                        {prop.holdingPeriodYears} Yrs • {prop.riskTier}
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 pr-4 font-semibold text-zinc-400">
                      Statutory / RERA Status
                    </td>
                    {items.map((prop) => (
                      <td key={prop.id} className="px-3 py-3 text-emerald-300">
                        {prop.reraOrApprovalId || prop.titleStatus}
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 pr-4 font-semibold text-zinc-400">
                      Primary Growth Catalyst
                    </td>
                    {items.map((prop) => (
                      <td key={prop.id} className="px-3 py-3 text-zinc-300">
                        {prop.catalystTag}
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-4 pr-4" />
                    {items.map((prop) => (
                      <td key={prop.id} className="px-3 py-4">
                        <Link
                          href={`/properties/${prop.slug}`}
                          onClick={() => setExpanded(false)}
                          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-zinc-950 transition hover:bg-emerald-400"
                        >
                          Open Deal Room
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
