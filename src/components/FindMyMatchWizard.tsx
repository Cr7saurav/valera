"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  RotateCcw,
  Scale,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import { formatInrCompact, formatInrFull } from "@/lib/format";
import {
  runIntelligentLandMatch,
  type BuyerResidencyStatus,
  type InvestorOnboardingPrefs,
  type OnboardingGoal,
  type PriorityKey,
} from "@/lib/matchEngine";
import type { DestinationRecord } from "@/lib/placeTaxonomy";
import type { Property } from "@/lib/types";

const STORAGE_KEY = "holr_onboarding_prefs_v1";

const DEFAULT_PREFS: InvestorOnboardingPrefs = {
  goal: "wealth",
  totalBudgetInr: 15_000_000,
  immediateCapitalInr: 4_500_000,
  monthlyEmiCeilingInr: 120_000,
  holdingYears: 5,
  destinationSlugs: ["all"],
  priorities: ["appreciation", "connectivity"],
  residencyStatus: "resident-indian",
  weights: {
    appreciation: 35,
    peaceAndNature: 25,
    connectivity: 25,
    cashflowAndLiquidity: 15,
  },
};

const GOAL_OPTIONS: { id: OnboardingGoal; label: string; desc: string }[] = [
  { id: "wealth", label: "Wealth creation", desc: "Balanced appreciation & liquidity" },
  { id: "dream-home", label: "Build my dream home", desc: "Residential plots & calm neighbourhoods" },
  { id: "agriculture", label: "Agricultural ownership", desc: "Orchards, bagicha & managed farmland" },
  { id: "business", label: "Business expansion", desc: "Commercial retail, offices & warehouses" },
  { id: "spiritual", label: "Spiritual connection", desc: "Munger, Ganga corridors & Rishikesh" },
  { id: "retirement", label: "Retirement planning", desc: "Low-density green & wellness locations" },
  { id: "legacy", label: "Generational legacy", desc: "Multi-decade freehold land assets" },
  { id: "second-home", label: "Second home", desc: "Foothill, coastal & getaway sanctuaries" },
];

const PRIORITY_OPTIONS: { id: PriorityKey; label: string }[] = [
  { id: "appreciation", label: "Capital appreciation" },
  { id: "peace", label: "Peace" },
  { id: "connectivity", label: "Connectivity" },
  { id: "nature", label: "Nature" },
  { id: "spirituality", label: "Spirituality" },
  { id: "business", label: "Business potential" },
  { id: "liquidity", label: "Liquidity" },
  { id: "family", label: "Family lifestyle" },
  { id: "low-commitment", label: "Lower financial commitment" },
];

export function FindMyMatchWizard({
  properties,
  destinations,
}: {
  properties: Property[];
  destinations: DestinationRecord[];
}) {
  const [step, setStep] = useState<number>(1);
  const [prefs, setPrefs] = useState<InvestorOnboardingPrefs>(DEFAULT_PREFS);
  const [completed, setCompleted] = useState<boolean>(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<InvestorOnboardingPrefs>;
        setPrefs((prev) => ({
          ...prev,
          ...parsed,
          weights: { ...prev.weights, ...(parsed.weights || {}) },
        }));
        setCompleted(true);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  function persistPrefs(next: InvestorOnboardingPrefs, done = completed) {
    setPrefs(next);
    try {
      if (done) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      }
    } catch {
      // ignore
    }
  }

  function handleReset() {
    setPrefs(DEFAULT_PREFS);
    setStep(1);
    setCompleted(false);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }

  const result = useMemo(
    () => runIntelligentLandMatch(properties, prefs),
    [properties, prefs]
  );

  const compareIds = result.matches.map((m) => m.property.id).join(",");

  return (
    <div className="space-y-8">
      {/* Progress & Question Card (unless showing full results with quick edit) */}
      {!completed ? (
        <div className="rounded-3xl border border-[#172820]/15 bg-[#FCFAF6] p-6 shadow-sm sm:p-10">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#172820]/10 pb-4">
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#745834]">
              Question {step} of 8 · Personalized Discovery
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  persistPrefs(prefs, true);
                  setCompleted(true);
                }}
                className="text-xs font-medium text-[#4C5851] underline underline-offset-4 hover:text-[#172820]"
              >
                Skip to matches
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#4C5851] hover:text-[#172820]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>
          </div>

          {/* Slim step bar */}
          <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[#EFE8DA]">
            <div
              className="h-full rounded-full bg-[#947347] transition-all duration-300"
              style={{ width: `${(step / 8) * 100}%` }}
            />
          </div>

          {/* Q1 */}
          {step === 1 && (
            <div className="mt-7">
              <h2 className="font-display text-2xl font-semibold text-[#172820] sm:text-3xl">
                What would you like to achieve?
              </h2>
              <p className="mt-1.5 text-sm text-[#4C5851]">
                Choose your primary motivation so we align permitted land uses and holding math.
              </p>
              <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {GOAL_OPTIONS.map((g) => {
                  const active = prefs.goal === g.id;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => persistPrefs({ ...prefs, goal: g.id })}
                      className={`rounded-2xl border p-4 text-left transition ${
                        active
                          ? "border-[#172820] bg-[#172820] !text-[#FCFAF6]"
                          : "border-[#172820]/15 bg-[#F7F3EA] text-[#172820] hover:border-[#947347]"
                      }`}
                    >
                      <div className={`text-sm font-semibold ${active ? "text-[#E2C188]" : "text-[#172820]"}`}>
                        {g.label}
                      </div>
                      <div className={`mt-1 text-xs ${active ? "text-[#F7F3EA]/80" : "text-[#4C5851]"}`}>
                        {g.desc}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Q2 */}
          {step === 2 && (
            <div className="mt-7">
              <h2 className="font-display text-2xl font-semibold text-[#172820] sm:text-3xl">
                What is your total investment budget?
              </h2>
              <p className="mt-1.5 text-sm text-[#4C5851]">
                Include property value plus ~7.5% registration &amp; verification allowance.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {[4_500_000, 7_500_000, 15_000_000, 25_000_000, 40_000_000, 60_000_000].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => persistPrefs({ ...prefs, totalBudgetInr: v })}
                    className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                      prefs.totalBudgetInr === v
                        ? "bg-[#172820] !text-[#FCFAF6]"
                        : "border border-[#172820]/18 bg-[#F7F3EA] text-[#172820] hover:border-[#947347]"
                    }`}
                  >
                    {formatInrCompact(v)}
                  </button>
                ))}
              </div>
              <div className="mt-4 max-w-sm">
                <label className="text-xs font-semibold text-[#4C5851]">
                  Custom budget (INR)
                </label>
                <input
                  type="number"
                  min={1_000_000}
                  step={500_000}
                  value={prefs.totalBudgetInr}
                  onChange={(e) =>
                    persistPrefs({ ...prefs, totalBudgetInr: Math.max(500_000, Number(e.target.value)) })
                  }
                  className="num-tabular mt-1 min-h-[44px] w-full rounded-xl border border-[#172820]/20 bg-white px-3.5 text-sm font-semibold text-[#172820]"
                />
              </div>
            </div>
          )}

          {/* Q3 */}
          {step === 3 && (
            <div className="mt-7">
              <h2 className="font-display text-2xl font-semibold text-[#172820] sm:text-3xl">
                How much capital would you prefer to deploy immediately?
              </h2>
              <p className="mt-1.5 text-sm text-[#4C5851]">
                Used to compute remaining loan need &amp; protect your cash reserve.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {[1_500_000, 3_000_000, 5_000_000, 10_000_000, 20_000_000, prefs.totalBudgetInr].map(
                  (v, idx) => (
                    <button
                      key={`${v}-${idx}`}
                      type="button"
                      onClick={() => persistPrefs({ ...prefs, immediateCapitalInr: v })}
                      className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                        prefs.immediateCapitalInr === v
                          ? "bg-[#172820] !text-[#FCFAF6]"
                          : "border border-[#172820]/18 bg-[#F7F3EA] text-[#172820] hover:border-[#947347]"
                      }`}
                    >
                      {idx === 5 ? `All Cash (${formatInrCompact(v)})` : formatInrCompact(v)}
                    </button>
                  )
                )}
              </div>
              <div className="mt-4 max-w-sm">
                <input
                  type="number"
                  min={500_000}
                  step={250_000}
                  value={prefs.immediateCapitalInr}
                  onChange={(e) =>
                    persistPrefs({
                      ...prefs,
                      immediateCapitalInr: Math.max(0, Number(e.target.value)),
                    })
                  }
                  className="num-tabular min-h-[44px] w-full rounded-xl border border-[#172820]/20 bg-white px-3.5 text-sm font-semibold text-[#172820]"
                />
              </div>
            </div>
          )}

          {/* Q4 */}
          {step === 4 && (
            <div className="mt-7">
              <h2 className="font-display text-2xl font-semibold text-[#172820] sm:text-3xl">
                What monthly financial commitment are you comfortable with?
              </h2>
              <p className="mt-1.5 text-sm text-[#4C5851]">
                Any option whose estimated EMI significantly exceeds this ceiling is filtered out.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {[0, 40_000, 75_000, 120_000, 200_000, 350_000].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => persistPrefs({ ...prefs, monthlyEmiCeilingInr: v })}
                    className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                      prefs.monthlyEmiCeilingInr === v
                        ? "bg-[#172820] !text-[#FCFAF6]"
                        : "border border-[#172820]/18 bg-[#F7F3EA] text-[#172820] hover:border-[#947347]"
                    }`}
                  >
                    {v === 0 ? "No Monthly EMI (Self-Funded)" : `Up to ${formatInrCompact(v)}/mo`}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Q5 */}
          {step === 5 && (
            <div className="mt-7">
              <h2 className="font-display text-2xl font-semibold text-[#172820] sm:text-3xl">
                What is your preferred investment horizon?
              </h2>
              <div className="mt-5 grid gap-3 sm:grid-cols-5">
                {[
                  { yrs: 2, label: "Under 2 years" },
                  { yrs: 4, label: "2–5 years" },
                  { yrs: 7, label: "5–10 years" },
                  { yrs: 12, label: "More than 10 years" },
                  { yrs: 20, label: "Generational ownership" },
                ].map((opt) => (
                  <button
                    key={opt.yrs}
                    type="button"
                    onClick={() => persistPrefs({ ...prefs, holdingYears: opt.yrs })}
                    className={`rounded-xl border px-3 py-3 text-xs font-semibold transition ${
                      prefs.holdingYears === opt.yrs
                        ? "border-[#172820] bg-[#172820] !text-[#FCFAF6]"
                        : "border-[#172820]/15 bg-[#F7F3EA] text-[#172820] hover:border-[#947347]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Q6 */}
          {step === 6 && (
            <div className="mt-7">
              <h2 className="font-display text-2xl font-semibold text-[#172820] sm:text-3xl">
                Which destinations interest you?
              </h2>
              <p className="mt-1.5 text-sm text-[#4C5851]">
                Select one or more corridors, or keep &ldquo;All verified corridors&rdquo;.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => persistPrefs({ ...prefs, destinationSlugs: ["all"] })}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                    prefs.destinationSlugs.includes("all")
                      ? "bg-[#172820] !text-[#FCFAF6]"
                      : "border border-[#172820]/18 bg-[#F7F3EA] text-[#172820]"
                  }`}
                >
                  All Verified Corridors
                </button>
                {destinations.map((d) => {
                  const active = prefs.destinationSlugs.includes(d.slug);
                  return (
                    <button
                      key={d.slug}
                      type="button"
                      onClick={() => {
                        const base = prefs.destinationSlugs.filter((s) => s !== "all");
                        const next = active
                          ? base.filter((s) => s !== d.slug)
                          : [...base, d.slug];
                        persistPrefs({
                          ...prefs,
                          destinationSlugs: next.length > 0 ? next : ["all"],
                        });
                      }}
                      className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                        active
                          ? "bg-[#172820] !text-[#FCFAF6]"
                          : "border border-[#172820]/18 bg-[#F7F3EA] text-[#172820] hover:border-[#947347]"
                      }`}
                    >
                      {d.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Q7 */}
          {step === 7 && (
            <div className="mt-7">
              <h2 className="font-display text-2xl font-semibold text-[#172820] sm:text-3xl">
                What matters most to you?
              </h2>
              <div className="mt-5 flex flex-wrap gap-2">
                {PRIORITY_OPTIONS.map((p) => {
                  const active = prefs.priorities.includes(p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        const next = active
                          ? prefs.priorities.filter((x) => x !== p.id)
                          : [...prefs.priorities, p.id];
                        persistPrefs({ ...prefs, priorities: next });
                      }}
                      className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                        active
                          ? "bg-[#172820] !text-[#FCFAF6]"
                          : "border border-[#172820]/18 bg-[#F7F3EA] text-[#172820] hover:border-[#947347]"
                      }`}
                    >
                      {p.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Q8 */}
          {step === 8 && (
            <div className="mt-7">
              <h2 className="font-display text-2xl font-semibold text-[#172820] sm:text-3xl">
                Buyer eligibility category (FEMA Compliance Check)
              </h2>
              <p className="mt-1.5 text-sm text-[#4C5851]">
                Required to verify Indian agricultural vs. urban residential/commercial ownership eligibility under RBI FEMA rules.
              </p>
              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                {(
                  [
                    {
                      id: "resident-indian",
                      label: "Indian Resident",
                      desc: "Eligible for residential, commercial, and permitted agricultural land subject to state land-ceiling laws.",
                    },
                    {
                      id: "nri-oci",
                      label: "NRI / OCI",
                      desc: "FEMA eligible for residential & commercial assets. Agricultural land / plantations automatically excluded.",
                    },
                    {
                      id: "overseas-foreign",
                      label: "Other Overseas Buyer",
                      desc: "Strict RBI / FEMA eligibility restrictions apply; legal counsel verification required prior to any booking.",
                    },
                  ] as { id: BuyerResidencyStatus; label: string; desc: string }[]
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => persistPrefs({ ...prefs, residencyStatus: opt.id })}
                    className={`rounded-2xl border p-4 text-left transition ${
                      prefs.residencyStatus === opt.id
                        ? "border-[#172820] bg-[#172820] !text-[#FCFAF6]"
                        : "border-[#172820]/15 bg-[#F7F3EA] text-[#172820] hover:border-[#947347]"
                    }`}
                  >
                    <div className={`text-sm font-semibold ${prefs.residencyStatus === opt.id ? "text-[#E2C188]" : "text-[#172820]"}`}>
                      {opt.label}
                    </div>
                    <div className={`mt-1 text-xs leading-relaxed ${prefs.residencyStatus === opt.id ? "text-[#F7F3EA]/80" : "text-[#4C5851]"}`}>
                      {opt.desc}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Wizard Navigation Footer */}
          <div className="mt-8 flex items-center justify-between border-t border-[#172820]/10 pt-5">
            <button
              type="button"
              disabled={step <= 1}
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[#172820]/20 px-4 text-xs font-semibold text-[#172820] disabled:opacity-35"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>

            {step < 8 ? (
              <button
                type="button"
                onClick={() => setStep((s) => s + 1)}
                className="lr-ink-btn inline-flex min-h-[42px] items-center gap-1.5 rounded-lg px-5 text-xs font-semibold"
              >
                Next question
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  persistPrefs(prefs, true);
                  setCompleted(true);
                }}
                className="lr-ink-btn inline-flex min-h-[44px] items-center gap-2 rounded-lg px-6 text-xs font-semibold"
              >
                Show Top Matches &amp; Trade-Offs
                <CheckCircle2 className="h-4 w-4 text-[#E2C188]" />
              </button>
            )}
          </div>
        </div>
      ) : (
        /* Results + Live Priority Weight Adjuster */
        <div className="space-y-6">
          {/* Active Profile Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#172820]/15 bg-[#FCFAF6] p-5">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#745834]">
                Transparent Constraint &amp; Priority Engine
              </p>
              <p className="mt-1 text-sm font-medium text-[#172820]">
                Goal: <strong className="capitalize">{prefs.goal.replace("-", " ")}</strong> · Budget:{" "}
                <strong>{formatInrCompact(prefs.totalBudgetInr)}</strong> · Immediate:{" "}
                <strong>{formatInrCompact(prefs.immediateCapitalInr)}</strong> · Horizon:{" "}
                <strong>{prefs.holdingYears} yrs</strong> · Status:{" "}
                <strong className="uppercase">{prefs.residencyStatus.replace("-", " ")}</strong>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setStep(1);
                  setCompleted(false);
                }}
                className="rounded-lg border border-[#172820]/20 px-3.5 py-2 text-xs font-semibold text-[#172820] hover:border-[#947347]"
              >
                Edit Answers
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="rounded-lg border border-[#172820]/20 px-3.5 py-2 text-xs font-medium text-[#4C5851] hover:text-[#172820]"
              >
                Reset
              </button>
            </div>
          </div>

          {/* FEMA Legal Disclosure Banner when NRI/Foreign */}
          {result.femaDisclosure && (
            <div className="flex items-start gap-3 rounded-2xl border border-[#8C5A10]/40 bg-[#EFE8DA] p-4 text-xs text-[#172820]">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#8C5A10]" />
              <div>
                <p className="font-semibold">FEMA / Statutory Eligibility Filter Applied</p>
                <p className="mt-1 leading-relaxed text-[#36453D]">{result.femaDisclosure}</p>
              </div>
            </div>
          )}

          {/* Explainable Interactive Priority Sliders */}
          <div className="rounded-2xl border border-[#172820]/14 bg-[#FCFAF6] p-5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#172820]">
              <SlidersHorizontal className="h-4 w-4 text-[#947347]" />
              <span>Adjust Priority Weights (Updates Top 3 Matches Instantly — Zero Commission Bias)</span>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-4">
              {(
                [
                  { key: "appreciation", label: "Appreciation Focus" },
                  { key: "peaceAndNature", label: "Peace & Nature" },
                  { key: "connectivity", label: "Connectivity" },
                  { key: "cashflowAndLiquidity", label: "Income & Liquidity" },
                ] as const
              ).map((w) => (
                <div key={w.key}>
                  <div className="flex justify-between text-[11px] font-medium text-[#36453D]">
                    <span>{w.label}</span>
                    <span className="num-tabular font-semibold">{prefs.weights[w.key]}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={prefs.weights[w.key]}
                    onChange={(e) => {
                      const next = {
                        ...prefs,
                        weights: { ...prefs.weights, [w.key]: Number(e.target.value) },
                      };
                      persistPrefs(next, true);
                    }}
                    className="mt-1.5 w-full accent-[#172820]"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Excluded Summary (Hard Constraints) */}
          {result.exclusionSummary.length > 0 && (
            <div className="rounded-xl border border-[#172820]/12 bg-[#EFE8DA]/60 px-4 py-3 text-xs text-[#36453D]">
              <span className="font-semibold text-[#172820]">Hard Constraints Applied:</span>{" "}
              {result.exclusionSummary.join(" • ")}
            </div>
          )}

          {/* Top 3 Recommendations or Honest No-Match State */}
          {result.matches.length === 0 ? (
            <div className="rounded-2xl border border-[#9B2C2C]/35 bg-[#FCFAF6] p-8 text-center">
              <p className="font-display text-2xl font-semibold text-[#172820]">
                No currently available property satisfies every hard constraint
              </p>
              <p className="mx-auto mt-2 max-w-xl text-sm text-[#4C5851]">
                Under your stated budget, EMI ceiling, destination belt, and FEMA eligibility rules, zero active parcels match without over-stretching cashflow or breaking land-use law. Adjust your constraints or register destination interest below.
              </p>
              <div className="mt-5 flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setStep(2);
                    setCompleted(false);
                  }}
                  className="lr-ink-btn rounded-lg px-5 py-2.5 text-xs font-semibold"
                >
                  Adjust Budget or Constraints
                </button>
                <Link
                  href="/contact"
                  className="rounded-lg border border-[#172820]/20 px-5 py-2.5 text-xs font-semibold text-[#172820]"
                >
                  Speak to Advisory Desk
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-2xl font-semibold text-[#172820]">
                  Top {result.matches.length} Evidence-Matched Opportunities
                </h2>
                {result.matches.length >= 2 && (
                  <Link
                    href={`/compare?ids=${compareIds}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#947347] bg-[#FCFAF6] px-4 py-2 text-xs font-semibold text-[#172820] hover:bg-[#172820] hover:!text-[#FCFAF6]"
                  >
                    <Scale className="h-3.5 w-3.5" />
                    Compare All {result.matches.length} Side-by-Side
                  </Link>
                )}
              </div>

              <div className="grid gap-5 lg:grid-cols-3">
                {result.matches.map((m, idx) => (
                  <article
                    key={m.property.id}
                    className="flex flex-col justify-between rounded-2xl border border-[#172820]/15 bg-[#FCFAF6] p-5"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-[#172820] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#E2C188]">
                          Match #{idx + 1} · Fit {m.fitScore}/100
                        </span>
                        <span className="text-[11px] font-semibold text-[#745834]">
                          {m.property.assetClass}
                        </span>
                      </div>

                      <h3 className="font-display mt-3 text-xl font-semibold text-[#172820]">
                        {m.property.title}
                      </h3>
                      <p className="mt-1 text-xs text-[#4C5851]">{m.whyLocationFits}</p>

                      {/* 3 Critical Numbers */}
                      <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-[#172820]/12 bg-[#F7F3EA] p-3 text-center">
                        <div>
                          <div className="text-[10px] uppercase text-[#4C5851]">Immediate Cash</div>
                          <div className="num-tabular text-xs font-bold text-[#172820]">
                            {formatInrCompact(m.immediateCapitalInr)}
                          </div>
                        </div>
                        <div>
                          <div className="text-[10px] uppercase text-[#4C5851]">Est. EMI / Mo</div>
                          <div className="num-tabular text-xs font-bold text-[#172820]">
                            {m.estimatedMonthlyEmiInr > 0
                              ? formatInrCompact(m.estimatedMonthlyEmiInr)
                              : "All Cash"}
                          </div>
                        </div>
                        <div>
                          <div className="text-[10px] uppercase text-[#4C5851]">{prefs.holdingYears}Y Break-Even</div>
                          <div className="num-tabular text-xs font-bold text-[#17634B]">
                            {formatInrCompact(m.breakEvenGrossSalePriceInr)}
                          </div>
                        </div>
                      </div>

                      <dl className="mt-4 space-y-2 text-xs text-[#36453D]">
                        <div>
                          <dt className="font-semibold text-[#172820]">Why this property fits:</dt>
                          <dd>{m.whyPropertyFits}</dd>
                        </div>
                        <div>
                          <dt className="font-semibold text-[#8C5A10]">Main trade-off:</dt>
                          <dd>{m.mainTradeOff}</dd>
                        </div>
                        <div>
                          <dt className="font-semibold text-[#9B2C2C]">Principal risk:</dt>
                          <dd>{m.principalRisk}</dd>
                        </div>
                        <div>
                          <dt className="font-semibold text-[#4C5851]">Missing evidence:</dt>
                          <dd>{m.missingEvidence}</dd>
                        </div>
                      </dl>
                    </div>

                    <div className="mt-5 space-y-2 border-t border-[#172820]/10 pt-4">
                      <p className="flex items-start gap-1.5 text-[11px] text-[#17634B]">
                        <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span>{m.femaStatus}</span>
                      </p>
                      <div className="flex gap-2">
                        <Link
                          href={`/property/${m.property.slug}`}
                          className="lr-ink-btn flex-1 rounded-lg py-2.5 text-center text-xs font-semibold"
                        >
                          Inspect 3D &amp; Dossier
                        </Link>
                        <Link
                          href={`/roi?slug=${m.property.slug}`}
                          className="rounded-lg border border-[#172820]/20 px-3 py-2.5 text-xs font-semibold text-[#172820] hover:border-[#947347]"
                        >
                          ROI Lab
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
