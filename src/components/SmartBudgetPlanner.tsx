"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Compass, ArrowUpRight, Wallet, TrendingUp, Coins } from "lucide-react";
import {
  buildBudgetAllocationPlan,
  type AllocationGoal,
} from "@/lib/algorithm";
import { ASSET_CLASS_META, formatInrCompact, formatInrFull } from "@/lib/format";
import type { Property } from "@/lib/types";

interface SmartBudgetPlannerProps {
  properties: Property[];
  onFocusProperty?: (property: Property) => void;
}

const PRESET_BUDGETS = [
  { label: "₹45 L (Min)", value: 4_500_000 },
  { label: "₹75 L", value: 7_500_000 },
  { label: "₹1 Cr", value: 10_000_000 },
  { label: "₹2.5 Cr", value: 25_000_000 },
  { label: "₹5 Cr", value: 50_000_000 },
];

export function SmartBudgetPlanner({
  properties,
  onFocusProperty,
}: SmartBudgetPlannerProps) {
  const [budgetInr, setBudgetInr] = useState<number>(7_500_000);
  const [goal, setGoal] = useState<AllocationGoal>("balanced");

  const plan = useMemo(
    () => buildBudgetAllocationPlan(properties, budgetInr, goal),
    [properties, budgetInr, goal]
  );

  if (properties.length === 0) return null;

  return (
    <div className="valera-surface rounded-3xl border border-[#D9B664]/25 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#D9B664]">
            <Wallet className="h-3.5 w-3.5" />
            Data-Driven Capital Allocator
          </span>
          <h2 className="font-display mt-0.5 text-2xl font-semibold text-white">
            Where Should You Invest {formatInrCompact(budgetInr)}?
          </h2>
          <p className="text-xs text-zinc-400">
            Select your budget and goal to see exact monthly rental income, annual
            appreciation, and optimal area split.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ["balanced", "Balanced Wealth"],
              ["income", "Max Monthly Rent"],
              ["growth", "Max Appreciation"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setGoal(key)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                goal === key
                  ? "bg-[#310D19] !text-[#E2C188]"
                  : "border border-[#8B7350]/25 bg-[#F7F3EA] text-[#211D1A] hover:border-[#B99A61] [[data-theme=dark]_&]:bg-[#230811] [[data-theme=dark]_&]:text-[#FCFAF6]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Budget Selector & Summary KPIs */}
      <div className="mt-5 grid gap-5 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-5">
          <div className="flex flex-wrap gap-2">
            {PRESET_BUDGETS.map((p) => (
              <button
                key={p.value}
                type="button"
                onClick={() => setBudgetInr(p.value)}
                className={`num-tabular rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  budgetInr === p.value
                    ? "border border-[#D9B664] bg-[#D9B664]/15 text-[#E6CA82]"
                    : "border border-white/10 bg-[#050A08] text-zinc-300 hover:border-white/25"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div>
            <div className="mb-1 flex justify-between text-xs text-zinc-400">
              <span>Custom Investment Amount</span>
              <span className="num-tabular font-bold text-white">
                {formatInrFull(budgetInr)}
              </span>
            </div>
            <input
              type="range"
              min={4_500_000}
              max={50_000_000}
              step={500_000}
              value={budgetInr}
              onChange={(e) => setBudgetInr(Number(e.target.value))}
              className="w-full accent-emerald-500"
            />
          </div>

          <div className="num-tabular grid grid-cols-3 gap-2.5 rounded-2xl border border-white/10 bg-[#050A08] p-3.5">
            <div>
              <span className="block text-[10px] text-zinc-500">Est. Monthly Rent</span>
              <span className="text-sm font-bold text-emerald-400">
                {formatInrCompact(plan.totalMonthlyRental)}/mo
              </span>
            </div>
            <div>
              <span className="block text-[10px] text-zinc-500">Blended IRR</span>
              <span className="text-sm font-bold text-[#E6CA82]">
                {plan.blendedIrrPct}% p.a.
              </span>
            </div>
            <div>
              <span className="block text-[10px] text-zinc-500">5Y Est. Wealth</span>
              <span className="text-sm font-bold text-white">
                {formatInrCompact(plan.total5YWealth)}
              </span>
            </div>
          </div>
        </div>

        {/* Recommended Allocation Cards */}
        <div className="grid gap-3 sm:grid-cols-3 lg:col-span-7">
          {plan.items.map((item) => {
            const meta = ASSET_CLASS_META[item.property.assetClass];
            return (
              <div
                key={item.property.id}
                className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#050A08] p-3.5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      style={{ color: meta.badgeText }}
                      className="text-[10px] font-bold uppercase tracking-wider"
                    >
                      {item.property.assetClass} • {item.weightPct}%
                    </span>
                    <span className="num-tabular text-[11px] font-bold text-emerald-400">
                      {item.property.targetIrr}% IRR
                    </span>
                  </div>
                  <div className="mt-1 line-clamp-2 text-xs font-bold text-white">
                    {item.property.title}
                  </div>
                  <div className="mt-0.5 text-[10px] text-zinc-400">
                    {item.property.city}
                  </div>

                  <div className="num-tabular mt-3 space-y-1 border-t border-white/5 pt-2 text-[11px]">
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Allocate:</span>
                      <span className="font-bold text-white">
                        {formatInrCompact(item.allocatedAmount)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Monthly Rent:</span>
                      <span className="font-semibold text-emerald-400">
                        {item.monthlyRentalInr > 0
                          ? `${formatInrFull(item.monthlyRentalInr)}/mo`
                          : "Land Growth (0%)"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Annual Growth:</span>
                      <span className="font-semibold text-[#E6CA82]">
                        +{formatInrCompact(item.annualAppreciationInr)}/yr
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-1.5">
                  {onFocusProperty && (
                    <button
                      type="button"
                      onClick={() => onFocusProperty(item.property)}
                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-white/10 py-1.5 text-[10px] font-semibold text-zinc-300 hover:border-[#D9B664]/50 hover:text-[#E6CA82]"
                    >
                      <Compass className="h-3 w-3" />
                      Map
                    </button>
                  )}
                  <Link
                    href={`/properties/${item.property.slug}`}
                    className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-emerald-500/15 py-1.5 text-[10px] font-semibold text-emerald-300 hover:bg-emerald-500 hover:text-zinc-950"
                  >
                    <Coins className="h-3 w-3" />
                    Research
                    <ArrowUpRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2 text-[11px] text-zinc-400">
        <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />
        <span>
          Algorithmic split combines{" "}
          <strong className="text-zinc-200">immediate rental cashflow</strong> with{" "}
          <strong className="text-zinc-200">
            infrastructure-backed capital appreciation
          </strong>{" "}
          based on your selected budget.
        </span>
      </div>
    </div>
  );
}
