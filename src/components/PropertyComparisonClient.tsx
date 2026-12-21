"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Plus, Scale, X } from "lucide-react";
import { formatInrCompact, formatInrFull } from "@/lib/format";
import { evaluateStrictRoiContract } from "@/lib/roiLabStrict";
import type { Property } from "@/lib/types";

export function PropertyComparisonClient({
  allProperties,
  initialSelectedIds,
}: {
  allProperties: Property[];
  initialSelectedIds: number[];
}) {
  const defaultIds = useMemo(() => {
    const valid = initialSelectedIds.filter((id) => allProperties.some((p) => p.id === id));
    if (valid.length >= 2) return valid.slice(0, 3);
    return allProperties.slice(0, Math.min(3, allProperties.length)).map((p) => p.id);
  }, [allProperties, initialSelectedIds]);

  const [selectedIds, setSelectedIds] = useState<number[]>(defaultIds);
  const [financeMode, setFinanceMode] = useState<"cash" | "loan70">("loan70");
  const [priorityFocus, setPriorityFocus] = useState<"appreciation" | "cashflow" | "peace">(
    "appreciation"
  );

  const selectedProps = useMemo(
    () =>
      selectedIds
        .map((id) => allProperties.find((p) => p.id === id))
        .filter((p): p is Property => Boolean(p)),
    [allProperties, selectedIds]
  );

  const rows = useMemo(() => {
    return selectedProps.map((prop) => {
      const price = prop.minInvestmentInr;
      const entryCosts = Math.round(price * 0.075);
      const loanAmt = financeMode === "loan70" ? Math.round(price * 0.7) : 0;
      const upfrontCash = price + entryCosts - loanAmt;
      const r = 0.0875 / 12;
      const n = 180;
      const estEmi =
        loanAmt > 0 ? Math.round((loanAmt * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1)) : 0;

      const eval5 = evaluateStrictRoiContract({
        purchasePriceInr: price,
        entryCostsInr: entryCosts,
        holdingCostsAnnualInr: 24_000,
        holdingCostsAtExitInr: 0,
        fixedSellingCostsInr: 0,
        sellingFeePct: 1,
        holdingYears: 5,
        targetExitPriceInr: null,
        annualRentNetInr:
          prop.rentalYieldPct > 0 ? Math.round((price * prop.rentalYieldPct) / 100) : 0,
        assumptionDate: prop.checkedDate || "2026-12-19",
        assetCategory:
          prop.assetClass === "Commercial" || prop.assetClass === "Warehouse"
            ? "Commercial"
            : prop.assetClass === "Residential"
              ? "Residential"
              : "Land",
      });

      const legalUseNote =
        prop.assetClass === "Agriculture Land"
          ? "Agricultural Use Only (CLU required for villa/commercial)"
          : prop.assetClass === "Plot"
            ? "Residential Plotted Freehold"
            : prop.assetClass === "Commercial" || prop.assetClass === "Warehouse"
              ? "Commercial / Logistics Permissible"
              : "Approved Group Housing / Residential";

      const riskSummary =
        prop.assetClass === "Agriculture Land"
          ? "NRI/OCI FEMA restriction & state land conversion rules."
          : prop.titleStatus !== "Verified Clear"
            ? `Verify ${prop.titleStatus} file before payment.`
            : "Market absorption & infrastructure timeline risk.";

      return {
        prop,
        upfrontCash,
        entryCosts,
        estEmi,
        breakEven5Y: eval5.breakEvenGrossSalePriceInr || price + entryCosts,
        requiredGrowthPct: eval5.cagrPct || 0,
        legalUseNote,
        riskSummary,
      };
    });
  }, [selectedProps, financeMode]);

  const priorityRecommendation = useMemo(() => {
    if (rows.length === 0) return "";
    if (priorityFocus === "appreciation") {
      const top = [...rows].sort((a, b) => b.prop.appreciationPct - a.prop.appreciationPct)[0];
      return `If capital appreciation over 5+ years is your highest priority, ${top.prop.title} leads on modeled corridor growth benchmark (${top.prop.appreciationPct}% p.a. historical corridor signal), provided you can tolerate holding illiquidity.`;
    }
    if (priorityFocus === "cashflow") {
      const top = [...rows].sort((a, b) => b.prop.rentalYieldPct - a.prop.rentalYieldPct)[0];
      return `If regular lease income & carrying-cost coverage is your priority, ${top.prop.title} offers the strongest indicative yield (${top.prop.rentalYieldPct}% p.a.), reducing net monthly outflow.`;
    }
    const lowest = [...rows].sort((a, b) => a.upfrontCash - b.upfrontCash)[0];
    return `If lower immediate capital deployment and calmer end-use flexibility matter most, ${lowest.prop.title} keeps upfront outlay lowest (${formatInrCompact(lowest.upfrontCash)}).`;
  }, [rows, priorityFocus]);

  return (
    <div className="space-y-6">
      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#172820]/15 bg-[#FCFAF6] p-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[#172820]">Financing Basis:</span>
          <button
            type="button"
            onClick={() => setFinanceMode("loan70")}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
              financeMode === "loan70"
                ? "bg-[#172820] !text-[#FCFAF6]"
                : "border border-[#172820]/20 bg-[#F7F3EA] text-[#172820]"
            }`}
          >
            30% Down + 70% Loan (8.75%)
          </button>
          <button
            type="button"
            onClick={() => setFinanceMode("cash")}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
              financeMode === "cash"
                ? "bg-[#172820] !text-[#FCFAF6]"
                : "border border-[#172820]/20 bg-[#F7F3EA] text-[#172820]"
            }`}
          >
            100% Cash Purchase
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[#172820]">Add Property ({selectedIds.length}/3):</span>
          {selectedIds.length < 3 && (
            <select
              aria-label="Add property to compare"
              defaultValue=""
              onChange={(e) => {
                const id = Number(e.target.value);
                if (id && !selectedIds.includes(id)) {
                  setSelectedIds((prev) => [...prev, id].slice(0, 3));
                }
                e.target.value = "";
              }}
              className="rounded-lg border border-[#172820]/20 bg-white px-3 py-1.5 text-xs text-[#172820]"
            >
              <option value="">+ Select property...</option>
              {allProperties
                .filter((p) => !selectedIds.includes(p.id))
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} ({formatInrCompact(p.minInvestmentInr)})
                  </option>
                ))}
            </select>
          )}
        </div>
      </div>

      {/* Priority Narrative Explanation ("Which opportunity fits your priorities?") */}
      {rows.length >= 2 && (
        <div className="rounded-2xl border border-[#947347]/40 bg-[#EFE8DA] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Scale className="h-4 w-4 text-[#745834]" />
              <h2 className="font-display text-xl font-semibold text-[#172820]">
                Which opportunity fits your priorities?
              </h2>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: "appreciation", label: "Growth Priority" },
                  { id: "cashflow", label: "Yield / Income" },
                  { id: "peace", label: "Lower Upfront Cash" },
                ] as const
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPriorityFocus(p.id)}
                  className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                    priorityFocus === p.id
                      ? "bg-[#172820] !text-[#FCFAF6]"
                      : "bg-[#FCFAF6] text-[#172820]"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-[#36453D]">{priorityRecommendation}</p>
        </div>
      )}

      {/* Comparison Matrix */}
      <div className="overflow-x-auto rounded-2xl border border-[#172820]/15 bg-[#FCFAF6]">
        <table className="w-full min-w-[680px] text-left text-xs">
          <thead>
            <tr className="border-b border-[#172820]/12 bg-[#F7F3EA]">
              <th className="w-48 p-4 font-semibold uppercase tracking-wider text-[#745834]">
                Evaluation Dimension
              </th>
              {rows.map(({ prop }) => (
                <th key={prop.id} className="p-4 align-top">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-[#745834]">
                        {prop.assetClass} · {prop.city}
                      </span>
                      <div className="font-display mt-0.5 text-lg font-semibold text-[#172820]">
                        {prop.title}
                      </div>
                    </div>
                    {rows.length > 1 && (
                      <button
                        type="button"
                        aria-label={`Remove ${prop.title}`}
                        onClick={() => setSelectedIds((prev) => prev.filter((id) => id !== prop.id))}
                        className="rounded-md p-1 text-[#4C5851] hover:bg-[#172820]/10"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#172820]/10 text-[#36453D]">
            <tr>
              <td className="p-4 font-semibold text-[#172820]">Land Size / Area</td>
              {rows.map(({ prop }) => (
                <td key={prop.id} className="p-4 font-medium">
                  {prop.areaDisplay}
                </td>
              ))}
            </tr>
            <tr>
              <td className="p-4 font-semibold text-[#172820]">Entry Price &amp; Benchmark Rate</td>
              {rows.map(({ prop }) => (
                <td key={prop.id} className="num-tabular p-4">
                  <div className="font-semibold text-[#172820]">
                    {formatInrFull(prop.minInvestmentInr)}
                  </div>
                  <div className="text-[11px] text-[#4C5851]">
                    ₹{prop.entryRateInr.toLocaleString("en-IN")}/{prop.unitLabel}
                  </div>
                </td>
              ))}
            </tr>
            <tr>
              <td className="p-4 font-semibold text-[#172820]">Est. Stamp Duty &amp; Legal (~7.5%)</td>
              {rows.map(({ prop, entryCosts }) => (
                <td key={prop.id} className="num-tabular p-4 font-medium">
                  {formatInrFull(entryCosts)}
                </td>
              ))}
            </tr>
            <tr>
              <td className="p-4 font-semibold text-[#172820]">Initial Cash Required</td>
              {rows.map(({ prop, upfrontCash }) => (
                <td key={prop.id} className="num-tabular p-4 font-bold text-[#172820]">
                  {formatInrFull(upfrontCash)}
                </td>
              ))}
            </tr>
            <tr>
              <td className="p-4 font-semibold text-[#172820]">Estimated Monthly EMI</td>
              {rows.map(({ prop, estEmi }) => (
                <td key={prop.id} className="num-tabular p-4 font-semibold">
                  {estEmi > 0 ? `${formatInrFull(estEmi)} / mo` : "₹0 (All Cash)"}
                </td>
              ))}
            </tr>
            <tr>
              <td className="p-4 font-semibold text-[#172820]">5-Year Break-Even Sale Price</td>
              {rows.map(({ prop, breakEven5Y, requiredGrowthPct }) => (
                <td key={prop.id} className="num-tabular p-4">
                  <div className="font-semibold text-[#17634B]">{formatInrFull(breakEven5Y)}</div>
                  <div className="text-[11px] text-[#4C5851]">
                    Needs {requiredGrowthPct}% p.a. gross price growth to avoid loss
                  </div>
                </td>
              ))}
            </tr>
            <tr>
              <td className="p-4 font-semibold text-[#172820]">Yield &amp; Horizon Signal</td>
              {rows.map(({ prop }) => (
                <td key={prop.id} className="num-tabular p-4">
                  Yield: <strong>{prop.rentalYieldPct}%</strong> · Benchmark CAGR:{" "}
                  <strong>{prop.appreciationPct}%</strong>
                </td>
              ))}
            </tr>
            <tr>
              <td className="p-4 font-semibold text-[#172820]">Legal Use &amp; Title Status</td>
              {rows.map(({ prop, legalUseNote }) => (
                <td key={prop.id} className="p-4">
                  <div className="inline-flex items-center gap-1 font-semibold text-[#17634B]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {prop.titleStatus}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#4C5851]">{legalUseNote}</div>
                </td>
              ))}
            </tr>
            <tr>
              <td className="p-4 font-semibold text-[#172820]">Principal Risk</td>
              {rows.map(({ prop, riskSummary }) => (
                <td key={prop.id} className="p-4 text-[#9B2C2C]">
                  <span className="inline-flex items-start gap-1">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    {riskSummary}
                  </span>
                </td>
              ))}
            </tr>
            <tr>
              <td className="p-4 font-semibold text-[#172820]">Actions</td>
              {rows.map(({ prop }) => (
                <td key={prop.id} className="p-4">
                  <div className="flex flex-wrap gap-2">
                    <Link
                      href={`/property/${prop.slug}`}
                      className="lr-ink-btn rounded-lg px-3 py-2 text-[11px] font-semibold"
                    >
                      3D &amp; Dossier
                    </Link>
                    <Link
                      href={`/roi?slug=${prop.slug}`}
                      className="rounded-lg border border-[#172820]/20 px-3 py-2 text-[11px] font-semibold text-[#172820]"
                    >
                      ROI Lab
                    </Link>
                  </div>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      {allProperties.length > 0 && selectedIds.length < 3 && (
        <p className="inline-flex items-center gap-1.5 text-xs text-[#4C5851]">
          <Plus className="h-3.5 w-3.5" />
          Use the selector above to add up to 3 properties for side-by-side underwriting.
        </p>
      )}
    </div>
  );
}
