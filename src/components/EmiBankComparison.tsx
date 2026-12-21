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
    productName: "SBI Home / Realty Plot Loan",
    rates: {
      Residential: { range: "7.25% – 7.95%", effectiveRate: 7.5, maxLtv: 80 },
      Plot: { range: "7.50% – 8.90%", effectiveRate: 8.1, maxLtv: 75 },
      Commercial: { range: "9.15% – 10.25%", effectiveRate: 9.45, maxLtv: 70 },
    },
    processingNote: "Repo-linked (RLLR); 5-yr construction window on plots",
  },
  {
    bank: "Punjab National Bank (PNB)",
    productName: "PNB Housing & Plot Finance",
    rates: {
      Residential: { range: "7.45% – 7.95%", effectiveRate: 7.7, maxLtv: 80 },
      Plot: { range: "7.85% – 9.25%", effectiveRate: 8.35, maxLtv: 75 },
      Commercial: { range: "9.25% – 10.40%", effectiveRate: 9.65, maxLtv: 70 },
    },
    processingNote: "Accepted on Authority & approved plotted townships",
  },
  {
    bank: "Kotak Mahindra Bank",
    productName: "Kotak Prime Home & Land",
    rates: {
      Residential: { range: "7.60% – 8.65%", effectiveRate: 7.85, maxLtv: 80 },
      Plot: { range: "7.75% – 8.90%", effectiveRate: 8.25, maxLtv: 75 },
      Commercial: { range: "9.10% – 10.30%", effectiveRate: 9.5, maxLtv: 70 },
    },
    processingNote: "Preferred spread for 750+ CIBIL prime applicants",
  },
  {
    bank: "HDFC Bank",
    productName: "HDFC Home & Plot Finance",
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
    processingNote: "Priority digital sanction for HNI & NRI profiles",
  },
  {
    bank: "Axis Bank",
    productName: "Axis Floating Realty Loan",
    rates: {
      Residential: { range: "8.00% – 9.10%", effectiveRate: 8.5, maxLtv: 80 },
      Plot: { range: "8.25% – 9.50%", effectiveRate: 8.8, maxLtv: 75 },
      Commercial: { range: "9.35% – 10.75%", effectiveRate: 9.85, maxLtv: 70 },
    },
    processingNote: "Step-up & lease-rental discounting options",
  },
];

function computeMonthlyEmi(
  principal: number,
  annualRatePct: number,
  years: number
): number {
  const r = annualRatePct / 12 / 100;
  const n = years * 12;
  if (r <= 0 || n <= 0) return Math.round(principal / Math.max(1, n));
  const factor = Math.pow(1 + r, n);
  return Math.round((principal * r * factor) / (factor - 1));
}

function defaultCategoryFromAsset(assetClass?: AssetClass): LoanCategory {
  if (assetClass === "Residential") return "Residential";
  if (assetClass === "Commercial" || assetClass === "Warehouse")
    return "Commercial";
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
    const handler = (e: Event) => {
      const detail = (
        e as CustomEvent<{ priceInr?: number; assetClass?: AssetClass }>
      ).detail;
      if (detail?.priceInr && Number.isFinite(detail.priceInr)) {
        setPropertyPrice(Math.max(4_500_000, detail.priceInr));
      }
      if (detail?.assetClass) {
        const nextCat = defaultCategoryFromAsset(detail.assetClass);
        setCategory(nextCat);
        setDownPaymentPct(
          nextCat === "Residential" ? 20 : nextCat === "Plot" ? 25 : 30
        );
      }
    };
    window.addEventListener("valera:select-ticket", handler);
    return () => window.removeEventListener("valera:select-ticket", handler);
  }, []);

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

  const activeBank = rows.find((r) => r.bank === selectedBankName) ?? rows[0];
  const principalPct =
    activeBank.totalPayable > 0
      ? Math.round((loanAmountInr / activeBank.totalPayable) * 100)
      : 100;
  const netMonthlyOutflow = Math.max(0, activeBank.emi - estimatedMonthlyRent);

  return (
    <div className="valera-surface rounded-3xl p-6 sm:p-8">
      {/* Calm Header + Asset Category Selector */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#8B7350]/20 pb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#8B7350]">
            <Landmark className="h-3.5 w-3.5" />
            Private Bank Financing &amp; EMI Desk
          </span>
          <h3 className="font-display mt-1 text-2xl font-semibold text-white sm:text-3xl">
            Compare Bank EMI &amp; Net Monthly Outflow
          </h3>
          <p className="mt-0.5 text-xs text-[#6C625B] [[data-theme=dark]_&]:text-[#D8CFC3]">
            Clean floating-rate comparison across India&apos;s leading lenders (min 100 sq.yd / ₹45 L entry).
          </p>
        </div>

        <div className="flex flex-wrap gap-1 rounded-full border border-[#8B7350]/25 bg-[#F7F3EA] p-1 text-xs font-semibold [[data-theme=dark]_&]:bg-[#230811]">
          {(
            [
              ["Plot", "Plot (75% LTV)"],
              ["Residential", "Residential (80% LTV)"],
              ["Commercial", "Commercial (70% LTV)"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setCategory(key);
                setDownPaymentPct(
                  key === "Residential" ? 20 : key === "Plot" ? 25 : 30
                );
              }}
              className={`rounded-full px-3.5 py-1.5 transition ${
                category === key
                  ? "bg-[#310D19] !text-[#E2C188]"
                  : "text-[#6C625B] hover:text-[#211D1A] [[data-theme=dark]_&]:text-[#D8CFC3]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* 3 Simple Sliders */}
      <div className="mt-5 grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-[#8B7350]/20 bg-[#F7F3EA] p-4 [[data-theme=dark]_&]:bg-[#230811]">
          <div className="mb-1.5 flex justify-between text-xs">
            <span className="text-[#6C625B] [[data-theme=dark]_&]:text-[#D8CFC3]">
              Property Value
            </span>
            <strong className="num-tabular text-[#310D19] [[data-theme=dark]_&]:text-[#E2C188]">
              {formatInrCompact(propertyPrice)}
            </strong>
          </div>
          <input
            type="range"
            min={4_500_000}
            max={maxPropertyPrice}
            step={250_000}
            value={propertyPrice}
            onChange={(e) => setPropertyPrice(Number(e.target.value))}
            className="w-full accent-[#310D19] [[data-theme=dark]_&]:accent-[#E2C188]"
          />
          <div className="mt-1 flex justify-between text-[10px] text-[#6C625B] [[data-theme=dark]_&]:text-[#D8CFC3]">
            <span>₹45 L</span>
            <span>{formatInrCompact(maxPropertyPrice)}</span>
          </div>
        </div>

        <div className="rounded-2xl border border-[#8B7350]/20 bg-[#F7F3EA] p-4 [[data-theme=dark]_&]:bg-[#230811]">
          <div className="mb-1.5 flex justify-between text-xs">
            <span className="text-[#6C625B] [[data-theme=dark]_&]:text-[#D8CFC3]">
              Down Payment ({effectiveDownPct}%)
            </span>
            <strong className="num-tabular text-[#310D19] [[data-theme=dark]_&]:text-[#E2C188]">
              {formatInrCompact(downPaymentInr)}
            </strong>
          </div>
          <input
            type="range"
            min={minDownPct}
            max={60}
            step={5}
            value={effectiveDownPct}
            onChange={(e) => setDownPaymentPct(Number(e.target.value))}
            className="w-full accent-[#B99A61]"
          />
          <div className="mt-1 flex justify-between text-[10px] text-[#6C625B] [[data-theme=dark]_&]:text-[#D8CFC3]">
            <span>Loan: {formatInrCompact(loanAmountInr)}</span>
            <span>Max {maxLtv}% LTV</span>
          </div>
        </div>

        <div className="rounded-2xl border border-[#8B7350]/20 bg-[#F7F3EA] p-4 [[data-theme=dark]_&]:bg-[#230811]">
          <div className="mb-1.5 flex justify-between text-xs">
            <span className="text-[#6C625B] [[data-theme=dark]_&]:text-[#D8CFC3]">
              Loan Tenure
            </span>
            <strong className="num-tabular text-[#211D1A] [[data-theme=dark]_&]:text-[#FCFAF6]">
              {tenureYears} Years
            </strong>
          </div>
          <input
            type="range"
            min={5}
            max={25}
            step={1}
            value={tenureYears}
            onChange={(e) => setTenureYears(Number(e.target.value))}
            className="w-full accent-[#310D19] [[data-theme=dark]_&]:accent-[#E2C188]"
          />
          <div className="mt-1 flex justify-between text-[10px] text-[#6C625B] [[data-theme=dark]_&]:text-[#D8CFC3]">
            <span>5 Yrs</span>
            <span>25 Yrs</span>
          </div>
        </div>
      </div>

      {/* Executive EMI Summary Strip */}
      <div className="num-tabular mt-5 rounded-2xl border border-[#8B7350]/20 bg-[#F7F3EA] p-4 [[data-theme=dark]_&]:bg-[#230811]">
        <div className="grid gap-3 sm:grid-cols-4 sm:items-center">
          <div>
            <span className="block text-[10px] font-bold uppercase tracking-wider text-[#8B7350] [[data-theme=dark]_&]:text-[#E2C188]">
              Selected Lender
            </span>
            <strong className="text-sm font-bold text-[#211D1A] [[data-theme=dark]_&]:text-[#FCFAF6]">
              {activeBank.bank}
            </strong>
          </div>
          <div>
            <span className="block text-[10px] uppercase text-[#6C625B] [[data-theme=dark]_&]:text-[#D8CFC3]">
              Monthly EMI
            </span>
            <strong className="font-display text-xl font-bold text-[#310D19] [[data-theme=dark]_&]:text-[#E2C188]">
              {formatInrFull(activeBank.emi)}/mo
            </strong>
          </div>
          <div>
            <span className="block text-[10px] uppercase text-[#6C625B] [[data-theme=dark]_&]:text-[#D8CFC3]">
              Net After Rent
            </span>
            <strong className="font-display text-xl font-bold text-[#17634B] [[data-theme=dark]_&]:text-[#FCFAF6]">
              {formatInrFull(netMonthlyOutflow)}/mo
            </strong>
          </div>
          <div>
            <span className="block text-[10px] uppercase text-[#6C625B] [[data-theme=dark]_&]:text-[#D8CFC3]">
              Principal vs Interest ({tenureYears}Y)
            </span>
            <div className="mt-1.5 flex h-2 w-full overflow-hidden rounded-full bg-[#8B7350]/20">
              <div
                className="h-full bg-[#310D19] [[data-theme=dark]_&]:bg-[#E2C188]"
                style={{ width: `${principalPct}%` }}
              />
              <div
                className="h-full bg-[#B99A61] [[data-theme=dark]_&]:bg-[#8B7350]"
                style={{ width: `${100 - principalPct}%` }}
              />
            </div>
            <span className="mt-1 block text-[10px] text-[#6C625B] [[data-theme=dark]_&]:text-[#D8CFC3]">
              {principalPct}% Principal • {100 - principalPct}% Interest
            </span>
          </div>
        </div>
      </div>

      {/* Mobile Clean Cards */}
      <div className="mt-4 grid gap-3 md:hidden">
        {rows.map((r, idx) => (
          <div
            key={r.bank}
            onClick={() => setSelectedBankName(r.bank)}
            className={`num-tabular rounded-2xl border p-4 ${
              r.bank === activeBank.bank
                ? "border-[#B99A61] bg-[#F7F3EA] [[data-theme=dark]_&]:bg-[#310D19]"
                : "border-[#8B7350]/20 bg-[#FCFAF6] [[data-theme=dark]_&]:bg-[#230811]"
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="text-sm font-bold text-[#211D1A] [[data-theme=dark]_&]:text-[#FCFAF6]">
                {r.bank}
                {idx === 0 && (
                  <span className="ml-2 text-[10px] font-bold text-[#17634B] [[data-theme=dark]_&]:text-[#E2C188]">
                    Lowest Rate
                  </span>
                )}
              </div>
              <span className="text-xs font-bold text-[#310D19] [[data-theme=dark]_&]:text-[#E2C188]">
                {r.effectiveRate.toFixed(2)}%
              </span>
            </div>
            <div className="mt-2 flex justify-between text-xs text-[#6C625B] [[data-theme=dark]_&]:text-[#D8CFC3]">
              <span>EMI: {formatInrFull(r.emi)}</span>
              <span>Interest: {formatInrCompact(r.totalInterest)}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Clean Desktop Comparison Table */}
      <div className="mt-5 hidden overflow-x-auto rounded-2xl border border-[#8B7350]/20 bg-[#FCFAF6] md:block [[data-theme=dark]_&]:bg-[#230811]">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#8B7350]/20 text-[10px] uppercase tracking-wider text-[#8B7350] [[data-theme=dark]_&]:text-[#E2C188]">
            <tr>
              <th className="px-4 py-3">Bank / Lender</th>
              <th className="px-4 py-3">Rate ({category})</th>
              <th className="px-4 py-3">Monthly EMI</th>
              <th className="px-4 py-3">Total Interest</th>
              <th className="px-4 py-3">Rent Offset / Terms</th>
            </tr>
          </thead>
          <tbody className="num-tabular divide-y divide-[#8B7350]/15">
            {rows.map((r, idx) => {
              const isSelected = r.bank === activeBank.bank;
              return (
                <tr
                  key={r.bank}
                  onClick={() => setSelectedBankName(r.bank)}
                  className={`cursor-pointer transition ${
                    isSelected
                      ? "bg-[#B99A61]/15"
                      : "hover:bg-[#8B7350]/5"
                  }`}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2 font-bold text-[#211D1A] [[data-theme=dark]_&]:text-[#FCFAF6]">
                      {idx === 0 && (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#17634B] [[data-theme=dark]_&]:text-[#E2C188]" />
                      )}
                      {r.bank}
                      {idx === 0 && (
                        <span className="rounded-full bg-[#17634B]/15 px-2 py-0.5 text-[9px] font-bold uppercase text-[#17634B] [[data-theme=dark]_&]:bg-[#E2C188]/20 [[data-theme=dark]_&]:text-[#E2C188]">
                          Lowest
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 font-semibold text-[#17634B] [[data-theme=dark]_&]:text-[#E2C188]">
                    {r.effectiveRate.toFixed(2)}%{" "}
                    <span className="font-normal text-[#6C625B] [[data-theme=dark]_&]:text-[#D8CFC3]">
                      ({r.range})
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm font-bold text-[#310D19] [[data-theme=dark]_&]:text-[#FCFAF6]">
                    {formatInrFull(r.emi)}/mo
                  </td>
                  <td className="px-4 py-3 text-[#6C625B] [[data-theme=dark]_&]:text-[#D8CFC3]">
                    {formatInrCompact(r.totalInterest)}
                  </td>
                  <td className="px-4 py-3 text-[11px] text-[#6C625B] [[data-theme=dark]_&]:text-[#D8CFC3]">
                    {rentalYieldPct > 0 && r.rentCoveragePct > 0
                      ? `Rent offsets ~${r.rentCoveragePct}% of EMI`
                      : r.processingNote}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#6C625B] [[data-theme=dark]_&]:text-[#D8CFC3]">
        <span className="inline-flex items-center gap-1.5">
          <Info className="h-3.5 w-3.5 text-[#8B7350] [[data-theme=dark]_&]:text-[#E2C188]" />
          Source: SBI, PNB, Kotak, HDFC, ICICI &amp; Axis Bank published floating rate bands (750+ CIBIL baseline).
        </span>
      </div>
    </div>
  );
}
