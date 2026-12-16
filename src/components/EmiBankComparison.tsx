"use client";

import { useEffect, useMemo, useState } from "react";
import { Landmark, Info, CheckCircle2 } from "lucide-react";
import { formatInrCompact, formatInrFull } from "@/lib/format";
import type { AssetClass } from "@/lib/types";

type LoanCategory = "Plot" | "Residential" | "Commercial";

interface BankOffer {
  bank: string;
  productName: string;
  rates: Record<
    LoanCategory,
    { range: string; effectiveRate: number; maxLtv: number }
  >;
  processingNote: string;
}

const BANK_OFFERS: BankOffer[] = [
  {
    bank: "State Bank of India (SBI)",
    productName: "SBI Home / SBI Realty Plot Loan",
    rates: {
      Residential: { range: "7.25% – 7.95%", effectiveRate: 7.5, maxLtv: 80 },
      Plot: { range: "7.50% – 8.90%", effectiveRate: 8.1, maxLtv: 75 },
      Commercial: { range: "9.15% – 10.25%", effectiveRate: 9.45, maxLtv: 70 },
    },
    processingNote: "Repo-linked (RLLR); 5-yr construction window on plots",
  },
  {
    bank: "Punjab National Bank (PNB)",
    productName: "PNB Housing / Plot Finance",
    rates: {
      Residential: { range: "7.45% – 7.95%", effectiveRate: 7.7, maxLtv: 80 },
      Plot: { range: "7.85% – 9.25%", effectiveRate: 8.35, maxLtv: 75 },
      Commercial: { range: "9.25% – 10.40%", effectiveRate: 9.65, maxLtv: 70 },
    },
    processingNote: "Accepted on Maxpine / Anugrah / Authority layouts",
  },
  {
    bank: "Kotak Mahindra Bank",
    productName: "Kotak Home & Land Finance",
    rates: {
      Residential: { range: "7.60% – 8.65%", effectiveRate: 7.85, maxLtv: 80 },
      Plot: { range: "7.75% – 8.90%", effectiveRate: 8.25, maxLtv: 75 },
      Commercial: { range: "9.10% – 10.30%", effectiveRate: 9.5, maxLtv: 70 },
    },
    processingNote: "Low spread for 750+ CIBIL prime applicants",
  },
  {
    bank: "HDFC Bank",
    productName: "HDFC Home / Plot Purchase Loan",
    rates: {
      Residential: { range: "8.20% – 8.75%", effectiveRate: 8.35, maxLtv: 80 },
      Plot: { range: "8.35% – 9.00%", effectiveRate: 8.6, maxLtv: 75 },
      Commercial: { range: "9.20% – 10.50%", effectiveRate: 9.6, maxLtv: 70 },
    },
    processingNote: "Direct builder & UP-RERA APF fast-track",
  },
  {
    bank: "ICICI Bank",
    productName: "ICICI Home & Land Loan",
    rates: {
      Residential: { range: "8.00% – 8.75%", effectiveRate: 8.4, maxLtv: 80 },
      Plot: { range: "8.40% – 9.10%", effectiveRate: 8.7, maxLtv: 75 },
      Commercial: { range: "9.30% – 10.60%", effectiveRate: 9.75, maxLtv: 70 },
    },
    processingNote: "Digital sanction in 48 hrs for salaried/HNIs",
  },
  {
    bank: "Axis Bank",
    productName: "Axis Floating Home / Plot Loan",
    rates: {
      Residential: { range: "8.00% – 9.10%", effectiveRate: 8.5, maxLtv: 80 },
      Plot: { range: "8.25% – 9.50%", effectiveRate: 8.8, maxLtv: 75 },
      Commercial: { range: "9.35% – 10.75%", effectiveRate: 9.85, maxLtv: 70 },
    },
    processingNote: "Flexible step-up / lease-rental discounting",
  },
];

function computeMonthlyEmi(principal: number, annualRatePct: number, years: number): number {
  const r = annualRatePct / 12 / 100;
  const n = years * 12;
  if (r <= 0 || n <= 0) return Math.round(principal / Math.max(1, n));
  const factor = Math.pow(1 + r, n);
  return Math.round((principal * r * factor) / (factor - 1));
}

function defaultCategoryFromAsset(assetClass?: AssetClass): LoanCategory {
  if (assetClass === "Residential") return "Residential";
  if (assetClass === "Commercial" || assetClass === "Warehouse") return "Commercial";
  return "Plot";
}

interface EmiBankComparisonProps {
  defaultPriceInr?: number;
  assetClass?: AssetClass;
  rentalYieldPct?: number;
}

export function EmiBankComparison({
  defaultPriceInr = 4_500_000,
  assetClass,
  rentalYieldPct = 4.5,
}: EmiBankComparisonProps) {
  const [propertyPrice, setPropertyPrice] = useState<number>(
    Math.max(4_500_000, defaultPriceInr)
  );
  const maxPropertyPrice = Math.max(50_000_000, propertyPrice);

  useEffect(() => {
    if (!assetClass) return;
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<{ priceInr?: number }>).detail;
      if (detail?.priceInr && Number.isFinite(detail.priceInr)) {
        setPropertyPrice(Math.max(4_500_000, detail.priceInr));
      }
    };
    window.addEventListener("valera:select-ticket", handler);
    return () => window.removeEventListener("valera:select-ticket", handler);
  }, [assetClass]);
  const [category, setCategory] = useState<LoanCategory>(
    defaultCategoryFromAsset(assetClass)
  );
  const [downPaymentPct, setDownPaymentPct] = useState<number>(
    category === "Plot" ? 25 : category === "Commercial" ? 30 : 20
  );
  const [tenureYears, setTenureYears] = useState<number>(15);
  const [selectedBankName, setSelectedBankName] = useState<string>(
    BANK_OFFERS[0].bank
  );

  const maxLtv = category === "Residential" ? 80 : category === "Plot" ? 75 : 70;
  const minDownPct = 100 - maxLtv;
  const effectiveDownPct = Math.max(minDownPct, downPaymentPct);
  const downPaymentInr = Math.round((propertyPrice * effectiveDownPct) / 100);
  const loanAmountInr = propertyPrice - downPaymentInr;

  const estimatedMonthlyRent = Math.round(
    (propertyPrice * (rentalYieldPct / 100)) / 12
  );

  const rows = useMemo(() => {
    return BANK_OFFERS.map((offer) => {
      const cfg = offer.rates[category];
      const emi = computeMonthlyEmi(loanAmountInr, cfg.effectiveRate, tenureYears);
      const totalPayable = emi * tenureYears * 12;
      const totalInterest = Math.max(0, totalPayable - loanAmountInr);
      const rentCoveragePct =
        emi > 0 && estimatedMonthlyRent > 0
          ? Math.min(100, Math.round((estimatedMonthlyRent / emi) * 100))
          : 0;
      return {
        ...offer,
        range: cfg.range,
        effectiveRate: cfg.effectiveRate,
        maxLtv: cfg.maxLtv,
        emi,
        totalPayable,
        totalInterest,
        rentCoveragePct,
      };
    });
  }, [category, loanAmountInr, tenureYears, estimatedMonthlyRent]);

  const activeBank =
    rows.find((r) => r.bank === selectedBankName) ?? rows[0];
  const principalPct =
    activeBank.totalPayable > 0
      ? Math.round((loanAmountInr / activeBank.totalPayable) * 100)
      : 100;
  const netMonthlyOutflow = Math.max(0, activeBank.emi - estimatedMonthlyRent);

  return (
    <div className="valera-surface rounded-3xl p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#E6CA82]">
            <Landmark className="h-3.5 w-3.5" />
            Bank Financing &amp; EMI Intelligence
          </span>
          <h3 className="font-display mt-0.5 text-2xl font-semibold text-white">
            Compare Plot, Residential &amp; Commercial Bank EMIs
          </h3>
          <p className="mt-0.5 text-xs text-zinc-400">
            Minimum plot size 100 sq.yd • Minimum entry ₹45 Lakhs • LTV norms vary by
            asset type.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 rounded-full border border-white/10 bg-[#050A08] p-1 text-xs font-semibold">
          {(
            [
              ["Plot", "Plot / Land (75% LTV)"],
              ["Residential", "Residential (80% LTV)"],
              ["Commercial", "Commercial (70% LTV)"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setCategory(key);
                setDownPaymentPct(key === "Residential" ? 20 : key === "Plot" ? 25 : 30);
              }}
              className={`rounded-full px-3.5 py-1.5 transition ${
                category === key
                  ? "bg-emerald-500 text-zinc-950"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Controls */}
      <div className="mt-5 grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-[#050A08] p-4">
          <div className="mb-1.5 flex justify-between text-xs">
            <span className="text-zinc-400">Asset Value (Min ₹45 L)</span>
            <span className="num-tabular font-bold text-white">
              {formatInrCompact(propertyPrice)}
            </span>
          </div>
          <input
            type="range"
            min={4_500_000}
            max={maxPropertyPrice}
            step={250_000}
            value={propertyPrice}
            onChange={(e) => setPropertyPrice(Number(e.target.value))}
            className="w-full accent-emerald-500"
          />
          <div className="mt-1 flex justify-between text-[10px] text-zinc-500">
            <span>₹45 L (100 sq.yd base)</span>
            <span>{formatInrCompact(maxPropertyPrice)}</span>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#050A08] p-4">
          <div className="mb-1.5 flex justify-between text-xs">
            <span className="text-zinc-400">Down Payment ({effectiveDownPct}%)</span>
            <span className="num-tabular font-bold text-[#E6CA82]">
              {formatInrCompact(downPaymentInr)}
            </span>
          </div>
          <input
            type="range"
            min={minDownPct}
            max={60}
            step={5}
            value={effectiveDownPct}
            onChange={(e) => setDownPaymentPct(Number(e.target.value))}
            className="w-full accent-[#D9B664]"
          />
          <div className="mt-1 flex justify-between text-[10px] text-zinc-500">
            <span>Loan: {formatInrCompact(loanAmountInr)}</span>
            <span>Max {maxLtv}% LTV</span>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#050A08] p-4">
          <div className="mb-1.5 flex justify-between text-xs">
            <span className="text-zinc-400">Loan Tenure</span>
            <span className="num-tabular font-bold text-white">
              {tenureYears} Years
            </span>
          </div>
          <input
            type="range"
            min={5}
            max={25}
            step={1}
            value={tenureYears}
            onChange={(e) => setTenureYears(Number(e.target.value))}
            className="w-full accent-emerald-500"
          />
          <div className="mt-1 flex justify-between text-[10px] text-zinc-500">
            <span>5 Yrs</span>
            <span>25 Yrs</span>
          </div>
        </div>
      </div>

      {/* Bank-by-Bank EMI Table */}
      <div className="mt-5 overflow-x-auto rounded-2xl border border-white/10 bg-[#050A08]">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-white/10 text-[10px] uppercase tracking-wider text-zinc-400">
            <tr>
              <th className="px-4 py-3.5">Bank / Lender</th>
              <th className="px-4 py-3.5">{category} Rate Band</th>
              <th className="px-4 py-3.5">Calc. Rate</th>
              <th className="px-4 py-3.5">Monthly EMI</th>
              <th className="px-4 py-3.5">Total Interest</th>
              <th className="px-4 py-3.5">Rent Offset / Note</th>
            </tr>
          </thead>
          <tbody className="num-tabular divide-y divide-white/5">
            {rows.map((r, idx) => {
              const isSelected = r.bank === activeBank.bank;
              return (
                <tr
                  key={r.bank}
                  onClick={() => setSelectedBankName(r.bank)}
                  className={`cursor-pointer transition ${
                    isSelected
                      ? "bg-emerald-500/[0.08]"
                      : "hover:bg-white/[0.02]"
                  }`}
                >
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2 font-bold text-white">
                      {idx === 0 && (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      )}
                      {r.bank}
                      {idx === 0 && (
                        <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[9px] font-bold uppercase text-emerald-300">
                          Lowest Rate
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-zinc-400">{r.productName}</div>
                  </td>
                  <td className="px-4 py-3.5 font-semibold text-zinc-300">
                    {r.range}
                  </td>
                  <td className="px-4 py-3.5 font-bold text-emerald-400">
                    {r.effectiveRate.toFixed(2)}%
                  </td>
                  <td className="px-4 py-3.5 text-sm font-bold text-[#E6CA82]">
                    {formatInrFull(r.emi)}/mo
                  </td>
                  <td className="px-4 py-3.5 text-zinc-300">
                    {formatInrCompact(r.totalInterest)}
                  </td>
                  <td className="px-4 py-3.5">
                    {rentalYieldPct > 0 && r.rentCoveragePct > 0 ? (
                      <span className="inline-block rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                        Rent covers ~{r.rentCoveragePct}% of EMI
                      </span>
                    ) : (
                      <span className="text-[11px] text-zinc-400">
                        {r.processingNote}
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Selected Lender Amortization & Net Cashflow Bar */}
      <div className="num-tabular mt-4 rounded-2xl border border-white/10 bg-[#050A08] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-bold text-white">
            {activeBank.bank} — Principal vs Interest Breakdown ({tenureYears} Yrs)
          </span>
          <span className="text-zinc-400">
            Total Outflow:{" "}
            <strong className="text-white">
              {formatInrCompact(activeBank.totalPayable)}
            </strong>{" "}
            • Net Monthly after Rent:{" "}
            <strong className="text-emerald-400">
              {formatInrFull(netMonthlyOutflow)}/mo
            </strong>
          </span>
        </div>
        <div className="mt-2.5 flex h-2.5 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full bg-emerald-500"
            style={{ width: `${principalPct}%` }}
            title={`Principal: ${principalPct}%`}
          />
          <div
            className="h-full bg-[#D9B664]"
            style={{ width: `${100 - principalPct}%` }}
            title={`Interest: ${100 - principalPct}%`}
          />
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Loan Principal: {formatInrCompact(loanAmountInr)} ({principalPct}%)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#D9B664]" />
            Total Interest: {formatInrCompact(activeBank.totalInterest)} (
            {100 - principalPct}%)
          </span>
          <span>
            Est. Down Payment + 7% Stamp:{" "}
            <strong className="text-[#E6CA82]">
              {formatInrCompact(downPaymentInr + Math.round(propertyPrice * 0.07))}
            </strong>
          </span>
        </div>
      </div>

      {/* Explicit Data Source Attribution */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-400">
        <span className="inline-flex items-center gap-1.5">
          <Info className="h-3.5 w-3.5 text-[#E6CA82]" />
          <strong className="text-zinc-200">Data Source:</strong> SBI Realty, PNB
          RLLR, Kotak Mahindra, HDFC, ICICI &amp; Axis Bank published floating rate
          bands (BankBazaar / Paisabazaar / LiveMint benchmarks; 750+ CIBIL baseline).
        </span>
        <span className="text-zinc-500">
          Plot loans require construction within 3–5 yrs per bank norms.
        </span>
      </div>
    </div>
  );
}
