"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Coins,
  TrendingUp,
  ArrowRight,
  Loader2,
  ChevronDown,
  Search,
} from "lucide-react";
import { computeBenchmarkComparison } from "@/lib/algorithm";
import {
  AREA_DRIVER_PROFILES,
  buildProjectYearlyHistoryAndForecast,
  evaluatePaymentPlansForEntryExit,
  type EntryExitGoal,
} from "@/lib/roiWealthEngine";
import { formatInrCompact, formatInrFull } from "@/lib/format";
import type { Property } from "@/lib/types";

interface RoiSimulatorProps {
  property?: Property;
  availableProperties?: Property[];
  allowRateEditing?: boolean;
}

type ScenarioKey = "conservative" | "base" | "bull";
type LabTab = "forecast" | "payment" | "drivers";

export function RoiSimulator({
  property,
  availableProperties = [],
  allowRateEditing = false,
}: RoiSimulatorProps) {
  const [lang, setLang] = useState<"en" | "hi">("en");
  const [activeTab, setActiveTab] = useState<LabTab>("forecast");
  const [selectedAreaSlug, setSelectedAreaSlug] = useState<string>("all");
  const [showFullSchedule, setShowFullSchedule] = useState<boolean>(false);

  const defaultProp = property ?? availableProperties[0];
  const [selectedSlug, setSelectedSlug] = useState<string>(
    defaultProp?.slug || "custom"
  );

  const areaProfile = useMemo(
    () =>
      AREA_DRIVER_PROFILES.find((a) => a.slug === selectedAreaSlug) ??
      AREA_DRIVER_PROFILES[0],
    [selectedAreaSlug]
  );

  const areaFilteredProperties = useMemo(() => {
    if (selectedAreaSlug === "all" || areaProfile.cities.length === 0) {
      return availableProperties;
    }
    return availableProperties.filter((p) =>
      areaProfile.cities.includes(p.city)
    );
  }, [availableProperties, selectedAreaSlug, areaProfile]);

  const activeProperty = useMemo(() => {
    if (property) return property;
    if (selectedSlug === "custom") return undefined;
    return (
      availableProperties.find((p) => p.slug === selectedSlug) ??
      areaFilteredProperties[0]
    );
  }, [property, availableProperties, areaFilteredProperties, selectedSlug]);

  const minTicket = activeProperty?.minInvestmentInr ?? 4_500_000;
  const maxFloorPlanPrice = activeProperty?.floorPlans?.length
    ? Math.max(...activeProperty.floorPlans.map((fp) => fp.priceInr))
    : 0;
  const maxCapital = Math.max(50_000_000, minTicket * 2, maxFloorPlanPrice);

  const [amountInr, setAmountInr] = useState<number>(
    Math.max(minTicket, activeProperty ? minTicket : 4_500_000)
  );
  const [years, setYears] = useState<number>(
    activeProperty?.holdingPeriodYears ?? 5
  );
  const [rentalYieldPct, setRentalYieldPct] = useState<number>(
    activeProperty?.rentalYieldPct ?? 4.5
  );
  const [appreciationPct, setAppreciationPct] = useState<number>(
    activeProperty?.appreciationPct ?? 12.0
  );

  // Entry & Exit Payment Plan Engine controls
  const [cashReadyInr, setCashReadyInr] = useState<number>(
    Math.round(Math.max(minTicket, activeProperty ? minTicket : 4_500_000) * 0.38)
  );
  const [comfortableEmiInr, setComfortableEmiInr] = useState<number>(95_000);
  const [exitYears, setExitYears] = useState<number>(5);
  const [entryExitGoal, setEntryExitGoal] =
    useState<EntryExitGoal>("wealth_compounding");

  const [inventorySearch, setInventorySearch] = useState<string>("");
  const [reinvestYield, setReinvestYield] = useState<boolean>(true);
  const [includeStampDuty, setIncludeStampDuty] = useState<boolean>(true);
  const [scenario, setScenario] = useState<ScenarioKey>("base");
  const [hoverYear, setHoverYear] = useState<number | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [investMessage, setInvestMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!activeProperty) return;
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<{ priceInr?: number }>).detail;
      if (detail?.priceInr && Number.isFinite(detail.priceInr)) {
        const nextAmt = Math.max(minTicket, detail.priceInr);
        setAmountInr(nextAmt);
        setCashReadyInr(Math.round(nextAmt * 0.38));
      }
    };
    window.addEventListener("valera:select-ticket", handler);
    return () => window.removeEventListener("valera:select-ticket", handler);
  }, [activeProperty, minTicket]);

  function applyProjectState(found: Property) {
    setAmountInr(found.minInvestmentInr);
    setCashReadyInr(Math.round(found.minInvestmentInr * 0.38));
    setComfortableEmiInr(
      Math.max(35_000, Math.round((found.minInvestmentInr * 0.0065) / 1000) * 1000)
    );
    setYears(found.holdingPeriodYears);
    setExitYears(Math.min(10, Math.max(2, found.holdingPeriodYears)));
    setRentalYieldPct(found.rentalYieldPct);
    setAppreciationPct(found.appreciationPct);
    window.dispatchEvent(
      new CustomEvent("valera:select-ticket", {
        detail: {
          priceInr: found.minInvestmentInr,
          assetClass: found.assetClass,
          rentalYieldPct: found.rentalYieldPct,
        },
      })
    );
  }

  function handleSelectArea(areaSlug: string) {
    setSelectedAreaSlug(areaSlug);
    setInvestMessage(null);
    const prof = AREA_DRIVER_PROFILES.find((a) => a.slug === areaSlug);
    const list =
      !prof || prof.cities.length === 0
        ? availableProperties
        : availableProperties.filter((p) => prof.cities.includes(p.city));
    if (list.length > 0 && selectedSlug !== "custom") {
      setSelectedSlug(list[0].slug);
      applyProjectState(list[0]);
    }
  }

  function handleSelectPreset(slug: string) {
    setSelectedSlug(slug);
    setInvestMessage(null);
    if (slug === "custom") {
      setAmountInr(4_500_000);
      setCashReadyInr(1_800_000);
      setComfortableEmiInr(55_000);
      setYears(5);
      setRentalYieldPct(4.5);
      setAppreciationPct(12.0);
      return;
    }
    const found = availableProperties.find((p) => p.slug === slug);
    if (found) applyProjectState(found);
  }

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

  const effectivePropertyForEngine: Property = useMemo(() => {
    if (activeProperty) {
      return {
        ...activeProperty,
        appreciationPct,
        rentalYieldPct,
      };
    }
    return {
      id: 0,
      slug: "custom",
      title: "Custom Advisory Benchmark",
      assetClass: "Residential",
      city: "Noida",
      state: "Uttar Pradesh",
      microMarket: "Noida Expressway",
      latitude: 28.44,
      longitude: 77.47,
      areaDisplay: "1,500 sq.ft",
      unitLabel: "sq.ft",
      entryRateInr: 11_500,
      marketBenchmarkInr: 12_500,
      catalystTag: "Noida Expressway + Jewar Airport Axis",
      sourceBenchmark: "ANAROCK NCR Research, UP-RERA & 99acres",
      nearbyProjects: ["Godrej Nest", "Prateek Canary"],
      developerName: "Benchmark Portfolio",
      developerSlug: "godrej-properties",
      projectStatus: "Under Construction (2027 Possession)",
      projectTheme: "Institutional Benchmark",
      reraOrApprovalId: "UP-RERA & Noida Authority Verified",
      unitConfigurations: "Custom Ticket",
      allInChargesNote: "Includes 7% UP stamp duty & registry check",
      projectUniqueness: "Diversified benchmark across Noida Expressway",
      investorVerdict: "Balanced rental yield + multi-year capital appreciation",
      floorPlans: [],
      currentRentalInfo: `Estimated ${rentalYieldPct}% gross rental benchmark`,
      appreciationThesis:
        "Expressway IT-SEZ absorption + Aqua Line Metro + Jewar Airport demand anchor steady compounding.",
      connectivity: [
        { label: "Noida Expressway", distance: "2 min" },
        { label: "Jewar Airport", distance: "30 min" },
      ],
      upcomingProjects: [
        {
          name: "Jewar International Airport Phase-1",
          timeline: "2025–2026",
          impact: "Regional demand lift",
        },
      ],
      totalValuationInr: amountInr,
      minInvestmentInr: amountInr,
      targetIrr: Number((appreciationPct + rentalYieldPct * 0.7).toFixed(1)),
      rentalYieldPct,
      appreciationPct,
      holdingPeriodYears: years,
      occupancyPct: 92,
      fundedPct: 75,
      riskTier: "Core-Plus",
      titleStatus: "RERA Verified",
      summary: "",
      highlights: [],
      imageUrl: "/images/residential.jpg",
      isFeatured: false,
      createdAt: "",
    };
  }, [activeProperty, appreciationPct, rentalYieldPct, amountInr, years]);

  const historyForecast = useMemo(
    () =>
      buildProjectYearlyHistoryAndForecast(
        effectivePropertyForEngine,
        amountInr
      ),
    [effectivePropertyForEngine, amountInr]
  );

  const paymentEvaluation = useMemo(
    () =>
      evaluatePaymentPlansForEntryExit({
        property: effectivePropertyForEngine,
        ticketInr: amountInr,
        cashReadyInr,
        comfortableMonthlyEmiInr: comfortableEmiInr,
        exitYears,
        goal: entryExitGoal,
      }),
    [
      effectivePropertyForEngine,
      amountInr,
      cashReadyInr,
      comfortableEmiInr,
      exitYears,
      entryExitGoal,
    ]
  );

  const matchingAreaProfile = useMemo(() => {
    if (!activeProperty) return areaProfile;
    return (
      AREA_DRIVER_PROFILES.find(
        (a) => a.slug !== "all" && a.cities.includes(activeProperty.city)
      ) ?? areaProfile
    );
  }, [activeProperty, areaProfile]);

  const keyMilestones = useMemo(() => {
    const pick = [2021, 2026, 2028, 2031];
    return pick
      .map((yr) => historyForecast.points.find((p) => p.year === yr))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));
  }, [historyForecast]);

  const allInventoryRows = useMemo(() => {
    const q = inventorySearch.trim().toLowerCase();
    const list = areaFilteredProperties.filter((p) =>
      q
        ? `${p.title} ${p.microMarket} ${p.city} ${p.assetClass} ${p.developerName}`
            .toLowerCase()
            .includes(q)
        : true
    );
    return list.map((p) => {
      const hf = buildProjectYearlyHistoryAndForecast(p, p.minInvestmentInr);
      const y2021 = hf.points.find((pt) => pt.year === 2021)!;
      const y2026 = hf.points.find((pt) => pt.year === 2026)!;
      const y2031 = hf.points.find((pt) => pt.year === 2031)!;
      return {
        property: p,
        y2021Rate: y2021.unitRateInr,
        y2026Rate: y2026.unitRateInr,
        y2031Rate: y2031.unitRateInr,
        histGrowthPct: hf.historicalTotalGrowthPct,
        forecastGrowthPct: hf.forecastTotalGrowthPct,
      };
    });
  }, [areaFilteredProperties, inventorySearch]);

  async function handleReserveAllocation() {
    if (!activeProperty) return;
    setSubmitting(true);
    setInvestMessage(null);
    try {
      const res = await fetch("/api/investments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId: activeProperty.id,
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
          text: "Please sign in (or use 1-Click Demo Login) to save this allocation.",
        });
        return;
      }
      if (!res.ok) {
        setInvestMessage({
          type: "error",
          text: data.error || "Unable to save allocation.",
        });
        return;
      }
      setInvestMessage({
        type: "success",
        text: `Saved ${formatInrCompact(amountInr)} in ${activeProperty.title}. Projected wealth: ${formatInrCompact(projection.finalTotalWealth)}.`,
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
    <div className="valera-surface rounded-3xl p-6 sm:p-8">
      {/* Calm Executive Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#8B7350]/20 pb-5">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#8B7350]">
            {lang === "hi"
              ? "Luxmi Raadha — Asaan ROI aur Cashflow Calculator"
              : "Luxmi Raadha Institutional ROI & Cashflow Calculator"}
          </span>
          <h3 className="font-display mt-1 text-2xl font-semibold text-white sm:text-3xl">
            {activeProperty
              ? `${activeProperty.title} • ${activeProperty.microMarket}`
              : "Custom Market & Payment Plan Simulator"}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex rounded-full border border-[#8B7350]/25 bg-[#F7F3EA] p-0.5 text-[11px] font-semibold [[data-theme=dark]_&]:bg-[#230811]">
            <button
              type="button"
              onClick={() => setLang("en")}
              className={`rounded-full px-3 py-1 transition ${
                lang === "en"
                  ? "bg-[#310D19] !text-[#E2C188]"
                  : "text-[#6C625B] [[data-theme=dark]_&]:text-[#D8CFC3]"
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLang("hi")}
              className={`rounded-full px-3 py-1 transition ${
                lang === "hi"
                  ? "bg-[#310D19] !text-[#E2C188]"
                  : "text-[#6C625B] [[data-theme=dark]_&]:text-[#D8CFC3]"
              }`}
            >
              Simple Hinglish
            </button>
          </div>

          <div className="num-tabular rounded-xl bg-[#310D19] px-4 py-1.5 text-right">
            <span className="block text-[9px] uppercase tracking-wider text-[#E2C188]">
              {lang === "hi" ? "Net Annual Return" : "Net IRR"}
            </span>
            <span className="text-base font-bold text-[#FCFAF6]">
              {projection.effectiveIrrPct}% p.a.
            </span>
          </div>
        </div>
      </div>

      {/* Simple Corridor + Estate Selector */}
      {!property && availableProperties.length > 0 && (
        <div className="mt-5 grid gap-4 rounded-2xl border border-[#8B7350]/20 bg-[#F7F3EA] p-4 md:grid-cols-12 [[data-theme=dark]_&]:bg-[#230811]">
          <div className="md:col-span-5">
            <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-[#8B7350]">
              1. Corridor / Area
            </label>
            <select
              value={selectedAreaSlug}
              onChange={(e) => handleSelectArea(e.target.value)}
              className="w-full rounded-xl border border-[#8B7350]/30 bg-[#FCFAF6] px-3.5 py-2.5 text-xs font-semibold text-[#211D1A] outline-none focus:border-[#310D19] [[data-theme=dark]_&]:bg-[#310D19] [[data-theme=dark]_&]:text-[#FCFAF6]"
            >
              {AREA_DRIVER_PROFILES.map((area) => {
                const count =
                  area.cities.length === 0
                    ? availableProperties.length
                    : availableProperties.filter((p) =>
                        area.cities.includes(p.city)
                      ).length;
                return (
                  <option key={area.slug} value={area.slug}>
                    {area.slug === "all"
                      ? `All Corridors (${count})`
                      : `${area.label.split("(")[0].trim()} (${count})`}
                  </option>
                );
              })}
            </select>
          </div>

          <div className="md:col-span-7">
            <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-[#8B7350]">
              2. Select Estate / Project
            </label>
            <select
              value={selectedSlug}
              onChange={(e) => handleSelectPreset(e.target.value)}
              className="w-full rounded-xl border border-[#8B7350]/30 bg-[#FCFAF6] px-3.5 py-2.5 text-xs font-semibold text-[#211D1A] outline-none focus:border-[#310D19] [[data-theme=dark]_&]:bg-[#310D19] [[data-theme=dark]_&]:text-[#FCFAF6]"
            >
              {areaFilteredProperties.map((p) => (
                <option key={p.slug} value={p.slug}>
                  {p.title} ({p.assetClass} • {p.microMarket}) —{" "}
                  {formatInrCompact(p.minInvestmentInr)}
                </option>
              ))}
              <option value="custom">Custom Market Benchmark</option>
            </select>
          </div>
        </div>
      )}

      {/* 3 Simple Tabs */}
      <div className="mt-5 flex flex-wrap gap-2 border-b border-[#8B7350]/20 pb-4">
        {(
          [
            [
              "forecast",
              lang === "hi" ? "1. ROI aur Price Forecast" : "1. ROI & Price Forecast",
            ],
            [
              "payment",
              lang === "hi" ? "2. Best Payment Plan" : "2. Best Payment Plan",
            ],
            [
              "drivers",
              lang === "hi" ? "3. Connectivity & All-Assets Rates" : "3. Growth Drivers & Rate Sheet",
            ],
          ] as const
        ).map(([tabKey, label]) => (
          <button
            key={tabKey}
            type="button"
            onClick={() => setActiveTab(tabKey)}
            className={`rounded-full px-4 py-2 text-xs font-bold transition ${
              activeTab === tabKey
                ? "bg-[#310D19] !text-[#E2C188] shadow-sm"
                : "border border-[#8B7350]/25 bg-[#F7F3EA] text-[#211D1A] hover:border-[#B99A61] [[data-theme=dark]_&]:bg-[#230811] [[data-theme=dark]_&]:text-[#FCFAF6]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: Calm ROI & Growth Forecast */}
      {activeTab === "forecast" && (
        <div className="mt-6 space-y-6">
          <div className="grid gap-7 lg:grid-cols-12">
            {/* Simple Left Inputs */}
            <div className="space-y-5 lg:col-span-5">
              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
                  <span className="text-[#6C625B] [[data-theme=dark]_&]:text-[#D8CFC3]">
                    {lang === "hi" ? "Investment Amount" : "Investment Capital"}
                  </span>
                  <span className="num-tabular text-sm font-bold text-[#310D19] [[data-theme=dark]_&]:text-[#E2C188]">
                    {formatInrCompact(amountInr)}
                  </span>
                </div>
                {activeProperty && activeProperty.floorPlans.length > 0 && (
                  <div className="mb-2 flex flex-wrap gap-1.5">
                    {activeProperty.floorPlans.slice(0, 3).map((fp) => (
                      <button
                        key={fp.label}
                        type="button"
                        onClick={() =>
                          setAmountInr(Math.max(minTicket, fp.priceInr))
                        }
                        className={`num-tabular rounded-lg px-2.5 py-1 text-[10px] font-semibold transition ${
                          amountInr === fp.priceInr
                            ? "bg-[#310D19] !text-[#E2C188]"
                            : "border border-[#8B7350]/25 bg-[#F7F3EA] text-[#211D1A] [[data-theme=dark]_&]:bg-[#230811] [[data-theme=dark]_&]:text-[#FCFAF6]"
                        }`}
                      >
                        {fp.label.split("(")[0].trim()} •{" "}
                        {formatInrCompact(fp.priceInr)}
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
                  className="w-full accent-[#310D19] [[data-theme=dark]_&]:accent-[#E2C188]"
                />
                <div className="mt-1 flex justify-between text-[10px] text-[#6C625B] [[data-theme=dark]_&]:text-[#D8CFC3]">
                  <span>Min {formatInrCompact(minTicket)}</span>
                  <span>{formatInrCompact(maxCapital)}</span>
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
                  <span className="text-[#6C625B] [[data-theme=dark]_&]:text-[#D8CFC3]">
                    {lang === "hi" ? "Kitne Saal Hold Karein" : "Holding Horizon"}
                  </span>
                  <span className="num-tabular text-sm font-bold text-[#211D1A] [[data-theme=dark]_&]:text-[#FCFAF6]">
                    {years} Years
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={15}
                  step={1}
                  value={years}
                  onChange={(e) => setYears(Number(e.target.value))}
                  className="w-full accent-[#B99A61]"
                />
              </div>

              {allowRateEditing && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="mb-1 flex justify-between text-[11px] text-[#6C625B] [[data-theme=dark]_&]:text-[#D8CFC3]">
                      <span>Rental Yield</span>
                      <strong className="num-tabular text-[#17634B] [[data-theme=dark]_&]:text-[#E2C188]">
                        {rentalYieldPct}%
                      </strong>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={14}
                      step={0.2}
                      value={rentalYieldPct}
                      onChange={(e) => setRentalYieldPct(Number(e.target.value))}
                      className="w-full accent-[#310D19] [[data-theme=dark]_&]:accent-[#E2C188]"
                    />
                  </div>
                  <div>
                    <div className="mb-1 flex justify-between text-[11px] text-[#6C625B] [[data-theme=dark]_&]:text-[#D8CFC3]">
                      <span>Growth / yr</span>
                      <strong className="num-tabular text-[#8B7350] [[data-theme=dark]_&]:text-[#E2C188]">
                        {appreciationPct}%
                      </strong>
                    </div>
                    <input
                      type="range"
                      min={2}
                      max={25}
                      step={0.5}
                      value={appreciationPct}
                      onChange={(e) => setAppreciationPct(Number(e.target.value))}
                      className="w-full accent-[#B99A61]"
                    />
                  </div>
                </div>
              )}

              {/* Scenario Pill Switch */}
              <div className="flex rounded-xl border border-[#8B7350]/25 bg-[#F7F3EA] p-1 text-[11px] font-semibold [[data-theme=dark]_&]:bg-[#230811]">
                {(
                  [
                    ["conservative", "Conservative"],
                    ["base", "Base Target"],
                    ["bull", "Catalyst"],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setScenario(key)}
                    className={`flex-1 rounded-lg py-1.5 transition ${
                      scenario === key
                        ? "bg-[#310D19] !text-[#E2C188]"
                        : "text-[#6C625B] [[data-theme=dark]_&]:text-[#D8CFC3]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="space-y-2 text-xs">
                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[#8B7350]/20 bg-[#F7F3EA] px-3.5 py-2.5 [[data-theme=dark]_&]:bg-[#230811]">
                  <span className="font-medium text-[#211D1A] [[data-theme=dark]_&]:text-[#FCFAF6]">
                    Reinvest Net Rent ({projection.netRentalYieldPct}% net)
                  </span>
                  <input
                    type="checkbox"
                    checked={reinvestYield}
                    onChange={(e) => setReinvestYield(e.target.checked)}
                    className="h-4 w-4 accent-[#310D19]"
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[#8B7350]/20 bg-[#F7F3EA] px-3.5 py-2.5 [[data-theme=dark]_&]:bg-[#230811]">
                  <span className="font-medium text-[#211D1A] [[data-theme=dark]_&]:text-[#FCFAF6]">
                    Include 7% Stamp Duty &amp; Registry
                  </span>
                  <input
                    type="checkbox"
                    checked={includeStampDuty}
                    onChange={(e) => setIncludeStampDuty(e.target.checked)}
                    className="h-4 w-4 accent-[#310D19]"
                  />
                </label>
              </div>

              {activeProperty && (
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleReserveAllocation}
                    className="valera-gold-pill flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold uppercase tracking-wider disabled:opacity-60"
                  >
                    {submitting ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Coins className="h-3.5 w-3.5" />
                    )}
                    Save to Portfolio
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("payment")}
                    className="flex-1 rounded-full border border-[#310D19]/35 bg-[#310D19] px-4 py-2.5 text-xs font-bold !text-[#FCFAF6] transition hover:bg-[#4A1426]"
                  >
                    Best Payment Plan →
                  </button>
                </div>
              )}

              {investMessage && (
                <div
                  className={`rounded-xl border px-3.5 py-2.5 text-xs ${
                    investMessage.type === "success"
                      ? "border-[#17634B]/40 bg-[#17634B]/10 text-[#17634B] [[data-theme=dark]_&]:text-[#E2C188]"
                      : "border-[#926313]/40 bg-[#926313]/10 text-[#926313] [[data-theme=dark]_&]:text-[#E2C188]"
                  }`}
                >
                  {investMessage.text}
                </div>
              )}
            </div>

            {/* Clean Right Visual Summary */}
            <div className="flex flex-col justify-between rounded-2xl border border-[#8B7350]/20 bg-[#F7F3EA] p-5 [[data-theme=dark]_&]:bg-[#230811] lg:col-span-7">
              {/* 3 Executive KPIs */}
              <div className="num-tabular grid grid-cols-3 gap-3 border-b border-[#8B7350]/20 pb-4">
                <div>
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#6C625B] [[data-theme=dark]_&]:text-[#D8CFC3]">
                    Year {activeRow.year} Value
                  </span>
                  <strong className="font-display mt-0.5 block text-xl font-bold text-[#211D1A] sm:text-2xl [[data-theme=dark]_&]:text-[#FCFAF6]">
                    {formatInrCompact(activeRow.totalWealth)}
                  </strong>
                </div>
                <div>
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#6C625B] [[data-theme=dark]_&]:text-[#D8CFC3]">
                    Net Gain
                  </span>
                  <strong className="font-display mt-0.5 block text-xl font-bold text-[#17634B] sm:text-2xl [[data-theme=dark]_&]:text-[#E2C188]">
                    +{formatInrCompact(activeRow.netGain)}
                  </strong>
                </div>
                <div>
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#6C625B] [[data-theme=dark]_&]:text-[#D8CFC3]">
                    vs Nifty / FD
                  </span>
                  <strong className="mt-1 block text-xs font-bold text-[#8B7350] [[data-theme=dark]_&]:text-[#E2C188]">
                    {projection.wealthMultiple}x ({formatInrCompact(niftyFinal)} Nifty)
                  </strong>
                  <span className="text-[10px] text-[#6C625B] [[data-theme=dark]_&]:text-[#D8CFC3]">
                    FD: {formatInrCompact(fdFinal)}
                  </span>
                </div>
              </div>

              {/* Quiet Editorial Bar Chart */}
              <div className="mt-5 flex h-44 items-end gap-2">
                {projection.yearlyBreakdown.map((row) => {
                  const principalH = (row.investedCapital / maxWealth) * 100;
                  const appH =
                    (Math.max(0, row.propertyValue - row.investedCapital) /
                      maxWealth) *
                    100;
                  const rentH =
                    (Math.max(0, row.totalWealth - row.propertyValue) /
                      maxWealth) *
                    100;
                  const isHighlighted = activeRow.year === row.year;
                  return (
                    <div
                      key={row.year}
                      onClick={() => setHoverYear(row.year)}
                      onMouseEnter={() => setHoverYear(row.year)}
                      onMouseLeave={() => setHoverYear(null)}
                      className="flex h-full flex-1 cursor-pointer flex-col items-center justify-end"
                    >
                      <div
                        className={`flex w-full max-w-[34px] flex-col-reverse overflow-hidden rounded-t-md transition-all ${
                          isHighlighted ? "ring-2 ring-[#B99A61]" : "opacity-90"
                        }`}
                        style={{
                          height: `${Math.max(10, principalH + appH + rentH)}%`,
                        }}
                      >
                        <div
                          className="w-full bg-[#310D19] [[data-theme=dark]_&]:bg-[#4A1426]"
                          style={{
                            height: `${
                              (principalH / (principalH + appH + rentH)) * 100
                            }%`,
                          }}
                        />
                        <div
                          className="w-full bg-[#17634B]"
                          style={{
                            height: `${
                              (appH / (principalH + appH + rentH)) * 100
                            }%`,
                          }}
                        />
                        <div
                          className="w-full bg-[#B99A61]"
                          style={{
                            height: `${
                              (rentH / (principalH + appH + rentH)) * 100
                            }%`,
                          }}
                        />
                      </div>
                      <span
                        className={`mt-2 text-[10px] font-semibold ${
                          isHighlighted
                            ? "text-[#310D19] [[data-theme=dark]_&]:text-[#E2C188]"
                            : "text-[#6C625B] [[data-theme=dark]_&]:text-[#D8CFC3]"
                        }`}
                      >
                        Y{row.year}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Clean Chart Legend + Key Rate Milestones */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#8B7350]/20 pt-3 text-[11px] text-[#6C625B] [[data-theme=dark]_&]:text-[#D8CFC3]">
                <div className="flex items-center gap-4">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-sm bg-[#310D19] [[data-theme=dark]_&]:bg-[#4A1426]" />
                    Capital Outlay
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-sm bg-[#17634B]" />
                    Appreciation
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-sm bg-[#B99A61]" />
                    Rent
                  </span>
                </div>
                <span className="font-semibold">
                  Source: {effectivePropertyForEngine.sourceBenchmark}
                </span>
              </div>

              {/* 4-Milestone Rate Progression Strip */}
              <div className="num-tabular mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {keyMilestones.map((m) => (
                  <div
                    key={m.year}
                    className="rounded-xl border border-[#8B7350]/20 bg-[#FCFAF6] px-3 py-2 [[data-theme=dark]_&]:bg-[#310D19]"
                  >
                    <span className="block text-[9px] font-bold uppercase tracking-wider text-[#8B7350] [[data-theme=dark]_&]:text-[#E2C188]">
                      {m.year}{" "}
                      {m.phase === "history"
                        ? "(Hist)"
                        : m.phase === "current"
                        ? "(Now)"
                        : "(Est)"}
                    </span>
                    <strong className="mt-0.5 block text-xs font-bold text-[#211D1A] [[data-theme=dark]_&]:text-[#FCFAF6]">
                      ₹{m.unitRateInr.toLocaleString("en-IN")}/
                      {effectivePropertyForEngine.unitLabel}
                    </strong>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Optional Expandable Full 2021-2031 Schedule (Clean by Default) */}
          <div className="border-t border-[#8B7350]/20 pt-3">
            <button
              type="button"
              onClick={() => setShowFullSchedule((s) => !s)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#310D19] hover:underline [[data-theme=dark]_&]:text-[#E2C188]"
            >
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${
                  showFullSchedule ? "rotate-180" : ""
                }`}
              />
              {showFullSchedule
                ? "Hide Year-by-Year Schedule (2021–2031)"
                : `View Full Year-by-Year Price Schedule (2021–2031 • +${historyForecast.historicalTotalGrowthPct}% Hist / +${historyForecast.forecastTotalGrowthPct}% Est)`}
            </button>

            {showFullSchedule && (
              <div className="mt-3 overflow-x-auto rounded-2xl border border-[#8B7350]/20 bg-[#FCFAF6] [[data-theme=dark]_&]:bg-[#230811]">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#8B7350]/20 text-[10px] uppercase text-[#8B7350] [[data-theme=dark]_&]:text-[#E2C188]">
                    <tr>
                      <th className="px-4 py-2.5">Year</th>
                      <th className="px-4 py-2.5">Phase</th>
                      <th className="px-4 py-2.5">
                        Rate (₹/{effectivePropertyForEngine.unitLabel})
                      </th>
                      <th className="px-4 py-2.5">YoY</th>
                      <th className="px-4 py-2.5 text-right">Asset Value</th>
                    </tr>
                  </thead>
                  <tbody className="num-tabular divide-y divide-[#8B7350]/15">
                    {historyForecast.points.map((pt) => (
                      <tr key={pt.year}>
                        <td className="px-4 py-2 font-bold text-[#211D1A] [[data-theme=dark]_&]:text-[#FCFAF6]">
                          {pt.year}
                        </td>
                        <td className="px-4 py-2 text-[#6C625B] [[data-theme=dark]_&]:text-[#D8CFC3]">
                          {pt.phase === "history"
                            ? "Observed"
                            : pt.phase === "current"
                            ? "Current (2026)"
                            : "Forecast"}
                        </td>
                        <td className="px-4 py-2 font-semibold text-[#211D1A] [[data-theme=dark]_&]:text-[#FCFAF6]">
                          ₹{pt.unitRateInr.toLocaleString("en-IN")}
                        </td>
                        <td className="px-4 py-2 font-semibold text-[#17634B] [[data-theme=dark]_&]:text-[#E2C188]">
                          {pt.year === 2021 ? "Base" : `+${pt.yoyGrowthPct}%`}
                        </td>
                        <td className="px-4 py-2 text-right font-bold text-[#310D19] [[data-theme=dark]_&]:text-[#E2C188]">
                          {formatInrCompact(pt.assetValueInr)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: Clean Entry/Exit Payment Plan Recommender */}
      {activeTab === "payment" && (
        <div className="mt-6 space-y-5">
          <div className="grid gap-4 rounded-2xl border border-[#8B7350]/20 bg-[#F7F3EA] p-4 md:grid-cols-4 [[data-theme=dark]_&]:bg-[#230811]">
            <div>
              <div className="mb-1 flex justify-between text-xs">
                <span className="text-[#6C625B] [[data-theme=dark]_&]:text-[#D8CFC3]">
                  {lang === "hi" ? "Aaj Cash Ready" : "Cash Ready Today"}
                </span>
                <strong className="num-tabular text-[#310D19] [[data-theme=dark]_&]:text-[#E2C188]">
                  {formatInrCompact(cashReadyInr)}
                </strong>
              </div>
              <input
                type="range"
                min={Math.round(amountInr * 0.15)}
                max={Math.round(amountInr * 1.1)}
                step={250_000}
                value={cashReadyInr}
                onChange={(e) => setCashReadyInr(Number(e.target.value))}
                className="w-full accent-[#310D19] [[data-theme=dark]_&]:accent-[#E2C188]"
              />
            </div>

            <div>
              <div className="mb-1 flex justify-between text-xs">
                <span className="text-[#6C625B] [[data-theme=dark]_&]:text-[#D8CFC3]">
                  Monthly EMI Limit
                </span>
                <strong className="num-tabular text-[#17634B] [[data-theme=dark]_&]:text-[#E2C188]">
                  ₹{comfortableEmiInr.toLocaleString("en-IN")}/mo
                </strong>
              </div>
              <input
                type="range"
                min={20_000}
                max={450_000}
                step={5_000}
                value={comfortableEmiInr}
                onChange={(e) => setComfortableEmiInr(Number(e.target.value))}
                className="w-full accent-[#B99A61]"
              />
            </div>

            <div>
              <span className="mb-1.5 block text-xs text-[#6C625B] [[data-theme=dark]_&]:text-[#D8CFC3]">
                {lang === "hi" ? "Exit Saal" : "Exit Year"} ({exitYears}Y)
              </span>
              <div className="flex gap-1.5">
                {[2, 3, 5, 7, 10].map((y) => (
                  <button
                    key={y}
                    type="button"
                    onClick={() => setExitYears(y)}
                    className={`flex-1 rounded-lg py-1.5 text-xs font-bold transition ${
                      exitYears === y
                        ? "bg-[#310D19] !text-[#E2C188]"
                        : "border border-[#8B7350]/25 bg-[#FCFAF6] text-[#211D1A] [[data-theme=dark]_&]:bg-[#310D19] [[data-theme=dark]_&]:text-[#FCFAF6]"
                    }`}
                  >
                    {y}Y
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="mb-1.5 block text-xs text-[#6C625B] [[data-theme=dark]_&]:text-[#D8CFC3]">
                Primary Objective
              </span>
              <select
                value={entryExitGoal}
                onChange={(e) =>
                  setEntryExitGoal(e.target.value as EntryExitGoal)
                }
                className="w-full rounded-xl border border-[#8B7350]/30 bg-[#FCFAF6] px-3 py-2 text-xs font-semibold text-[#211D1A] outline-none [[data-theme=dark]_&]:bg-[#310D19] [[data-theme=dark]_&]:text-[#FCFAF6]"
              >
                <option value="wealth_compounding">Wealth Compounding</option>
                <option value="monthly_cashflow">Protect Monthly Cashflow</option>
                <option value="short_term_exit">2–3 Yr Strategic Exit</option>
              </select>
            </div>
          </div>

          {/* Executive Recommendation Banner */}
          <div className="lr-burgundy-band rounded-2xl border border-[#B99A61]/45 p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="max-w-xl">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#E2C188]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Recommended Payment Plan For Your Cashflow
                </span>
                <h4 className="font-display mt-1 text-2xl font-semibold text-[#FCFAF6]">
                  {paymentEvaluation.recommendedPlan.name}
                </h4>
                <p className="mt-1 text-xs leading-relaxed text-[#F7F3EA]/85">
                  {lang === "hi"
                    ? paymentEvaluation.summaryHi
                    : paymentEvaluation.summaryEn}
                </p>
              </div>
              <div className="num-tabular grid grid-cols-3 gap-3 text-right">
                <div className="rounded-xl border border-white/15 bg-[#230811]/80 px-3.5 py-2.5">
                  <span className="block text-[9px] uppercase text-[#E2C188]">
                    Cash Today
                  </span>
                  <strong className="text-sm text-[#FCFAF6]">
                    {formatInrCompact(
                      paymentEvaluation.recommendedPlan.upfrontCashNeededInr
                    )}
                  </strong>
                </div>
                <div className="rounded-xl border border-white/15 bg-[#230811]/80 px-3.5 py-2.5">
                  <span className="block text-[9px] uppercase text-[#E2C188]">
                    Net EMI / mo
                  </span>
                  <strong className="text-sm text-[#FCFAF6]">
                    ₹
                    {paymentEvaluation.recommendedPlan.netMonthlyOutflowInr.toLocaleString(
                      "en-IN"
                    )}
                  </strong>
                </div>
                <div className="rounded-xl border border-white/15 bg-[#230811]/80 px-3.5 py-2.5">
                  <span className="block text-[9px] uppercase text-[#E2C188]">
                    Net Profit
                  </span>
                  <strong className="text-sm text-[#E2C188]">
                    {formatInrCompact(
                      paymentEvaluation.recommendedPlan.netTakeHomeProfitInr
                    )}
                  </strong>
                </div>
              </div>
            </div>
          </div>

          {/* Clean 4-Plan Comparison Table */}
          <div className="overflow-x-auto rounded-2xl border border-[#8B7350]/20 bg-[#FCFAF6] [[data-theme=dark]_&]:bg-[#230811]">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#8B7350]/20 text-[10px] uppercase text-[#8B7350] [[data-theme=dark]_&]:text-[#E2C188]">
                <tr>
                  <th className="px-4 py-3">Payment Plan</th>
                  <th className="px-4 py-3">Upfront Cash</th>
                  <th className="px-4 py-3">Net Monthly Outflow</th>
                  <th className="px-4 py-3">Net Profit (Y{exitYears})</th>
                  <th className="px-4 py-3">Cashflow Fit</th>
                </tr>
              </thead>
              <tbody className="num-tabular divide-y divide-[#8B7350]/15">
                {paymentEvaluation.plans.map((plan) => (
                  <tr
                    key={plan.id}
                    className={
                      plan.isRecommended
                        ? "bg-[#B99A61]/15 font-semibold"
                        : ""
                    }
                  >
                    <td className="px-4 py-3">
                      <span className="block font-bold text-[#211D1A] [[data-theme=dark]_&]:text-[#FCFAF6]">
                        {plan.name}
                      </span>
                      <span className="text-[11px] text-[#6C625B] [[data-theme=dark]_&]:text-[#D8CFC3]">
                        {lang === "hi" ? plan.whyHi : plan.whyEn}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#211D1A] [[data-theme=dark]_&]:text-[#FCFAF6]">
                      {formatInrCompact(plan.upfrontCashNeededInr)}
                    </td>
                    <td className="px-4 py-3 text-[#211D1A] [[data-theme=dark]_&]:text-[#FCFAF6]">
                      ₹{plan.netMonthlyOutflowInr.toLocaleString("en-IN")}/mo
                    </td>
                    <td className="px-4 py-3 font-bold text-[#17634B] [[data-theme=dark]_&]:text-[#E2C188]">
                      {formatInrCompact(plan.netTakeHomeProfitInr)} (
                      {plan.netRoiOnCashPct}%)
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          plan.cashflowHealth === "Comfortable Cashflow"
                            ? "bg-[#17634B]/15 text-[#17634B] [[data-theme=dark]_&]:text-[#E2C188]"
                            : plan.cashflowHealth === "Tight / Balanced"
                            ? "bg-[#926313]/15 text-[#926313]"
                            : "bg-[#A63838]/15 text-[#A63838]"
                        }`}
                      >
                        {plan.cashflowHealth}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: Connectivity Drivers & Searchable All-Assets Rate Sheet */}
      {activeTab === "drivers" && (
        <div className="mt-6 space-y-6">
          <div className="grid gap-5 md:grid-cols-2">
            <div className="rounded-2xl border border-[#8B7350]/20 bg-[#F7F3EA] p-5 [[data-theme=dark]_&]:bg-[#230811]">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#8B7350] [[data-theme=dark]_&]:text-[#E2C188]">
                Connectivity &amp; Verified Sources
              </h4>
              <div className="mt-3 space-y-2">
                {effectivePropertyForEngine.connectivity.map((c) => (
                  <div
                    key={c.label}
                    className="flex justify-between border-b border-[#8B7350]/15 pb-1.5 text-xs"
                  >
                    <span className="text-[#211D1A] [[data-theme=dark]_&]:text-[#FCFAF6]">
                      {c.label}
                    </span>
                    <strong className="num-tabular text-[#17634B] [[data-theme=dark]_&]:text-[#E2C188]">
                      {c.distance}
                    </strong>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-[11px] text-[#6C625B] [[data-theme=dark]_&]:text-[#D8CFC3]">
                <strong>RERA / Source:</strong>{" "}
                {effectivePropertyForEngine.reraOrApprovalId} •{" "}
                {effectivePropertyForEngine.sourceBenchmark} •{" "}
                {matchingAreaProfile.sourceNote}
              </p>
            </div>

            <div className="rounded-2xl border border-[#8B7350]/20 bg-[#F7F3EA] p-5 [[data-theme=dark]_&]:bg-[#230811]">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#8B7350] [[data-theme=dark]_&]:text-[#E2C188]">
                Upcoming Infrastructure &amp; Thesis
              </h4>
              <p className="mt-2 text-xs leading-relaxed text-[#211D1A] [[data-theme=dark]_&]:text-[#FCFAF6]">
                {effectivePropertyForEngine.appreciationThesis}
              </p>
              <div className="mt-3 space-y-2">
                {effectivePropertyForEngine.upcomingProjects.map((up) => (
                  <div
                    key={up.name}
                    className="flex items-center justify-between text-xs"
                  >
                    <span className="font-semibold text-[#310D19] [[data-theme=dark]_&]:text-[#E2C188]">
                      {up.name}
                    </span>
                    <span className="text-[11px] text-[#6C625B] [[data-theme=dark]_&]:text-[#D8CFC3]">
                      {up.timeline}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Searchable All-Assets Historical & Forecast Rate Table */}
          <div className="overflow-hidden rounded-2xl border border-[#8B7350]/20 bg-[#FCFAF6] [[data-theme=dark]_&]:bg-[#230811]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#8B7350]/20 px-4 py-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#310D19] [[data-theme=dark]_&]:text-[#E2C188]">
                All-Assets Rate History &amp; 2031 Forecast ({allInventoryRows.length})
              </h4>
              <div className="relative w-full sm:w-60">
                <Search className="pointer-events-none absolute top-2.5 left-3 h-3.5 w-3.5 text-[#6C625B]" />
                <input
                  type="text"
                  value={inventorySearch}
                  onChange={(e) => setInventorySearch(e.target.value)}
                  placeholder="Filter project or city..."
                  className="w-full rounded-xl border border-[#8B7350]/25 bg-[#F7F3EA] py-1.5 pr-3 pl-8 text-xs text-[#211D1A] outline-none [[data-theme=dark]_&]:bg-[#310D19] [[data-theme=dark]_&]:text-[#FCFAF6]"
                />
              </div>
            </div>
            <div className="max-h-72 overflow-x-auto overflow-y-auto">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 border-b border-[#8B7350]/20 bg-[#F7F3EA] text-[10px] uppercase text-[#8B7350] [[data-theme=dark]_&]:bg-[#310D19] [[data-theme=dark]_&]:text-[#E2C188]">
                  <tr>
                    <th className="px-4 py-2.5">Project</th>
                    <th className="px-4 py-2.5">2021</th>
                    <th className="px-4 py-2.5">2026 Entry</th>
                    <th className="px-4 py-2.5">2031 Est</th>
                    <th className="px-4 py-2.5 text-right">Select</th>
                  </tr>
                </thead>
                <tbody className="num-tabular divide-y divide-[#8B7350]/15">
                  {allInventoryRows.map((row) => (
                    <tr key={row.property.slug}>
                      <td className="px-4 py-2">
                        <strong className="block text-[#211D1A] [[data-theme=dark]_&]:text-[#FCFAF6]">
                          {row.property.title}
                        </strong>
                        <span className="text-[10px] text-[#6C625B] [[data-theme=dark]_&]:text-[#D8CFC3]">
                          {row.property.microMarket}
                        </span>
                      </td>
                      <td className="px-4 py-2 text-[#6C625B] [[data-theme=dark]_&]:text-[#D8CFC3]">
                        ₹{row.y2021Rate.toLocaleString("en-IN")}
                      </td>
                      <td className="px-4 py-2 font-semibold text-[#211D1A] [[data-theme=dark]_&]:text-[#FCFAF6]">
                        ₹{row.y2026Rate.toLocaleString("en-IN")} (+
                        {row.histGrowthPct}%)
                      </td>
                      <td className="px-4 py-2 font-bold text-[#17634B] [[data-theme=dark]_&]:text-[#E2C188]">
                        ₹{row.y2031Rate.toLocaleString("en-IN")} (+
                        {row.forecastGrowthPct}%)
                      </td>
                      <td className="px-4 py-2 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedSlug(row.property.slug);
                            applyProjectState(row.property);
                            setActiveTab("forecast");
                          }}
                          className="rounded-lg bg-[#310D19] px-2.5 py-1 text-[11px] font-bold !text-[#E2C188]"
                        >
                          Load
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeProperty && !property && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#8B7350]/20 pt-4 text-xs">
          <span className="text-[#6C625B] [[data-theme=dark]_&]:text-[#D8CFC3]">
            Selected:{" "}
            <strong className="text-[#211D1A] [[data-theme=dark]_&]:text-[#FCFAF6]">
              {activeProperty.title}
            </strong>{" "}
            • {activeProperty.developerName}
          </span>
          <Link
            href={`/properties/${activeProperty.slug}`}
            className="inline-flex items-center gap-1 font-semibold text-[#310D19] hover:underline [[data-theme=dark]_&]:text-[#E2C188]"
          >
            Full Project Dossier &amp; Floor Plans
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}
    </div>
  );
}
