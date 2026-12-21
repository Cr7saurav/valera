"use client";

import { useState } from "react";
import { Info, Table as TableIcon, BarChart3 } from "lucide-react";
import type { FinanceModelOutput } from "@/lib/privateTypes";
import { runAuditableFinanceModel } from "@/lib/privateFinance";
import type { EvaluatedPrivateCandidate } from "@/lib/privateRanking";

function fmtCr(paise: number): string {
  const cr = paise / 1e9;
  const sign = cr < 0 ? "-" : "";
  return `${sign}₹${Math.abs(cr).toFixed(2)} Cr`;
}

function fmtLakh(paise: number): string {
  const l = paise / 1e7;
  const sign = l < 0 ? "-" : "";
  return `${sign}₹${Math.abs(l).toFixed(1)} L`;
}

function fmtRs(paise: number): string {
  const r = Math.round(paise / 100);
  const sign = r < 0 ? "-" : "";
  return `${sign}₹${Math.abs(r).toLocaleString("en-IN")}`;
}

export function PrivateCharts({
  candidate,
  comparableCandidates,
  financingMode,
  loanLtvPct,
  annualInterestPct,
  tenureMonths,
  assumedGrowthPct,
  lang,
}: {
  candidate: EvaluatedPrivateCandidate;
  comparableCandidates: EvaluatedPrivateCandidate[];
  financingMode: "buyer_loan" | "all_cash" | "staged_plan";
  loanLtvPct: number;
  annualInterestPct: number;
  tenureMonths: number;
  assumedGrowthPct: number;
  lang: "en" | "hi";
}) {
  const [showTable, setShowTable] = useState<Record<string, boolean>>({});
  const [showSource, setShowSource] = useState<Record<string, boolean>>({});

  const toggleTable = (id: string) =>
    setShowTable((p) => ({ ...p, [id]: !p[id] }));
  const toggleSource = (id: string) =>
    setShowSource((p) => ({ ...p, [id]: !p[id] }));

  // Horizon scenarios at 24, 36, and 60 months using identical financing assumptions
  const horizons = [24, 36, 60];
  const horizonModels: { months: number; out: FinanceModelOutput }[] = horizons.map(
    (m) => ({
      months: m,
      out: runAuditableFinanceModel({
        startDateIso: "2026-12-19",
        costs: candidate.costs,
        financing: {
          mode:
            candidate.property.assetClass === "Agriculture Land"
              ? "all_cash"
              : financingMode,
          loanPrincipalPaise:
            financingMode === "all_cash"
              ? 0
              : Math.round(candidate.agreementPricePaise * (loanLtvPct / 100)),
          nominalAnnualRatePct: annualInterestPct,
          tenureMonths,
          possessionMonth: candidate.finance.schedule[0]?.grossRentPaise ? 1 : 12,
          leaseCommencementMonth: 14,
          monthlyGrossRentPaise: 0,
          vacancyPct: 10,
        },
        horizonMonths: m,
        projectedAnnualAppreciationPct: assumedGrowthPct,
        targetXirrPct: 12,
      }),
    })
  );

  // Exit Price x Holding Period profit heatmap
  const priceShocks = [-10, 0, 10, 20, 30];

  const schedule = candidate.finance.schedule;
  const maxBalOrOutlay = Math.max(
    1,
    ...schedule.map((r) => Math.max(r.closingBalancePaise, r.cumulativeOutlayPaise))
  );

  const ex = candidate.finance.exitSummary;
  const maxQuarterPrice = Math.max(
    1,
    ...candidate.valuation.quarterlySeries.map((q) =>
      Math.max(q.portalAskMedianPerSqFt, q.registeredMedianPerSqFt || 0)
    )
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-lg font-bold text-[#111815]">
            {lang === "hi"
              ? "Audit Charts, Locality Telemetry aur Exact Data Tables"
              : "Auditable Charts, Sensitivity Tables & Environmental Evidence"}
          </h3>
          <p className="text-xs text-[#4A5A53]">
            {lang === "hi"
              ? "Loan ya holding horizon badalne par sabhi 6 views live update hote hain."
              : "Every chart links to exact underlying tables, as-of dates, sample counts, and source caveats."}
          </p>
        </div>
        <span className="rounded-full border border-[#047857]/30 bg-[#047857]/10 px-3 py-1 text-[11px] font-semibold text-[#047857]">
          Formula: {candidate.finance.formulaVersion}
        </span>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* 1. Quarterly Registered Medians vs Portal Asks */}
        <section className="min-w-0 rounded-2xl border border-[#111815]/12 bg-white p-4 sm:p-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className="text-sm font-bold text-[#111815]">
                1. Quarterly Registered Medians vs Portal Asks
              </h4>
              <p className="text-[11px] text-[#52625B]">
                As-of 2026-12-19 • Unit: ₹/{candidate.property.unitLabel} ({candidate.valuation.quarterlySeries[0]?.areaBasis}) • Reg. sample n={candidate.valuation.validationGate.sampleSizeRegistered}
              </p>
            </div>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => toggleTable("q1")}
                className="rounded-lg border border-[#111815]/15 px-2 py-1 text-[10px] font-semibold text-[#111815] hover:bg-[#F6F5F1]"
              >
                <TableIcon className="mr-1 inline h-3 w-3" />
                {showTable.q1 ? "Chart" : "Table"}
              </button>
              <button
                type="button"
                onClick={() => toggleSource("q1")}
                aria-label="Source info for Quarterly Medians"
                className="rounded-lg border border-[#111815]/15 p-1 text-[#52625B] hover:bg-[#F6F5F1]"
              >
                <Info className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {showSource.q1 && (
            <div className="mt-2 rounded-xl border border-[#8C6211]/30 bg-[#FEF9EC] p-2.5 text-[11px] text-[#5C410C]">
              <strong>Source &amp; Caveat:</strong> Asking medians reflect MagicBricks / 99acres / SquareYards listing bands; registered deed values require IGRSUP extract (`n &lt; 15` gated). Asking ≠ achieved registered price.
            </div>
          )}

          {showTable.q1 ? (
            <div className="mt-3 overflow-x-auto">
              <table className="num-tabular w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#111815]/10 text-[10px] uppercase text-[#52625B]">
                    <th className="py-2">Quarter</th>
                    <th className="py-2">Reg. Median</th>
                    <th className="py-2">Portal Ask</th>
                    <th className="py-2">Tx Count</th>
                    <th className="py-2">Gap %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#111815]/10">
                  {candidate.valuation.quarterlySeries.map((q) => (
                    <tr key={q.quarter}>
                      <td className="py-2 font-semibold">{q.quarter}</td>
                      <td className="py-2">
                        {q.registeredMedianPerSqFt
                          ? `₹${q.registeredMedianPerSqFt.toLocaleString("en-IN")}`
                          : "Unverified (UC)"}
                      </td>
                      <td className="py-2">
                        ₹{q.portalAskMedianPerSqFt.toLocaleString("en-IN")}
                      </td>
                      <td className="py-2">{q.registeredTxCount}</td>
                      <td className="py-2">
                        {q.askGapPct !== null ? `+${q.askGapPct}%` : "n/a"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {candidate.valuation.quarterlySeries.map((q) => (
                <div key={q.quarter} className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="font-semibold text-[#111815]">
                      {q.quarter} (tx n={q.registeredTxCount})
                    </span>
                    <span className="num-tabular text-[#52625B]">
                      Ask ₹{q.portalAskMedianPerSqFt.toLocaleString("en-IN")}
                      {q.registeredMedianPerSqFt
                        ? ` vs Reg ₹${q.registeredMedianPerSqFt.toLocaleString("en-IN")}`
                        : " • Reg Pending"}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <div className="h-2.5 w-full rounded-full bg-[#EFECE5]">
                      <div
                        className="h-full rounded-full bg-[#8C6211]"
                        style={{
                          width: `${(q.portalAskMedianPerSqFt / maxQuarterPrice) * 100}%`,
                        }}
                      />
                    </div>
                    {q.registeredMedianPerSqFt && (
                      <div className="h-2.5 w-full rounded-full bg-[#EFECE5]">
                        <div
                          className="h-full rounded-full bg-[#047857]"
                          style={{
                            width: `${(q.registeredMedianPerSqFt / maxQuarterPrice) * 100}%`,
                          }}
                        />
                      </div>
                    )}
                  </div>
                </div>
              ))}
              <div className="flex gap-4 text-[10px] text-[#52625B]">
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-[#8C6211]" /> Portal Ask
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-[#047857]" /> Registered Median
                </span>
              </div>
            </div>
          )}
        </section>

        {/* 2. Gross Value vs Break-Even at 24 / 36 / 60 Months */}
        <section className="min-w-0 rounded-2xl border border-[#111815]/12 bg-white p-4 sm:p-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className="text-sm font-bold text-[#111815]">
                2. Gross Value vs Break-Even (24, 36 &amp; 60 Months)
              </h4>
              <p className="text-[11px] text-[#52625B]">
                Dashed line = User sensitivity assumption ({assumedGrowthPct}% p.a.) • Forecast gate: Suppressed
              </p>
            </div>
            <button
              type="button"
              onClick={() => toggleTable("q2")}
              className="rounded-lg border border-[#111815]/15 px-2 py-1 text-[10px] font-semibold text-[#111815] hover:bg-[#F6F5F1]"
            >
              {showTable.q2 ? "Chart" : "Table"}
            </button>
          </div>

          <div className="mt-2 rounded-lg border border-amber-700/25 bg-amber-50 px-2.5 py-1.5 text-[10px] text-amber-900">
            {candidate.valuation.validationGate.suppressionReason}
          </div>

          {showTable.q2 ? (
            <div className="mt-3 overflow-x-auto">
              <table className="num-tabular w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#111815]/10 text-[10px] uppercase text-[#52625B]">
                    <th className="py-2">Horizon</th>
                    <th className="py-2">Break-Even Sale</th>
                    <th className="py-2">Req. Growth</th>
                    <th className="py-2">User Scenario ({assumedGrowthPct}%)</th>
                    <th className="py-2">Net Profit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#111815]/10">
                  {horizonModels.map(({ months, out }) => (
                    <tr key={months}>
                      <td className="py-2 font-semibold">{months} Mo</td>
                      <td className="py-2">{fmtCr(out.breakEven.leveredBreakEvenSalePaise)}</td>
                      <td className="py-2">{out.breakEven.requiredAnnualPriceGrowthPct}%/yr</td>
                      <td className="py-2">{fmtCr(out.exitSummary.salePricePaise)}</td>
                      <td
                        className={`py-2 font-bold ${
                          out.exitSummary.netProfitPaise >= 0
                            ? "text-[#047857]"
                            : "text-rose-700"
                        }`}
                      >
                        {fmtLakh(out.exitSummary.netProfitPaise)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="mt-3 space-y-3">
              {horizonModels.map(({ months, out }) => {
                const maxV = Math.max(
                  out.breakEven.leveredBreakEvenSalePaise,
                  out.exitSummary.salePricePaise,
                  1
                );
                return (
                  <div key={months} className="rounded-xl border border-[#111815]/10 bg-[#F9F8F5] p-3">
                    <div className="num-tabular flex items-center justify-between text-xs">
                      <span className="font-bold text-[#111815]">
                        Month {months} ({months / 12}Y)
                      </span>
                      <span className="text-[#52625B]">
                        Break-even: <strong>{fmtCr(out.breakEven.leveredBreakEvenSalePaise)}</strong> ({out.breakEven.requiredAnnualPriceGrowthPct}%/yr)
                      </span>
                    </div>
                    <div className="mt-2 space-y-1.5">
                      <div className="flex items-center gap-2 text-[10px]">
                        <span className="w-24 shrink-0 text-[#52625B]">Break-Even</span>
                        <div className="h-2.5 flex-1 rounded-full bg-[#E6E3DA]">
                          <div
                            className="h-full rounded-full bg-[#111815]"
                            style={{
                              width: `${(out.breakEven.leveredBreakEvenSalePaise / maxV) * 100}%`,
                            }}
                          />
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-[10px]">
                        <span className="w-24 shrink-0 text-[#52625B]">
                          Scenario ({assumedGrowthPct}%)
                        </span>
                        <div className="h-2.5 flex-1 rounded-full border border-dashed border-[#047857]/60 bg-white">
                          <div
                            className="h-full rounded-full bg-[#047857]/75"
                            style={{
                              width: `${(out.exitSummary.salePricePaise / maxV) * 100}%`,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* 3. Exit Waterfall (Sale Price -> Cash Received -> Net Profit) */}
        <section className="min-w-0 rounded-2xl border border-[#111815]/12 bg-white p-4 sm:p-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className="text-sm font-bold text-[#111815]">
                3. Exit Proceeds &amp; Profit Waterfall (Month {ex.horizonMonths})
              </h4>
              <p className="text-[11px] text-[#52625B]">
                {ex.isPreTax ? "Pre-tax basis (enter CGT % to view post-tax)" : "Estimated post-tax"} • Sale assumed: {fmtCr(ex.salePricePaise)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => toggleTable("q3")}
              className="rounded-lg border border-[#111815]/15 px-2 py-1 text-[10px] font-semibold text-[#111815] hover:bg-[#F6F5F1]"
            >
              {showTable.q3 ? "Bars" : "Table"}
            </button>
          </div>

          <div className="num-tabular mt-3 space-y-2 text-xs">
            {[
              { label: "Gross Exit Sale Price", val: ex.salePricePaise, tone: "bg-[#111815]", text: "text-[#111815]" },
              { label: "Less: Selling / Brokerage Cost", val: -ex.sellingCostPaise, tone: "bg-amber-600", text: "text-amber-800" },
              { label: "Less: Loan Payoff at Exit", val: -ex.loanPayoffPaise, tone: "bg-rose-700", text: "text-rose-800" },
              { label: "Equals: Net Sale Proceeds", val: ex.netSaleProceedsPaise, tone: "bg-[#047857]", text: "text-[#047857] font-bold" },
              { label: "Plus: Net Rent Collected", val: ex.totalRentCollectedPaise, tone: "bg-emerald-600", text: "text-emerald-800" },
              { label: "Less: Total Cash Invested (All-In + EMIs)", val: -ex.totalCashInvestedPaise, tone: "bg-zinc-600", text: "text-zinc-800" },
              {
                label: "Net Nominal Investor Profit",
                val: ex.netProfitPaise,
                tone: ex.netProfitPaise >= 0 ? "bg-[#047857]" : "bg-rose-700",
                text: ex.netProfitPaise >= 0 ? "text-[#047857] font-bold" : "text-rose-700 font-bold",
              },
            ].map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between gap-2 rounded-lg border border-[#111815]/8 bg-[#F9F8F5] px-3 py-2"
              >
                <span className="text-[#3A4741]">{row.label}</span>
                <span className={row.text}>{fmtRs(row.val)}</span>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Monthly Equity Calls, EMI, Rent & Loan Balance */}
        <section className="min-w-0 rounded-2xl border border-[#111815]/12 bg-white p-4 sm:p-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className="text-sm font-bold text-[#111815]">
                4. Monthly Cash Calls, EMI &amp; Loan Balance
              </h4>
              <p className="text-[11px] text-[#52625B]">
                Peak monthly outflow: {fmtRs(ex.peakMonthlyOutflowPaise)} (Month {ex.peakMonthlyOutflowMonth || 1})
              </p>
            </div>
            <button
              type="button"
              onClick={() => toggleTable("q4")}
              className="rounded-lg border border-[#111815]/15 px-2 py-1 text-[10px] font-semibold text-[#111815] hover:bg-[#F6F5F1]"
            >
              {showTable.q4 ? "Chart" : "Ledger Table"}
            </button>
          </div>

          {showTable.q4 ? (
            <div className="mt-3 max-h-64 overflow-auto">
              <table className="num-tabular w-full text-left text-[11px]">
                <thead className="sticky top-0 bg-white">
                  <tr className="border-b border-[#111815]/10 text-[10px] uppercase text-[#52625B]">
                    <th className="py-1.5">Mo</th>
                    <th className="py-1.5">EMI</th>
                    <th className="py-1.5">Interest</th>
                    <th className="py-1.5">Rent</th>
                    <th className="py-1.5">Net CF</th>
                    <th className="py-1.5">Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#111815]/8">
                  {schedule.map((r) => (
                    <tr key={r.month}>
                      <td className="py-1.5 font-semibold">M{r.month}</td>
                      <td className="py-1.5">{fmtRs(r.scheduledEmiPaise)}</td>
                      <td className="py-1.5">{fmtRs(r.interestPaise)}</td>
                      <td className="py-1.5">{fmtRs(r.grossRentPaise)}</td>
                      <td
                        className={`py-1.5 font-semibold ${
                          r.leveredCashFlowPaise < 0 ? "text-rose-700" : "text-[#047857]"
                        }`}
                      >
                        {fmtRs(r.leveredCashFlowPaise)}
                      </td>
                      <td className="py-1.5">{fmtCr(r.closingBalancePaise)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="mt-4">
              <div className="flex h-44 items-end gap-1 rounded-xl border border-[#111815]/10 bg-[#F9F8F5] p-3">
                {schedule
                  .filter((_, idx) =>
                    schedule.length > 24 ? idx % Math.ceil(schedule.length / 24) === 0 || idx === schedule.length - 1 : true
                  )
                  .map((r) => {
                    const hPct = Math.max(
                      6,
                      Math.round((r.closingBalancePaise / maxBalOrOutlay) * 100)
                    );
                    const isPeak = r.month === ex.peakMonthlyOutflowMonth;
                    return (
                      <div
                        key={r.month}
                        title={`M${r.month} (${r.dateIso}): Balance ${fmtCr(r.closingBalancePaise)}, Net CF ${fmtRs(r.leveredCashFlowPaise)}`}
                        className="flex flex-1 flex-col items-center gap-1"
                      >
                        <div className="flex h-32 w-full items-end">
                          <div
                            className={`w-full rounded-t ${
                              isPeak ? "bg-rose-700" : "bg-[#047857]/80"
                            }`}
                            style={{ height: `${hPct}%` }}
                          />
                        </div>
                        <span className="num-tabular text-[8px] text-[#52625B]">
                          M{r.month}
                        </span>
                      </div>
                    );
                  })}
              </div>
              <p className="mt-2 text-[10px] text-[#52625B]">
                Bars show outstanding loan balance trajectory; crimson bar flags peak monthly cash outflow month.
              </p>
            </div>
          )}
        </section>

        {/* 5. Exit Price x Holding Period Profit Heatmap */}
        <section className="min-w-0 rounded-2xl border border-[#111815]/12 bg-white p-4 sm:p-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className="text-sm font-bold text-[#111815]">
                5. Exit Price × Holding Period Profit Heatmap
              </h4>
              <p className="text-[11px] text-[#52625B]">
                Purchase basis: {fmtCr(candidate.agreementPricePaise)} • Loss cells clearly labeled with negative ₹
              </p>
            </div>
            <BarChart3 className="h-4 w-4 text-[#8C6211]" />
          </div>

          <div className="mt-3 overflow-x-auto">
            <table className="num-tabular w-full border-collapse text-center text-[11px]">
              <thead>
                <tr className="text-[10px] uppercase text-[#52625B]">
                  <th className="py-1.5 text-left">Exit Price Shock</th>
                  {horizonModels.map((h) => (
                    <th key={h.months} className="py-1.5">
                      {h.months} Mo ({h.months / 12}Y)
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {priceShocks.map((shockPct) => {
                  const shockedPricePaise = Math.round(
                    candidate.agreementPricePaise * (1 + shockPct / 100)
                  );
                  return (
                    <tr key={shockPct} className="border-t border-[#111815]/10">
                      <td className="py-2 text-left font-semibold text-[#111815]">
                        {shockPct >= 0 ? `+${shockPct}%` : `${shockPct}%`} ({fmtCr(shockedPricePaise)})
                      </td>
                      {horizonModels.map(({ months }) => {
                        const sim = runAuditableFinanceModel({
                          startDateIso: "2026-12-19",
                          costs: candidate.costs,
                          financing: {
                            mode:
                              candidate.property.assetClass === "Agriculture Land"
                                ? "all_cash"
                                : financingMode,
                            loanPrincipalPaise:
                              financingMode === "all_cash"
                                ? 0
                                : Math.round(candidate.agreementPricePaise * (loanLtvPct / 100)),
                            nominalAnnualRatePct: annualInterestPct,
                            tenureMonths,
                            possessionMonth: 12,
                            leaseCommencementMonth: 14,
                            monthlyGrossRentPaise: 0,
                            vacancyPct: 10,
                          },
                          horizonMonths: months,
                          projectedAnnualAppreciationPct: 0,
                          overrideSalePricePaise: shockedPricePaise,
                        });
                        const profit = sim.exitSummary.netProfitPaise;
                        const isLoss = profit < 0;
                        return (
                          <td key={months} className="p-1">
                            <div
                              className={`rounded-lg border px-2 py-1.5 font-bold ${
                                isLoss
                                  ? "border-rose-300 bg-rose-50 text-rose-800"
                                  : "border-emerald-300 bg-emerald-50 text-emerald-900"
                              }`}
                            >
                              {isLoss ? "LOSS " : "+"}
                              {fmtLakh(profit)}
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* 6. Locality Liquidity, Commute, Seasonal AQI & Livability Comparison */}
        <section className="min-w-0 rounded-2xl border border-[#111815]/12 bg-white p-4 sm:p-5">
          <div>
            <h4 className="text-sm font-bold text-[#111815]">
              6. Locality Liquidity, Air Quality, Green Cover &amp; Livability
            </h4>
            <p className="text-[11px] text-[#52625B]">
              {candidate.valuation.environment.aqiCaveat}
            </p>
          </div>

          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-[11px]">
              <thead>
                <tr className="border-b border-[#111815]/10 text-[10px] uppercase text-[#52625B]">
                  <th className="py-2 pr-2">Project</th>
                  <th className="py-2 pr-2">Days to Sell</th>
                  <th className="py-2 pr-2">CPCB Station (Dist)</th>
                  <th className="py-2 pr-2">Homes/Lift</th>
                  <th className="py-2">Usable Ratio</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#111815]/10">
                {comparableCandidates.slice(0, 4).map((c) => (
                  <tr key={c.property.slug}>
                    <td className="py-2 pr-2 font-semibold text-[#111815]">
                      {c.property.title.split("—")[0].trim()}
                    </td>
                    <td className="py-2 pr-2">{c.valuation.environment.estimatedDaysToSell}</td>
                    <td className="py-2 pr-2">
                      {c.valuation.environment.cpcbStationName.split("&")[0].trim()} (~
                      {c.valuation.environment.cpcbStationDistanceKm} km)
                    </td>
                    <td className="py-2 pr-2">{c.valuation.environment.homesPerLift}</td>
                    <td className="py-2">{c.valuation.environment.usableAreaRatio}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-3 grid gap-2 rounded-xl border border-[#111815]/10 bg-[#F9F8F5] p-3 text-[11px] sm:grid-cols-2">
            <div>
              <strong className="text-[#111815]">Green Cover (Radius &amp; Caveat):</strong>{" "}
              <span className="text-[#4A5A53]">
                {candidate.valuation.environment.vegetationNotes}
              </span>
            </div>
            <div>
              <strong className="text-[#111815]">Flood, Noise &amp; CAM:</strong>{" "}
              <span className="text-[#4A5A53]">
                {candidate.valuation.environment.floodExposure}{" "}
                {candidate.valuation.environment.maintenanceBurdenNote}
              </span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
