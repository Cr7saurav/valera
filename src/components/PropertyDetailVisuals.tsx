"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Compass, Layers, MapPin, Satellite, TrendingUp } from "lucide-react";
import { computeValeraAlphaScore } from "@/lib/algorithm";
import { formatInrCompact, formatInrFull } from "@/lib/format";
import { buildProjectYearlyHistoryAndForecast } from "@/lib/roiWealthEngine";
import type { Property } from "@/lib/types";
import { DynamicPropertyMap } from "./DynamicPropertyMap";
import { Property3DExplorer } from "./Property3DExplorer";
import { PropertyMediaAndPlansGallery } from "./PropertyMediaAndPlansGallery";

export function PropertyDetailVisuals({ property }: { property: Property }) {
  const [activeVisualTab, setActiveVisualTab] = useState<"3d" | "satellite">("3d");
  const [load3DOnMobile, setLoad3DOnMobile] = useState<boolean>(true);
  const [scenarioMode, setScenarioMode] = useState<"conservative" | "base" | "bull">("base");

  const alpha = useMemo(() => computeValeraAlphaScore(property), [property]);
  const trajectory = useMemo(
    () => buildProjectYearlyHistoryAndForecast(property, property.minInvestmentInr),
    [property]
  );

  const stampPct = property.state.toLowerCase().includes("uttar pradesh")
    ? 0.07
    : property.state.toLowerCase().includes("bihar")
    ? 0.068
    : 0.06;
  const estStampDuty = Math.round(property.minInvestmentInr * stampPct);
  const estLegalMisc = 75_000;
  const estAllInCash = property.minInvestmentInr + estStampDuty + estLegalMisc;

  const historyPoints = trajectory.points.filter((pt) => pt.year <= 2026);
  const forecastPoints = trajectory.points.filter((pt) => pt.year >= 2026);
  const allRates = trajectory.points.map((pt) =>
    scenarioMode === "bull"
      ? pt.bullUnitRateInr
      : scenarioMode === "conservative"
      ? pt.conservativeUnitRateInr
      : pt.unitRateInr
  );
  const minRate = Math.min(...allRates) * 0.9;
  const maxRate = Math.max(...allRates) * 1.05;

  return (
    <div className="space-y-8">
      {/* 1. Interactive 3D Aerial View + Live Satellite Location Map */}
      <section
        aria-labelledby="aerial-satellite-heading"
        className="rounded-2xl border border-[#172820]/14 bg-[#FCFAF6] p-5 sm:p-7"
      >
        <div className="flex flex-col justify-between gap-4 border-b border-[#172820]/10 pb-4 md:flex-row md:items-center">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#745834]">
              Spatial Verification · 3D Aerial &amp; Live Satellite
            </p>
            <h2
              id="aerial-satellite-heading"
              className="font-display mt-1 text-3xl font-semibold text-[#172820]"
            >
              Interactive 3D Aerial View &amp; Live Satellite Location
            </h2>
            <p className="mt-1 text-xs text-[#4C5851]">
              Anchored at {property.latitude.toFixed(4)}° N, {property.longitude.toFixed(4)}° E · {property.microMarket}, {property.city}. 3D massing illustrates project scale; switch to Satellite for live Esri World Imagery tiles.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveVisualTab("3d")}
              className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-4 text-xs font-semibold transition ${
                activeVisualTab === "3d"
                  ? "bg-[#172820] !text-[#FCFAF6]"
                  : "border border-[#172820]/20 bg-[#F7F3EA] text-[#172820]"
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              3D Aerial Explorer
            </button>
            <button
              type="button"
              onClick={() => setActiveVisualTab("satellite")}
              className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-4 text-xs font-semibold transition ${
                activeVisualTab === "satellite"
                  ? "bg-[#172820] !text-[#FCFAF6]"
                  : "border border-[#172820]/20 bg-[#F7F3EA] text-[#172820]"
              }`}
            >
              <Satellite className="h-3.5 w-3.5" />
              Live Satellite Map
            </button>
          </div>
        </div>

        <div className="mt-5">
          {activeVisualTab === "3d" ? (
            load3DOnMobile ? (
              <div className="overflow-hidden rounded-xl border border-[#172820]/15">
                <Property3DExplorer
                  property={property}
                  alphaScore={alpha.totalScore}
                  alphaTier={alpha.tierLabel}
                />
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-xl border border-[#172820]/15 bg-[#EFE8DA] p-8 text-center">
                <Compass className="h-8 w-8 text-[#947347]" />
                <p className="mt-2 font-display text-2xl font-semibold text-[#172820]">
                  Interactive 3D Aerial Twin Ready
                </p>
                <button
                  type="button"
                  onClick={() => setLoad3DOnMobile(true)}
                  className="lr-ink-btn mt-4 min-h-[42px] rounded-lg px-5 text-xs font-semibold"
                >
                  Launch 3D Aerial Scene
                </button>
              </div>
            )
          ) : (
            <div className="overflow-hidden rounded-xl border border-[#172820]/15">
              <DynamicPropertyMap
                properties={[property]}
                selectedPropertyId={property.id}
                singlePropertyMode
                heightClass="h-[460px]"
              />
            </div>
          )}
        </div>
      </section>

      {/* 1B. Multi-Angle Gallery, Scaled Site Map & Surrounding Societies / Transit */}
      <PropertyMediaAndPlansGallery property={property} />

      {/* 2. Historical Price Trend (2021-2026) & Editable Future Scenarios */}
      <section
        aria-labelledby="history-trend-heading"
        className="rounded-2xl border border-[#172820]/14 bg-[#FCFAF6] p-5 sm:p-7"
      >
        <div className="flex flex-col justify-between gap-4 border-b border-[#172820]/10 pb-4 md:flex-row md:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#745834]">
              Price Trajectory &amp; Benchmark History
            </p>
            <h2
              id="history-trend-heading"
              className="font-display mt-1 text-3xl font-semibold text-[#172820]"
            >
              Historical Price Trend (2021–2026) &amp; Editable Forecast Scenarios
            </h2>
            <p className="mt-1 max-w-2xl text-xs text-[#4C5851]">
              Source: {property.sourceBenchmark}. Past corridor trends are shown left of 2026; 2027–2031 values are scenario estimates for stress testing—not guaranteed returns.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: "conservative", label: "Conservative" },
                { id: "base", label: "Corridor Base" },
                { id: "bull", label: "Bull Case" },
              ] as const
            ).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setScenarioMode(s.id)}
                className={`min-h-[38px] rounded-full px-3.5 text-xs font-semibold ${
                  scenarioMode === s.id
                    ? "bg-[#172820] !text-[#FCFAF6]"
                    : "border border-[#172820]/18 bg-[#F7F3EA] text-[#172820]"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Clean SVG Bar/Trajectory Visual + Exact Year Table */}
        <div className="mt-5 grid gap-6 lg:grid-cols-12">
          <div className="rounded-xl border border-[#172820]/12 bg-[#F7F3EA] p-4 lg:col-span-6">
            <div className="mb-3 flex items-center justify-between text-[11px] font-semibold text-[#4C5851]">
              <span>Unit Rate (₹/{property.unitLabel}) · 2021–2031</span>
              <span className="inline-flex items-center gap-1 text-[#745834]">
                <TrendingUp className="h-3.5 w-3.5" />
                {scenarioMode.toUpperCase()} VIEW
              </span>
            </div>
            <div className="flex h-48 items-end gap-1.5 pt-4">
              {trajectory.points.map((pt) => {
                const rate =
                  scenarioMode === "bull"
                    ? pt.bullUnitRateInr
                    : scenarioMode === "conservative"
                    ? pt.conservativeUnitRateInr
                    : pt.unitRateInr;
                const ratio = (rate - minRate) / Math.max(1, maxRate - minRate);
                const barPx = Math.max(18, Math.min(132, Math.round(18 + ratio * 114)));
                const isForecast = pt.year > 2026;
                return (
                  <div key={pt.year} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                    <span className="num-tabular text-[9px] font-medium text-[#172820]">
                      {Math.round(rate / 1000)}k
                    </span>
                    <div
                      title={`${pt.year}: ₹${rate.toLocaleString("en-IN")}/${property.unitLabel}`}
                      style={{ height: `${barPx}px` }}
                      className={`w-full rounded-t ${
                        pt.year === 2026
                          ? "bg-[#947347]"
                          : isForecast
                          ? "border border-dashed border-[#172820]/60 bg-[#172820]/25"
                          : "bg-[#172820]"
                      }`}
                    />
                    <span className="num-tabular text-[10px] text-[#4C5851]">{pt.year}</span>
                  </div>
                );
              })}
            </div>
            <div className="mt-3 flex flex-wrap gap-4 border-t border-[#172820]/10 pt-2.5 text-[11px] text-[#4C5851]">
              <span>■ Solid dark: Historical 2021–2025</span>
              <span>■ Brass: Current 2026 ({formatInrFull(property.entryRateInr)}/{property.unitLabel})</span>
              <span>□ Dashed: Scenario 2027–2031</span>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[#172820]/12 bg-[#FFFFFF] p-4 lg:col-span-6">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#172820]/12 text-[#4C5851]">
                  <th className="py-2 pr-2">Year</th>
                  <th className="py-2 pr-2">Phase</th>
                  <th className="py-2 pr-2">Rate (₹/{property.unitLabel})</th>
                  <th className="py-2">Est. Asset Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#172820]/8">
                {[...historyPoints.slice(-3), ...forecastPoints.slice(1, 5)].map((pt) => {
                  const rate =
                    scenarioMode === "bull"
                      ? pt.bullUnitRateInr
                      : scenarioMode === "conservative"
                      ? pt.conservativeUnitRateInr
                      : pt.unitRateInr;
                  return (
                    <tr key={pt.year} className="num-tabular text-[#172820]">
                      <td className="py-1.5 pr-2 font-semibold">{pt.year}</td>
                      <td className="py-1.5 pr-2 text-[#4C5851] capitalize">{pt.phase}</td>
                      <td className="py-1.5 pr-2">{formatInrFull(rate)}</td>
                      <td className="py-1.5 font-medium">{formatInrCompact(pt.assetValueInr)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 3. How to Invest Step-by-Step & Full All-In Costing */}
      <section
        aria-labelledby="how-to-invest-heading"
        className="grid gap-6 lg:grid-cols-12"
      >
        <div className="rounded-2xl border border-[#172820]/14 bg-[#FCFAF6] p-6 lg:col-span-7">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#745834]">
            Acquisition Protocol · Step by Step
          </p>
          <h2
            id="how-to-invest-heading"
            className="font-display mt-1 text-3xl font-semibold text-[#172820]"
          >
            How to invest safely in this parcel
          </h2>
          <ol className="mt-4 space-y-3 text-xs leading-relaxed text-[#36453D]">
            <li className="rounded-xl border border-[#172820]/10 bg-[#F7F3EA] p-3.5">
              <strong className="text-[#172820]">Step 1 · Verify Authority &amp; Title Records:</strong>{" "}
              Confirm {property.reraOrApprovalId} ({property.titleStatus}) directly on the state portal (UP-RERA / UK-RERA / Bihar Bhumijankari) and inspect the approach road width on site.
            </li>
            <li className="rounded-xl border border-[#172820]/10 bg-[#F7F3EA] p-3.5">
              <strong className="text-[#172820]">Step 2 · Run Full Cash &amp; Break-Even Math:</strong>{" "}
              Include {Math.round(stampPct * 100)}% indicative stamp/registration charges plus legal/transfer dues inside{" "}
              <Link href={`/roi?slug=${encodeURIComponent(property.slug)}`} className="font-semibold text-[#745834] underline">
                ROI Lab
              </Link>{" "}
              before issuing any booking cheque.
            </li>
            <li className="rounded-xl border border-[#172820]/10 bg-[#F7F3EA] p-3.5">
              <strong className="text-[#172820]">Step 3 · Book Live Site Walk-Through:</strong>{" "}
              Request an in-person visit or live video walk-through below with a Luxmi Raadha advisor to inspect physical boundary stones and adjacent land use.
            </li>
            <li className="rounded-xl border border-[#172820]/10 bg-[#F7F3EA] p-3.5">
              <strong className="text-[#172820]">Step 4 · Execute Agreement &amp; Mutation:</strong>{" "}
              Complete independent advocate title search, pay stage-linked/registered consideration via traceable banking channels, and track deed mutation cleanly.
            </li>
          </ol>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-[#172820]/14 bg-[#FCFAF6] p-6 lg:col-span-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#745834]">
              Indicative All-In Outlay
            </p>
            <h3 className="font-display mt-1 text-2xl font-semibold text-[#172820]">
              Acquisition Cost Estimate
            </h3>
            <div className="mt-4 space-y-2.5 divide-y divide-[#172820]/10 text-xs">
              <div className="flex justify-between pt-2">
                <span className="text-[#4C5851]">Base Entry Price ({property.areaDisplay})</span>
                <span className="num-tabular font-semibold text-[#172820]">
                  {formatInrFull(property.minInvestmentInr)}
                </span>
              </div>
              <div className="flex justify-between pt-2">
                <span className="text-[#4C5851]">Est. Stamp Duty &amp; Registry ({Math.round(stampPct * 100)}%)</span>
                <span className="num-tabular font-semibold text-[#172820]">
                  {formatInrFull(estStampDuty)}
                </span>
              </div>
              <div className="flex justify-between pt-2">
                <span className="text-[#4C5851]">Independent Advocate &amp; Deed Misc.</span>
                <span className="num-tabular font-semibold text-[#172820]">
                  {formatInrFull(estLegalMisc)}
                </span>
              </div>
              <div className="flex justify-between pt-3 text-sm font-semibold text-[#172820]">
                <span>Estimated Total Cash Required</span>
                <span className="num-tabular">{formatInrFull(estAllInCash)}</span>
              </div>
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-[#4C5851]">
              {property.allInChargesNote ||
                "Final stamp duty varies by buyer gender rebate, authority transfer fee, and exact registered deed value."}
            </p>
          </div>

          <div className="mt-5 flex flex-wrap gap-2 border-t border-[#172820]/10 pt-4">
            <Link
              href={`/roi?slug=${encodeURIComponent(property.slug)}`}
              className="lr-ink-btn inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-lg px-4 text-xs font-semibold"
            >
              <MapPin className="h-3.5 w-3.5" />
              Customize Numbers in ROI Lab
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
