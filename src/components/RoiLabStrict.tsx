"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  BookmarkCheck,
  Check,
  Download,
  Printer,
  Share2,
} from "lucide-react";
import { formatInrCompact, formatInrFull } from "@/lib/format";
import {
  evaluateStrictRoiContract,
  type ProvenanceTag,
  type StrictRoiInputs,
} from "@/lib/roiLabStrict";
import type { Property } from "@/lib/types";
import { VisitOrInterestForm } from "./VisitOrInterestForm";

interface SavedScenarioPayload {
  shareToken: string;
  propertySlug: string;
  propertyTitle: string;
  snapshotAskingPriceInr: number | null;
  currentPropertyPriceInr: number | null;
  currentPublishStatus: string | null;
  priceChangedSinceSave: boolean;
  inputs: StrictRoiInputs;
}

const PROVENANCE_BADGE: Record<ProvenanceTag, { label: string; cls: string }> = {
  documented: {
    label: "Documented",
    cls: "border-[#17634B]/35 bg-[#17634B]/10 text-[#17634B]",
  },
  seller_quoted: {
    label: "Seller quoted",
    cls: "border-[#8C5A10]/35 bg-[#8C5A10]/10 text-[#8C5A10]",
  },
  buyer_entered: {
    label: "Buyer entered",
    cls: "border-[#172820]/25 bg-[#F7F3EA] text-[#172820]",
  },
  calculated: {
    label: "Calculated",
    cls: "border-[#947347]/45 bg-[#EFE8DA] text-[#745834]",
  },
  missing: {
    label: "Missing",
    cls: "border-[#9B2C2C]/40 bg-[#9B2C2C]/10 text-[#9B2C2C]",
  },
};

function mapAssetCategory(assetClass?: string): "Land" | "Commercial" | "Residential" {
  if (assetClass === "Commercial" || assetClass === "Warehouse") return "Commercial";
  if (assetClass === "Residential") return "Residential";
  return "Land";
}

export function RoiLabStrict({
  properties,
  initialSlug = "",
  initialToken = "",
}: {
  properties: Property[];
  initialSlug?: string;
  initialToken?: string;
}) {
  const initialProp = useMemo(
    () => properties.find((p) => p.slug === initialSlug) || null,
    [properties, initialSlug]
  );

  const [selectedSlug, setSelectedSlug] = useState<string>(initialProp?.slug || "custom-50l");
  const [purchasePriceInput, setPurchasePriceInput] = useState<string>(
    initialProp ? String(initialProp.minInvestmentInr) : "5000000"
  );
  const [entryCostsInput, setEntryCostsInput] = useState<string>(
    initialProp ? String(Math.round(initialProp.minInvestmentInr * 0.08)) : "400000"
  );
  const [holdingAnnualInput, setHoldingAnnualInput] = useState<string>("0");
  const [holdingExitInput, setHoldingExitInput] = useState<string>(
    initialProp ? "250000" : "200000"
  );
  const [fixedSellingInput, setFixedSellingInput] = useState<string>("0");
  const [sellingFeePctInput, setSellingFeePctInput] = useState<string>("0");
  const [holdingYearsInput, setHoldingYearsInput] = useState<string>("3");
  const [exitDelayMonthsInput, setExitDelayMonthsInput] = useState<string>("0");
  const [annualChangeInput, setAnnualChangeInput] = useState<string>("6.27");
  const [targetExitInput, setTargetExitInput] = useState<string>("6000000");
  const [annualRentNetInput, setAnnualRentNetInput] = useState<string>(
    initialProp && (initialProp.assetClass === "Commercial" || initialProp.assetClass === "Residential")
      ? String(Math.round((initialProp.minInvestmentInr * initialProp.rentalYieldPct) / 100))
      : "0"
  );
  const [useLoan, setUseLoan] = useState<boolean>(false);
  const [loanPrincipalInput, setLoanPrincipalInput] = useState<string>("0");
  const [loanRateInput, setLoanRateInput] = useState<string>("8.5");
  const [loanTenureInput, setLoanTenureInput] = useState<string>("15");
  const [missingCostChecked, setMissingCostChecked] = useState<boolean>(false);
  const [assumptionDate] = useState<string>("2026-12-19");

  const [savedBanner, setSavedBanner] = useState<SavedScenarioPayload | null>(null);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState<boolean>(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [showSchedule, setShowSchedule] = useState<boolean>(false);
  const [showVisitForm, setShowVisitForm] = useState<boolean>(false);

  const selectedProperty = useMemo(
    () => properties.find((p) => p.slug === selectedSlug) || null,
    [properties, selectedSlug]
  );

  // Hydrate saved scenario if token is provided
  useEffect(() => {
    if (!initialToken) return;
    let active = true;
    fetch(`/api/roi-scenarios?token=${encodeURIComponent(initialToken)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active || !data?.scenario) return;
        const sc = data.scenario as SavedScenarioPayload;
        setSavedBanner(sc);
        setSelectedSlug(sc.propertySlug || "custom-50l");
        const inp = sc.inputs;
        setPurchasePriceInput(inp.purchasePriceInr !== null ? String(inp.purchasePriceInr) : "");
        setEntryCostsInput(inp.entryCostsInr !== null ? String(inp.entryCostsInr) : "");
        setHoldingAnnualInput(String(inp.holdingCostsAnnualInr ?? 0));
        setHoldingExitInput(String(inp.holdingCostsAtExitInr ?? 0));
        setFixedSellingInput(String(inp.fixedSellingCostsInr ?? 0));
        setSellingFeePctInput(String(inp.sellingFeePct ?? 0));
        setHoldingYearsInput(String(inp.holdingYears ?? 3));
        setExitDelayMonthsInput(String(inp.exitDelayMonths ?? 0));
        setTargetExitInput(inp.targetExitPriceInr ? String(inp.targetExitPriceInr) : "");
        setAnnualChangeInput(inp.annualChangePct !== undefined ? String(inp.annualChangePct) : "0");
        setAnnualRentNetInput(String(inp.annualRentNetInr ?? 0));
        if ((inp.loanPrincipalInr || 0) > 0) {
          setUseLoan(true);
          setLoanPrincipalInput(String(inp.loanPrincipalInr));
          setLoanRateInput(String(inp.loanRateAnnualPct ?? 8.5));
          setLoanTenureInput(String(inp.loanTenureYears ?? 15));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [initialToken]);

  function applyPropertyPreset(slug: string) {
    setSelectedSlug(slug);
    setShareUrl(null);
    setSavedBanner(null);
    if (slug === "custom-50l") {
      setPurchasePriceInput("5000000");
      setEntryCostsInput("400000");
      setHoldingAnnualInput("0");
      setHoldingExitInput("200000");
      setFixedSellingInput("0");
      setSellingFeePctInput("0");
      setHoldingYearsInput("3");
      setTargetExitInput("6000000");
      setAnnualChangeInput("6.27");
      setAnnualRentNetInput("0");
      setUseLoan(false);
      setLoanPrincipalInput("0");
      return;
    }
    const found = properties.find((p) => p.slug === slug);
    if (!found) return;
    const price = found.minInvestmentInr;
    const entry = Math.round(price * 0.08);
    setPurchasePriceInput(String(price));
    setEntryCostsInput(String(entry));
    setHoldingAnnualInput(found.assetClass === "Plot" || found.assetClass === "Agriculture Land" ? "24000" : "60000");
    setHoldingExitInput("150000");
    setFixedSellingInput("0");
    setSellingFeePctInput("1");
    setHoldingYearsInput(String(Math.max(3, found.holdingPeriodYears || 3)));
    const years = Math.max(3, found.holdingPeriodYears || 3);
    const defaultPct = 0;
    setAnnualChangeInput(String(defaultPct));
    setTargetExitInput(String(Math.round(price * Math.pow(1 + defaultPct / 100, years))));
    setAnnualRentNetInput(
      found.assetClass === "Commercial" || found.assetClass === "Residential"
        ? String(Math.round((price * found.rentalYieldPct) / 100))
        : "0"
    );
    setUseLoan(false);
    setLoanPrincipalInput("0");
  }

  function handleTargetExitChange(nextVal: string) {
    setTargetExitInput(nextVal);
    const p = Number(purchasePriceInput);
    const y = Math.max(1, Number(holdingYearsInput) || 3);
    const target = Number(nextVal);
    if (Number.isFinite(p) && p > 0 && Number.isFinite(target) && target > 0) {
      const impliedPct = (Math.pow(target / p, 1 / y) - 1) * 100;
      setAnnualChangeInput(impliedPct.toFixed(2));
    }
  }

  function handleAnnualPctChange(nextPct: string) {
    setAnnualChangeInput(nextPct);
    const p = Number(purchasePriceInput);
    const y = Math.max(1, Number(holdingYearsInput) || 3);
    const pct = Number(nextPct);
    if (Number.isFinite(p) && p > 0 && Number.isFinite(pct)) {
      const impliedExit = Math.round(p * Math.pow(1 + pct / 100, y));
      setTargetExitInput(String(impliedExit));
    }
  }

  const parsedInputs: StrictRoiInputs = useMemo(() => {
    const purchasePriceInr =
      purchasePriceInput.trim() === "" ? null : Number(purchasePriceInput);
    const entryCostsInr =
      entryCostsInput.trim() === "" ? null : Number(entryCostsInput);
    const targetExitPriceInr =
      targetExitInput.trim() === "" ? null : Number(targetExitInput);
    const assetCategory = mapAssetCategory(selectedProperty?.assetClass);

    return {
      purchasePriceInr:
        purchasePriceInr !== null && Number.isFinite(purchasePriceInr)
          ? purchasePriceInr
          : null,
      entryCostsInr:
        entryCostsInr !== null && Number.isFinite(entryCostsInr) ? entryCostsInr : null,
      holdingCostsAnnualInr: Math.max(0, Number(holdingAnnualInput) || 0),
      holdingCostsAtExitInr: Math.max(0, Number(holdingExitInput) || 0),
      fixedSellingCostsInr: Math.max(0, Number(fixedSellingInput) || 0),
      sellingFeePct: Math.max(0, Number(sellingFeePctInput) || 0),
      holdingYears: Math.max(1, Math.round(Number(holdingYearsInput) || 3)),
      exitDelayMonths: Math.max(0, Math.round(Number(exitDelayMonthsInput) || 0)),
      targetExitPriceInr:
        targetExitPriceInr !== null && Number.isFinite(targetExitPriceInr)
          ? targetExitPriceInr
          : null,
      annualChangePct: Number.isFinite(Number(annualChangeInput))
        ? Number(annualChangeInput)
        : 0,
      annualRentNetInr: Math.max(0, Number(annualRentNetInput) || 0),
      loanPrincipalInr: useLoan ? Math.max(0, Number(loanPrincipalInput) || 0) : 0,
      loanRateAnnualPct: useLoan ? Math.max(0, Number(loanRateInput) || 0) : 0,
      loanTenureYears: useLoan ? Math.max(1, Math.round(Number(loanTenureInput) || 15)) : 15,
      assumptionDate,
      assetCategory,
      missingMaterialItems: missingCostChecked
        ? ["Unverified authority transfer fee / NOC stamp schedule pending"]
        : [],
    };
  }, [
    purchasePriceInput,
    entryCostsInput,
    holdingAnnualInput,
    holdingExitInput,
    fixedSellingInput,
    sellingFeePctInput,
    holdingYearsInput,
    exitDelayMonthsInput,
    targetExitInput,
    annualChangeInput,
    annualRentNetInput,
    useLoan,
    loanPrincipalInput,
    loanRateInput,
    loanTenureInput,
    assumptionDate,
    selectedProperty,
    missingCostChecked,
  ]);

  const result = useMemo(() => evaluateStrictRoiContract(parsedInputs), [parsedInputs]);

  async function handleSaveScenario() {
    if (saving) return;
    setSaveError(null);
    setSaving(true);
    try {
      const res = await fetch("/api/roi-scenarios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertySlug: selectedProperty?.slug || "",
          propertyTitle: selectedProperty?.title || "Custom ₹50L Land Model",
          snapshotAskingPriceInr: selectedProperty?.minInvestmentInr ?? parsedInputs.purchasePriceInr,
          inputs: parsedInputs,
          result,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSaveError(data.error || "Could not save scenario.");
        return;
      }
      const url = `${window.location.origin}/roi?token=${encodeURIComponent(data.shareToken)}`;
      setShareUrl(url);
      fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventName: "roi_run",
          propertySlug: selectedProperty?.slug || "custom",
          sourcePage: "roi-lab",
        }),
      }).catch(() => {});
    } catch {
      setSaveError("Network error while saving calculation.");
    } finally {
      setSaving(false);
    }
  }

  function exportJson() {
    const payload = {
      brand: "The House of Luxmi & Raadha",
      assumptionDate: result.assumptionDate,
      preTaxLabel: result.preTaxLabel,
      isHypothetical: result.isHypothetical,
      property: selectedProperty
        ? { slug: selectedProperty.slug, title: selectedProperty.title }
        : { slug: "custom", title: "Custom Land Model" },
      inputs: parsedInputs,
      result,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `luxmi-raadha-roi-${selectedSlug}.json`;
    a.click();
  }

  function exportCsv() {
    const rows = [
      ["Field", "Value (INR / %)", "Provenance", "Notes"],
      ["Assumption Date", result.assumptionDate, "documented", result.preTaxLabel],
      [
        "Cash Needed to Buy",
        String(result.cashNeededToBuyInr ?? "WITHHELD"),
        "calculated",
        "Purchase + entry costs minus loan draw",
      ],
      [
        "Cost to Hold (Selected Period)",
        String(result.costToHoldSelectedPeriodInr ?? "WITHHELD"),
        "calculated",
        "Holding dues + exit fees + loan interest",
      ],
      [
        "Sale Price Needed to Break Even",
        String(result.breakEvenGrossSalePriceInr ?? "WITHHELD"),
        "calculated",
        result.cagrPct !== null ? `${result.cagrPct}% p.a. required` : "Pending",
      ],
      [
        "Flat-Price Stress Verdict",
        result.flatStressTest?.verdictText || "WITHHELD",
        "calculated",
        "Exit at initial purchase price",
      ],
      ...result.components.map((c) => [
        c.label,
        String(c.amountInr ?? "MISSING"),
        c.provenance,
        c.note.replace(/,/g, ";"),
      ]),
    ];
    const csv = rows.map((r) => r.map((v) => `"${String(v)}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `luxmi-raadha-roi-${selectedSlug}.csv`;
    a.click();
  }

  return (
    <section aria-labelledby="roi-strict-heading" className="space-y-6">
      {/* Saved Link Price-Diff Warning */}
      {savedBanner && (
        <div
          role="status"
          className={`rounded-xl border p-4 text-xs ${
            savedBanner.priceChangedSinceSave
              ? "border-[#9B2C2C]/40 bg-[#9B2C2C]/8 text-[#172820]"
              : "border-[#17634B]/35 bg-[#FCFAF6] text-[#172820]"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-semibold">
                Loaded saved calculation ({savedBanner.shareToken})
              </span>
              {savedBanner.propertyTitle && (
                <span> — {savedBanner.propertyTitle}</span>
              )}
            </div>
            {savedBanner.priceChangedSinceSave &&
            savedBanner.snapshotAskingPriceInr !== null &&
            savedBanner.currentPropertyPriceInr !== null ? (
              <span className="font-semibold text-[#9B2C2C]">
                Price changed since saved: Saved at {formatInrFull(savedBanner.snapshotAskingPriceInr)} vs Current {formatInrFull(savedBanner.currentPropertyPriceInr)}
              </span>
            ) : (
              <span className="text-[#17634B]">Matches current listed entry price</span>
            )}
          </div>
        </div>
      )}

      {/* TOP SUMMARY STRIP: Cash needed, Cost to hold, Break-even sale price (Always First on Mobile) */}
      {result.isWithheld ? (
        <div
          role="alert"
          className="rounded-2xl border-2 border-[#9B2C2C]/45 bg-[#FCFAF6] p-6"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#9B2C2C]" />
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#9B2C2C]">
                Calculation Withheld — Missing Required Cost Inputs
              </h2>
              <p className="mt-1.5 text-sm text-[#172820]">{result.withholdReason}</p>
              <p className="mt-1 text-xs text-[#4C5851]">
                We never substitute ₹0 or guess missing statutory charges. Enter purchase price and entry costs, or clear pending verification flags once checked.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-[#172820]/15 bg-[#FCFAF6] p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4C5851]">
                1. Cash needed to buy
              </p>
              <span className="rounded-full border border-[#947347]/40 bg-[#EFE8DA] px-2 py-0.5 text-[10px] font-semibold text-[#745834]">
                Calculated
              </span>
            </div>
            <p
              data-testid="roi-cash-needed"
              className="num-tabular font-display mt-2 text-3xl font-semibold text-[#172820]"
            >
              {formatInrFull(result.cashNeededToBuyInr || 0)}
            </p>
            <p className="mt-1 text-xs text-[#4C5851]">
              {useLoan && Number(loanPrincipalInput) > 0
                ? `Net of ${formatInrCompact(Number(loanPrincipalInput))} loan draw`
                : "All-cash purchase + stamp, registration & entry fees"}
            </p>
          </div>

          <div className="rounded-2xl border border-[#172820]/15 bg-[#FCFAF6] p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4C5851]">
                2. Cost to hold ({parsedInputs.holdingYears} yrs)
              </p>
              <span className="rounded-full border border-[#947347]/40 bg-[#EFE8DA] px-2 py-0.5 text-[10px] font-semibold text-[#745834]">
                {result.preTaxLabel}
              </span>
            </div>
            <p
              data-testid="roi-hold-cost"
              className="num-tabular font-display mt-2 text-3xl font-semibold text-[#172820]"
            >
              {formatInrFull(result.costToHoldSelectedPeriodInr || 0)}
            </p>
            <p className="mt-1 text-xs text-[#4C5851]">
              Includes recurring upkeep, exit dues, and selling costs
            </p>
          </div>

          <div className="rounded-2xl border-2 border-[#947347]/60 bg-[#FCFAF6] p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#745834]">
                3. Sale price needed to break even
              </p>
              <span className="rounded-full border border-[#947347]/40 bg-[#EFE8DA] px-2 py-0.5 text-[10px] font-semibold text-[#745834]">
                {result.cagrPct !== null ? `${result.cagrPct}% CAGR` : "N/A"}
              </span>
            </div>
            <p
              data-testid="roi-break-even"
              className="num-tabular font-display mt-2 text-3xl font-semibold text-[#172820]"
            >
              {formatInrFull(result.breakEvenGrossSalePriceInr || 0)}
            </p>
            <p className="mt-1 text-xs text-[#4C5851]">
              Required gross sale price just to recover ₹0 cumulative profit
            </p>
          </div>
        </div>
      )}

      {/* FLAT-PRICE STRESS BANNER & TARGET SCENARIO (Always Kept Visible) */}
      {!result.isWithheld && result.flatStressTest && (
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="rounded-xl border border-[#9B2C2C]/35 bg-[#FCFAF6] p-5 lg:col-span-5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9B2C2C]">
              Downside / Flat-Price Stress Test
            </p>
            <p
              data-testid="roi-flat-verdict"
              className="num-tabular font-display mt-1.5 text-2xl font-semibold text-[#9B2C2C]"
            >
              {result.flatStressTest.verdictText}
            </p>
            <p className="mt-1 text-xs text-[#4C5851]">
              If sold flat at initial purchase price ({formatInrFull(result.flatStressTest.grossExitInr)}), net receipt after exit fees is {formatInrFull(result.flatStressTest.netReceiptInr)}.
            </p>
          </div>

          <div className="rounded-xl border border-[#172820]/15 bg-[#FCFAF6] p-5 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4C5851]">
                Target Exit Illustration (Editable User Assumption · Hypothetical)
              </p>
              <span className="text-[11px] text-[#4C5851]">As of {result.assumptionDate}</span>
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <div>
                <p className="text-[11px] text-[#4C5851]">Gross target exit</p>
                <p className="num-tabular text-base font-semibold text-[#172820]">
                  {formatInrFull(result.projectedGrossExitPriceInr || 0)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#4C5851]">Net receipt at exit</p>
                <p className="num-tabular text-base font-semibold text-[#172820]">
                  {formatInrFull(result.netReceiptAtExitInr || 0)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#4C5851]">Net cash profit / loss</p>
                <p
                  data-testid="roi-net-profit"
                  className={`num-tabular text-base font-semibold ${
                    (result.netCashProfitInr || 0) >= 0 ? "text-[#17634B]" : "text-[#9B2C2C]"
                  }`}
                >
                  {formatInrFull(result.netCashProfitInr || 0)}
                </p>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#172820]/10 pt-2.5 text-[11px] text-[#4C5851]">
              <span>
                {result.xirrPct !== null
                  ? `Dated XIRR: ${result.xirrPct}% (${result.preTaxLabel})`
                  : result.xirrUnavailableReason}
              </span>
              {result.noiYieldPct !== null && (
                <span>
                  NOI Yield: {result.noiYieldPct}% ({result.noiDenominatorNote})
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* INPUTS & CONTROLS PANEL */}
      <div className="rounded-2xl border border-[#172820]/15 bg-[#FCFAF6] p-5 sm:p-7">
        <div className="flex flex-col justify-between gap-4 border-b border-[#172820]/10 pb-5 md:flex-row md:items-end">
          <div className="flex-1">
            <label
              htmlFor="roi-parcel-select"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#745834]"
            >
              Load parcel or custom land calculation
            </label>
            <select
              id="roi-parcel-select"
              value={selectedSlug}
              onChange={(e) => applyPropertyPreset(e.target.value)}
              className="min-h-[44px] w-full max-w-xl rounded-lg border border-[#172820]/20 bg-[#FFFFFF] px-3.5 text-sm font-medium text-[#172820]"
            >
              <option value="custom-50l">
                Custom Land Benchmark (₹50,00,000 Purchase · Editable)
              </option>
              {properties.map((p) => (
                <option key={p.slug} value={p.slug}>
                  {p.title} ({p.assetClass} · {formatInrCompact(p.minInvestmentInr)})
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleSaveScenario}
              disabled={saving}
              className="lr-ink-btn inline-flex min-h-[42px] items-center gap-1.5 rounded-lg px-4 text-xs font-semibold"
            >
              <BookmarkCheck className="h-3.5 w-3.5" />
              {saving ? "Saving..." : "Save & Get Link"}
            </button>
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[#172820]/20 bg-[#F7F3EA] px-3.5 text-xs font-semibold text-[#172820] hover:border-[#947347]"
            >
              <Download className="h-3.5 w-3.5" />
              CSV
            </button>
            <button
              type="button"
              onClick={exportJson}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[#172820]/20 bg-[#F7F3EA] px-3.5 text-xs font-semibold text-[#172820] hover:border-[#947347]"
            >
              <Download className="h-3.5 w-3.5" />
              JSON
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="no-print inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[#172820]/20 bg-[#F7F3EA] px-3.5 text-xs font-semibold text-[#172820] hover:border-[#947347]"
            >
              <Printer className="h-3.5 w-3.5" />
              Print
            </button>
          </div>
        </div>

        {shareUrl && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#17634B]/30 bg-[#17634B]/10 px-4 py-2.5 text-xs text-[#172820]">
            <span className="flex items-center gap-1.5 font-medium">
              <Check className="h-4 w-4 text-[#17634B]" />
              Saved scenario link ready:
              <Link href={shareUrl.replace(window.location.origin, "")} className="font-semibold underline">
                {shareUrl}
              </Link>
            </span>
            <button
              type="button"
              onClick={() => navigator.clipboard?.writeText(shareUrl)}
              className="inline-flex items-center gap-1 font-semibold text-[#17634B] underline"
            >
              <Share2 className="h-3.5 w-3.5" />
              Copy link
            </button>
          </div>
        )}

        {saveError && (
          <p className="mt-3 text-xs font-medium text-[#9B2C2C]">{saveError}</p>
        )}

        {/* Editable numeric grid */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="roi-purchase" className="mb-1 flex items-center justify-between text-xs font-medium text-[#172820]">
              <span>Purchase Price (₹)</span>
              <span className={`rounded-full border px-2 py-0.2 text-[10px] ${selectedProperty ? PROVENANCE_BADGE.seller_quoted.cls : PROVENANCE_BADGE.buyer_entered.cls}`}>
                {selectedProperty ? "Seller quoted" : "Buyer entered"}
              </span>
            </label>
            <input
              id="roi-purchase"
              type="number"
              min={0}
              value={purchasePriceInput}
              onChange={(e) => setPurchasePriceInput(e.target.value)}
              className="num-tabular min-h-[44px] w-full rounded-lg border border-[#172820]/20 bg-[#FFFFFF] px-3 text-sm text-[#172820]"
            />
          </div>

          <div>
            <label htmlFor="roi-entry" className="mb-1 flex items-center justify-between text-xs font-medium text-[#172820]">
              <span>Stamp, Reg &amp; Entry (₹)</span>
              <span className={`rounded-full border px-2 py-0.2 text-[10px] ${PROVENANCE_BADGE.buyer_entered.cls}`}>
                Buyer entered
              </span>
            </label>
            <input
              id="roi-entry"
              type="number"
              min={0}
              value={entryCostsInput}
              onChange={(e) => setEntryCostsInput(e.target.value)}
              className="num-tabular min-h-[44px] w-full rounded-lg border border-[#172820]/20 bg-[#FFFFFF] px-3 text-sm text-[#172820]"
            />
          </div>

          <div>
            <label htmlFor="roi-hold-exit" className="mb-1 flex items-center justify-between text-xs font-medium text-[#172820]">
              <span>One-time Hold / Exit Dues (₹)</span>
              <span className={`rounded-full border px-2 py-0.2 text-[10px] ${PROVENANCE_BADGE.buyer_entered.cls}`}>
                Buyer entered
              </span>
            </label>
            <input
              id="roi-hold-exit"
              type="number"
              min={0}
              value={holdingExitInput}
              onChange={(e) => setHoldingExitInput(e.target.value)}
              className="num-tabular min-h-[44px] w-full rounded-lg border border-[#172820]/20 bg-[#FFFFFF] px-3 text-sm text-[#172820]"
            />
          </div>

          <div>
            <label htmlFor="roi-hold-annual" className="mb-1 flex items-center justify-between text-xs font-medium text-[#172820]">
              <span>Annual Tax / Upkeep (₹/yr)</span>
              <span className={`rounded-full border px-2 py-0.2 text-[10px] ${PROVENANCE_BADGE.buyer_entered.cls}`}>
                Buyer entered
              </span>
            </label>
            <input
              id="roi-hold-annual"
              type="number"
              min={0}
              value={holdingAnnualInput}
              onChange={(e) => setHoldingAnnualInput(e.target.value)}
              className="num-tabular min-h-[44px] w-full rounded-lg border border-[#172820]/20 bg-[#FFFFFF] px-3 text-sm text-[#172820]"
            />
          </div>

          <div>
            <label htmlFor="roi-years" className="mb-1 flex items-center justify-between text-xs font-medium text-[#172820]">
              <span>Holding Period (Years)</span>
              <span className={`rounded-full border px-2 py-0.2 text-[10px] ${PROVENANCE_BADGE.buyer_entered.cls}`}>
                Buyer entered
              </span>
            </label>
            <input
              id="roi-years"
              type="number"
              min={1}
              max={20}
              value={holdingYearsInput}
              onChange={(e) => setHoldingYearsInput(e.target.value)}
              className="num-tabular min-h-[44px] w-full rounded-lg border border-[#172820]/20 bg-[#FFFFFF] px-3 text-sm text-[#172820]"
            />
          </div>

          <div>
            <label htmlFor="roi-fee-pct" className="mb-1 flex items-center justify-between text-xs font-medium text-[#172820]">
              <span>Selling Fee (% of Exit)</span>
              <span className={`rounded-full border px-2 py-0.2 text-[10px] ${PROVENANCE_BADGE.buyer_entered.cls}`}>
                Buyer entered
              </span>
            </label>
            <input
              id="roi-fee-pct"
              type="number"
              step="0.25"
              min={0}
              max={15}
              value={sellingFeePctInput}
              onChange={(e) => setSellingFeePctInput(e.target.value)}
              className="num-tabular min-h-[44px] w-full rounded-lg border border-[#172820]/20 bg-[#FFFFFF] px-3 text-sm text-[#172820]"
            />
          </div>

          <div>
            <label htmlFor="roi-target-exit" className="mb-1 flex items-center justify-between text-xs font-medium text-[#172820]">
              <span>Target Sale Price (₹)</span>
              <span className={`rounded-full border px-2 py-0.2 text-[10px] ${PROVENANCE_BADGE.buyer_entered.cls}`}>
                Hypothetical
              </span>
            </label>
            <input
              id="roi-target-exit"
              type="number"
              min={0}
              value={targetExitInput}
              onChange={(e) => handleTargetExitChange(e.target.value)}
              className="num-tabular min-h-[44px] w-full rounded-lg border border-[#172820]/20 bg-[#FFFFFF] px-3 text-sm text-[#172820]"
            />
          </div>

          <div>
            <label htmlFor="roi-annual-pct" className="mb-1 flex items-center justify-between text-xs font-medium text-[#172820]">
              <span>Synced Annual % Change</span>
              <span className={`rounded-full border px-2 py-0.2 text-[10px] ${PROVENANCE_BADGE.buyer_entered.cls}`}>
                Synced
              </span>
            </label>
            <input
              id="roi-annual-pct"
              type="number"
              step="0.1"
              min={-30}
              max={40}
              value={annualChangeInput}
              onChange={(e) => handleAnnualPctChange(e.target.value)}
              className="num-tabular min-h-[44px] w-full rounded-lg border border-[#172820]/20 bg-[#FFFFFF] px-3 text-sm text-[#172820]"
            />
          </div>
        </div>

        {/* Optional Financing, Rent & Missing-Info Controls */}
        <div className="mt-5 grid gap-4 border-t border-[#172820]/10 pt-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label htmlFor="roi-rent-net" className="mb-1 flex items-center justify-between text-xs font-medium text-[#172820]">
              <span>Net Annual Rent (₹/yr)</span>
              <span className="text-[10px] text-[#4C5851]">
                {parsedInputs.assetCategory === "Land" ? "Land defaults ₹0" : "Income asset"}
              </span>
            </label>
            <input
              id="roi-rent-net"
              type="number"
              min={0}
              value={annualRentNetInput}
              onChange={(e) => setAnnualRentNetInput(e.target.value)}
              className="num-tabular min-h-[44px] w-full rounded-lg border border-[#172820]/20 bg-[#FFFFFF] px-3 text-sm text-[#172820]"
            />
          </div>

          <div>
            <label htmlFor="roi-delay-mo" className="mb-1 block text-xs font-medium text-[#172820]">
              Exit Delay Stress (Months)
            </label>
            <input
              id="roi-delay-mo"
              type="number"
              min={0}
              max={60}
              value={exitDelayMonthsInput}
              onChange={(e) => setExitDelayMonthsInput(e.target.value)}
              className="num-tabular min-h-[44px] w-full rounded-lg border border-[#172820]/20 bg-[#FFFFFF] px-3 text-sm text-[#172820]"
            />
          </div>

          <div className="flex flex-col justify-end gap-2">
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-[#172820]">
              <input
                type="checkbox"
                checked={useLoan}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setUseLoan(checked);
                  if (checked && Number(loanPrincipalInput) === 0 && Number(purchasePriceInput) > 0) {
                    setLoanPrincipalInput(String(Math.round(Number(purchasePriceInput) * 0.6)));
                  }
                }}
                className="h-4 w-4 accent-[#172820]"
              />
              Model bank / institutional financing
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-[#9B2C2C]">
              <input
                type="checkbox"
                checked={missingCostChecked}
                onChange={(e) => setMissingCostChecked(e.target.checked)}
                className="h-4 w-4 accent-[#9B2C2C]"
              />
              Simulate missing statutory cost proof
            </label>
          </div>
        </div>

        {useLoan && (
          <div className="mt-4 grid gap-4 rounded-xl border border-[#172820]/12 bg-[#F7F3EA] p-4 sm:grid-cols-3">
            <div>
              <label htmlFor="roi-loan-p" className="mb-1 block text-xs font-medium text-[#172820]">
                Loan Principal (₹)
              </label>
              <input
                id="roi-loan-p"
                type="number"
                min={0}
                value={loanPrincipalInput}
                onChange={(e) => setLoanPrincipalInput(e.target.value)}
                className="num-tabular min-h-[44px] w-full rounded-lg border border-[#172820]/20 bg-[#FFFFFF] px-3 text-sm text-[#172820]"
              />
            </div>
            <div>
              <label htmlFor="roi-loan-r" className="mb-1 block text-xs font-medium text-[#172820]">
                Interest Rate (% p.a., supports 0%)
              </label>
              <input
                id="roi-loan-r"
                type="number"
                min={0}
                max={25}
                step="0.1"
                value={loanRateInput}
                onChange={(e) => setLoanRateInput(e.target.value)}
                className="num-tabular min-h-[44px] w-full rounded-lg border border-[#172820]/20 bg-[#FFFFFF] px-3 text-sm text-[#172820]"
              />
            </div>
            <div>
              <label htmlFor="roi-loan-t" className="mb-1 block text-xs font-medium text-[#172820]">
                Tenure (Years)
              </label>
              <input
                id="roi-loan-t"
                type="number"
                min={1}
                max={30}
                value={loanTenureInput}
                onChange={(e) => setLoanTenureInput(e.target.value)}
                className="num-tabular min-h-[44px] w-full rounded-lg border border-[#172820]/20 bg-[#FFFFFF] px-3 text-sm text-[#172820]"
              />
            </div>
          </div>
        )}
      </div>

      {/* COMPONENT LEDGER WITH PROVENANCE TAGS & EXCLUSIONS */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#172820]/15 bg-[#FCFAF6] p-5 sm:p-6 lg:col-span-7">
          <h3 className="font-display text-2xl font-semibold text-[#172820]">
            Auditable Cost Breakdown &amp; Provenance
          </h3>
          <div className="mt-4 divide-y divide-[#172820]/10">
            {result.components.map((comp) => {
              const badge = PROVENANCE_BADGE[comp.provenance];
              return (
                <div
                  key={comp.label}
                  className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
                >
                  <div>
                    <p className="font-semibold text-[#172820]">{comp.label}</p>
                    <p className="text-[11px] text-[#4C5851]">{comp.note}</p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${badge.cls}`}>
                      {badge.label}
                    </span>
                    <span className="num-tabular font-semibold text-[#172820]">
                      {comp.amountInr !== null ? formatInrFull(comp.amountInr) : "Missing"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-[#172820]/15 bg-[#FCFAF6] p-5 sm:p-6 lg:col-span-5">
          <div>
            <h3 className="font-display text-2xl font-semibold text-[#172820]">
              What is excluded &amp; Next step
            </h3>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#36453D]">
              {result.exclusions.map((ex, i) => (
                <li key={i} className="border-l-2 border-[#947347] pl-3">
                  {ex}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 flex flex-wrap gap-2.5 border-t border-[#172820]/10 pt-4">
            <button
              type="button"
              onClick={() => setShowSchedule((v) => !v)}
              className="inline-flex min-h-[42px] items-center rounded-lg border border-[#172820]/20 bg-[#F7F3EA] px-4 text-xs font-semibold text-[#172820]"
            >
              {showSchedule ? "Hide Monthly Ledger" : "Inspect Monthly Cash Flow"}
            </button>
            <button
              type="button"
              onClick={() => setShowVisitForm((v) => !v)}
              className="lr-ink-btn inline-flex min-h-[42px] items-center rounded-lg px-4 text-xs font-semibold"
            >
              {showVisitForm ? "Close Visit Form" : "Request Live Visit"}
            </button>
          </div>
        </div>
      </div>

      {/* MONTHLY SCHEDULE */}
      {showSchedule && result.monthlySchedule.length > 0 && (
        <div className="overflow-x-auto rounded-2xl border border-[#172820]/15 bg-[#FCFAF6] p-5">
          <h3 className="font-display text-xl font-semibold text-[#172820]">
            Monthly Cash-Flow Schedule (Dated Pre-Tax)
          </h3>
          <table className="mt-3 w-full min-w-[600px] text-left text-xs">
            <thead>
              <tr className="border-b border-[#172820]/15 text-[#4C5851]">
                <th className="py-2 pr-3">Month</th>
                <th className="py-2 pr-3">Date</th>
                <th className="py-2 pr-3">Outflow (₹)</th>
                <th className="py-2 pr-3">Inflow (₹)</th>
                <th className="py-2 pr-3">Cumulative (₹)</th>
                <th className="py-2">Loan Bal (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#172820]/8">
              {result.monthlySchedule.slice(0, 36).map((row) => (
                <tr key={row.month} className="num-tabular text-[#172820]">
                  <td className="py-1.5 pr-3 font-medium">M{row.month}</td>
                  <td className="py-1.5 pr-3 text-[#4C5851]">{row.dateLabel}</td>
                  <td className="py-1.5 pr-3">{formatInrFull(row.outflowInr)}</td>
                  <td className="py-1.5 pr-3">{formatInrFull(row.inflowInr)}</td>
                  <td
                    className={`py-1.5 pr-3 font-medium ${
                      row.cumulativeCashFlowInr < 0 ? "text-[#9B2C2C]" : "text-[#17634B]"
                    }`}
                  >
                    {formatInrFull(row.cumulativeCashFlowInr)}
                  </td>
                  <td className="py-1.5">{formatInrFull(row.loanBalanceInr)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* INLINE VISIT FORM (Notice: Break-even & Flat Stress Test remain completely visible above!) */}
      {showVisitForm && (
        <div className="mt-2">
          <VisitOrInterestForm
            intentType="visit_request"
            sourcePage="roi-lab"
            propertyId={selectedProperty?.id}
            propertyTitle={selectedProperty?.title}
            destinationLabel={selectedProperty?.city || "Custom Calculation"}
            contextNote={
              !result.isWithheld
                ? `Active calculation summary kept visible: Cash needed ${formatInrFull(result.cashNeededToBuyInr || 0)} · Break-even ${formatInrFull(result.breakEvenGrossSalePriceInr || 0)} · Flat test: ${result.flatStressTest?.verdictText}`
                : undefined
            }
          />
        </div>
      )}
    </section>
  );
}
