"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Briefcase,
  TrendingUp,
  Coins,
  Heart,
  Trash2,
  ArrowUpRight,
  LogIn,
  CalendarClock,
  Loader2,
  SlidersHorizontal,
  Check,
  X,
} from "lucide-react";
import { ASSET_CLASS_META, formatInrCompact } from "@/lib/format";
import { calculateRoiProjection } from "@/lib/roi";
import type { AssetClass, Inquiry, Investment, Property, User } from "@/lib/types";
import { PropertyCard } from "@/components/PropertyCard";

interface PortfolioSummary {
  totalInvested: number;
  projectedPortfolioValue: number;
  projectedNetProfit: number;
  annualRentalIncome: number;
  weightedIrr: number;
  holdingsCount: number;
  allocationByAssetClass: Record<string, number>;
}

export default function PortfolioPage() {
  const [user, setUser] = useState<User | null>(null);
  const [investments, setInvestments] = useState<(Investment & { property: Property })[]>(
    []
  );
  const [summary, setSummary] = useState<PortfolioSummary | null>(null);
  const [watchlist, setWatchlist] = useState<Property[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editYears, setEditYears] = useState<number>(5);
  const [editReinvest, setEditReinvest] = useState<boolean>(true);
  const [savingEdit, setSavingEdit] = useState<boolean>(false);
  const [savedOnboarding, setSavedOnboarding] = useState<{
    goal?: string;
    totalBudgetInr?: number;
    immediateCapitalInr?: number;
    holdingYears?: number;
    residencyStatus?: string;
  } | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("holr_onboarding_prefs_v1");
      if (raw) setSavedOnboarding(JSON.parse(raw));
    } catch {
      // ignore
    }
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const meRes = await fetch("/api/auth/me");
      const meData = await meRes.json();
      setUser(meData.user || null);

      if (!meData.user) {
        setInvestments([]);
        setSummary(null);
        setWatchlist([]);
        setInquiries([]);
        return;
      }

      const [invRes, watchRes, inqRes] = await Promise.all([
        fetch("/api/investments"),
        fetch("/api/watchlist"),
        fetch("/api/inquiries"),
      ]);

      if (invRes.ok) {
        const invData = await invRes.json();
        setInvestments(invData.investments || []);
        setSummary(invData.summary || null);
      }
      if (watchRes.ok) {
        const watchData = await watchRes.json();
        setWatchlist(watchData.items || []);
      }
      if (inqRes.ok) {
        const inqData = await inqRes.json();
        setInquiries(inqData.inquiries || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    const handler = () => loadData();
    window.addEventListener("valera:auth-changed", handler);
    window.addEventListener("valera:portfolio-changed", handler);
    window.addEventListener("valera:watchlist-changed", handler);
    return () => {
      window.removeEventListener("valera:auth-changed", handler);
      window.removeEventListener("valera:portfolio-changed", handler);
      window.removeEventListener("valera:watchlist-changed", handler);
    };
  }, [loadData]);

  async function handleRemoveInvestment(id: number) {
    const res = await fetch(`/api/investments?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setConfirmDeleteId(null);
      window.dispatchEvent(new Event("valera:portfolio-changed"));
      loadData();
    }
  }

  function startEditInvestment(inv: Investment) {
    setEditingId(inv.id);
    setEditYears(inv.holdingYears);
    setEditReinvest(inv.reinvestYield);
    setConfirmDeleteId(null);
  }

  async function handleSaveEdit(id: number) {
    setSavingEdit(true);
    try {
      const res = await fetch("/api/investments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          holdingYears: editYears,
          reinvestYield: editReinvest,
        }),
      });
      if (res.ok) {
        setEditingId(null);
        window.dispatchEvent(new Event("valera:portfolio-changed"));
        loadData();
      }
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleToggleWatchlist(propertyId: number) {
    const res = await fetch("/api/watchlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ propertyId }),
    });
    if (res.ok) {
      window.dispatchEvent(new Event("valera:watchlist-changed"));
      loadData();
    }
  }

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-emerald-400" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <div className="rounded-3xl border border-amber-400/30 bg-[#0D1714] p-8 sm:p-12">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
            <Briefcase className="h-7 w-7" />
          </div>
          <h1 className="mt-5 text-2xl font-bold text-white sm:text-3xl">
            Luxmi Raadha Client Wealth Terminal
          </h1>
          <p className="mt-2 text-sm text-zinc-400">
            Sign in to view your real estate portfolio allocations, annual rental
            cashflows, asset-class mix, and saved watchlist. You can test instantly
            with our pre-funded Demo Investor account.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event("valera:open-auth"))}
              className="valera-gold-pill inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold"
            >
              <LogIn className="h-4 w-4" />
              1-Click Demo / Quick Login
            </button>
            <Link
              href="/auth"
              className="inline-flex items-center gap-2 rounded-xl border border-[#D9B664]/45 bg-[#D9B664]/10 px-5 py-3 text-sm font-semibold text-[#E6CA82] hover:bg-[#D9B664]/20"
            >
              Full Sign Up / Login Page
            </Link>
            <Link
              href="/explore"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-5 py-3 text-sm font-semibold text-zinc-200 hover:bg-white/5"
            >
              Explore Map Deals
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const totalInvested = summary?.totalInvested || 0;
  const allocationEntries = Object.entries(summary?.allocationByAssetClass || {});

  const portfolioTimeline = [1, 2, 3, 4, 5].map((year) => {
    let totalWealth = 0;
    let totalRent = 0;
    for (const inv of investments) {
      const proj = calculateRoiProjection({
        principal: inv.amountInr,
        years: year,
        rentalYieldPct: inv.property.rentalYieldPct,
        appreciationPct: inv.property.appreciationPct,
        reinvestYield: inv.reinvestYield,
      });
      totalWealth += proj.finalTotalWealth;
      totalRent += proj.totalRentalEarned;
    }
    return { year, totalWealth, totalRent };
  });
  const maxTimelineWealth = Math.max(
    1,
    ...portfolioTimeline.map((t) => t.totalWealth)
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-amber-300">
            Investor Portfolio Desk
          </span>
          <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
            Welcome back, {user.name}
          </h1>
        </div>
        <Link
          href="/explore"
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-bold text-zinc-950 hover:bg-emerald-400"
        >
          + Allocate New Asset
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Saved Personalized Match Blueprint (from Find My Match onboarding) */}
      {savedOnboarding && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#947347]/40 bg-[#EFE8DA] p-4 text-xs">
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#745834]">
              Your Saved Match Blueprint
            </span>
            <p className="mt-1 font-medium text-[#172820]">
              Goal: <strong className="capitalize">{(savedOnboarding.goal || "wealth").replace("-", " ")}</strong> · Budget:{" "}
              <strong>{formatInrCompact(savedOnboarding.totalBudgetInr || 0)}</strong> · Horizon:{" "}
              <strong>{savedOnboarding.holdingYears || 5} yrs</strong> · Eligibility:{" "}
              <strong className="uppercase">{(savedOnboarding.residencyStatus || "resident-indian").replace("-", " ")}</strong>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/find-my-match"
              className="lr-ink-btn rounded-lg px-3.5 py-2 text-xs font-semibold"
            >
              View Recommended Parcels
            </Link>
            <Link
              href="/compare"
              className="rounded-lg border border-[#172820]/20 bg-[#FCFAF6] px-3.5 py-2 text-xs font-semibold text-[#172820]"
            >
              Compare Matrix
            </Link>
          </div>
        </div>
      )}

      {/* Portfolio KPI Cards */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-white/10 bg-[#0D1714] p-5">
          <span className="text-xs text-zinc-400">Total Invested Capital</span>
          <div className="mt-1.5 text-2xl font-bold text-white">
            {formatInrCompact(totalInvested)}
          </div>
          <span className="mt-1 block text-xs text-zinc-500">
            Across {summary?.holdingsCount || 0} active tranches
          </span>
        </div>

        <div className="rounded-2xl border border-emerald-500/25 bg-[#0D1714] p-5">
          <span className="text-xs text-zinc-400">Projected Maturity Value</span>
          <div className="mt-1.5 text-2xl font-bold text-emerald-400">
            {formatInrCompact(summary?.projectedPortfolioValue || 0)}
          </div>
          <span className="mt-1 block text-xs text-emerald-300/80">
            +{formatInrCompact(summary?.projectedNetProfit || 0)} net wealth gain
          </span>
        </div>

        <div className="rounded-2xl border border-amber-500/25 bg-[#0D1714] p-5">
          <span className="text-xs text-zinc-400">Est. Annual Rental Yield</span>
          <div className="mt-1.5 text-2xl font-bold text-amber-300">
            {formatInrCompact(summary?.annualRentalIncome || 0)}/yr
          </div>
          <span className="mt-1 block text-xs text-zinc-500">
            Distributed quarterly / reinvested
          </span>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#0D1714] p-5">
          <span className="text-xs text-zinc-400">Blended Portfolio IRR</span>
          <div className="mt-1.5 flex items-center gap-2 text-2xl font-bold text-white">
            <TrendingUp className="h-5 w-5 text-emerald-400" />
            {summary?.weightedIrr || 0}% p.a.
          </div>
          <span className="mt-1 block text-xs text-zinc-500">
            Weighted by capital allocation
          </span>
        </div>
      </div>

      {/* Asset Allocation Bar + 5Y Portfolio Wealth Trajectory */}
      {totalInvested > 0 && (
        <div className="mt-6 grid gap-5 lg:grid-cols-12">
          <div className="rounded-2xl border border-white/10 bg-[#0D1714] p-5 lg:col-span-6">
            <h2 className="text-sm font-bold text-white">
              Portfolio Allocation by Real Estate Class
            </h2>
            <div className="mt-3 flex h-3.5 w-full overflow-hidden rounded-full bg-[#070D0B]">
              {allocationEntries.map(([cls, amt]) => {
                const pct = (amt / totalInvested) * 100;
                const meta = ASSET_CLASS_META[cls as AssetClass];
                return (
                  <div
                    key={cls}
                    style={{ width: `${pct}%`, backgroundColor: meta?.color || "#10b981" }}
                    title={`${cls}: ${pct.toFixed(1)}%`}
                  />
                );
              })}
            </div>
            <div className="mt-3 flex flex-wrap gap-4 text-xs">
              {allocationEntries.map(([cls, amt]) => {
                const pct = ((amt / totalInvested) * 100).toFixed(1);
                const meta = ASSET_CLASS_META[cls as AssetClass];
                return (
                  <span key={cls} className="inline-flex items-center gap-2 text-zinc-300">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: meta?.color || "#10b981" }}
                    />
                    <strong>{cls}:</strong> {formatInrCompact(amt)} ({pct}%)
                  </span>
                );
              })}
            </div>
          </div>

          <div className="num-tabular rounded-2xl border border-white/10 bg-[#0D1714] p-5 lg:col-span-6">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-white">
                5-Year Blended Portfolio Trajectory
              </h2>
              <span className="text-[11px] font-semibold text-emerald-400">
                Y5: {formatInrCompact(portfolioTimeline[4]?.totalWealth || 0)}
              </span>
            </div>
            <div className="mt-3 grid grid-cols-5 items-end gap-2.5 h-24">
              {portfolioTimeline.map((pt) => {
                const h = Math.max(18, Math.round((pt.totalWealth / maxTimelineWealth) * 100));
                return (
                  <div key={pt.year} className="flex h-full flex-col items-center justify-end">
                    <span className="mb-1 text-[10px] font-semibold text-zinc-300">
                      {formatInrCompact(pt.totalWealth)}
                    </span>
                    <div
                      className="w-full max-w-[44px] rounded-t-md bg-gradient-to-t from-emerald-600 to-[#D9B664]"
                      style={{ height: `${h}%` }}
                    />
                    <span className="mt-1 text-[10px] text-zinc-500">Y{pt.year}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Active Investments */}
      <section className="mt-8">
        <div className="mb-4 flex items-center gap-2">
          <Coins className="h-5 w-5 text-emerald-400" />
          <h2 className="text-lg font-bold text-white">Active Asset Holdings</h2>
        </div>

        {investments.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#0D1714] p-8 text-center">
            <p className="text-sm text-zinc-300">
              No active holdings yet. Explore curated deals on the map to reserve
              your first allocation.
            </p>
            <Link
              href="/explore"
              className="mt-4 inline-block rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-bold text-zinc-950"
            >
              Browse Properties
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {investments.map((inv) => {
              const meta = ASSET_CLASS_META[inv.property.assetClass];
              return (
                <div
                  key={inv.id}
                  className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0D1714] p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span
                        style={{
                          backgroundColor: meta.bgTint,
                          color: meta.badgeText,
                        }}
                        className="inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                      >
                        {inv.property.assetClass}
                      </span>
                      <Link
                        href={`/properties/${inv.property.slug}`}
                        className="mt-2 block text-base font-bold text-white hover:text-amber-300"
                      >
                        {inv.property.title}
                      </Link>
                      <span className="text-xs text-zinc-400">
                        {inv.property.microMarket}, {inv.property.city}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => startEditInvestment(inv)}
                        title="Edit horizon or reinvestment"
                        className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/5 hover:text-[#E6CA82]"
                      >
                        <SlidersHorizontal className="h-4 w-4" />
                      </button>

                      {confirmDeleteId === inv.id ? (
                        <div className="flex items-center gap-1 rounded-lg border border-red-500/35 bg-red-500/10 px-2 py-1 text-[11px]">
                          <button
                            type="button"
                            onClick={() => handleRemoveInvestment(inv.id)}
                            className="font-bold text-red-300 hover:text-red-200"
                          >
                            Remove
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="text-zinc-400 hover:text-white"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(inv.id)}
                          title="Remove allocation"
                          className="rounded-lg p-1.5 text-zinc-500 hover:bg-red-500/10 hover:text-red-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {editingId === inv.id && (
                    <div className="mt-3 rounded-xl border border-[#D9B664]/35 bg-[#070D0B] p-3 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label className="text-zinc-300">
                          Horizon: <strong className="text-white">{editYears} Yrs</strong>
                        </label>
                        <input
                          type="range"
                          min={1}
                          max={15}
                          step={1}
                          value={editYears}
                          onChange={(e) => setEditYears(Number(e.target.value))}
                          className="w-36 accent-emerald-500"
                        />
                      </div>
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <label className="flex cursor-pointer items-center gap-2 text-zinc-300">
                          <input
                            type="checkbox"
                            checked={editReinvest}
                            onChange={(e) => setEditReinvest(e.target.checked)}
                            className="accent-emerald-500"
                          />
                          Reinvest Rental Yield
                        </label>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="rounded-lg border border-white/10 px-2.5 py-1 text-[11px] text-zinc-400"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            disabled={savingEdit}
                            onClick={() => handleSaveEdit(inv.id)}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-2.5 py-1 text-[11px] font-bold text-zinc-950"
                          >
                            <Check className="h-3 w-3" />
                            Save
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-white/5 bg-[#070D0B] p-3 text-xs">
                    <div>
                      <span className="block text-[10px] text-zinc-500">Invested</span>
                      <span className="font-bold text-white">
                        {formatInrCompact(inv.amountInr)}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-zinc-500">
                        Horizon ({inv.holdingYears}Y)
                      </span>
                      <span className="font-bold text-emerald-400">
                        {inv.property.targetIrr}% IRR
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-zinc-500">
                        Projected Value
                      </span>
                      <span className="font-bold text-amber-300">
                        {formatInrCompact(inv.projectedValueInr)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Watchlist */}
      <section className="mt-10">
        <div className="mb-4 flex items-center gap-2">
          <Heart className="h-5 w-5 text-amber-400" />
          <h2 className="text-lg font-bold text-white">Saved Watchlist</h2>
        </div>
        {watchlist.length === 0 ? (
          <p className="rounded-2xl border border-white/10 bg-[#0D1714] p-6 text-xs text-zinc-400">
            No saved properties yet. Tap the heart icon on any deal in Map Explorer
            to track it here.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {watchlist.map((prop) => (
              <PropertyCard
                key={prop.id}
                property={prop}
                saved
                onToggleWatchlist={handleToggleWatchlist}
              />
            ))}
          </div>
        )}
      </section>

      {/* Scheduled Inquiries */}
      {inquiries.length > 0 && (
        <section className="mt-10">
          <div className="mb-4 flex items-center gap-2">
            <CalendarClock className="h-5 w-5 text-emerald-400" />
            <h2 className="text-lg font-bold text-white">
              Scheduled Advisor Briefings &amp; Site Visits
            </h2>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {inquiries.map((inq) => (
              <div
                key={inq.id}
                className="rounded-2xl border border-white/10 bg-[#0D1714] p-4 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white">
                    {inq.propertyTitle || "General Wealth Allocation Briefing"}
                  </span>
                  <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                    {inq.status}
                  </span>
                </div>
                <p className="mt-1 text-zinc-400">{inq.message}</p>
                <div className="mt-2 text-zinc-500">
                  Budget: {inq.investmentBudget} • Phone: {inq.phone}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
