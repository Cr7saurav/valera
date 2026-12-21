"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Search,
  SlidersHorizontal,
  Plus,
  X,
  Loader2,
  MapPin,
  Sparkles,
  Wallet,
  TrendingUp,
  LayoutGrid,
  Map as MapIcon,
  Columns2,
  Building2,
} from "lucide-react";
import { motion } from "framer-motion";
import { ASSET_CLASSES, type AssetClass, type Property } from "@/lib/types";
import { LOCATION_HUBS, TOP_DEVELOPERS } from "@/lib/builders";
import { formatInrCompact } from "@/lib/format";
import { calculateRoiProjection } from "@/lib/roi";
import { PropertyCard } from "@/components/PropertyCard";
import { DynamicPropertyMap } from "@/components/DynamicPropertyMap";
import { CompareDrawer } from "@/components/CompareDrawer";
import { SmartBudgetPlanner } from "@/components/SmartBudgetPlanner";
import { ComingSoonInterestCard } from "@/components/ComingSoonInterestCard";

function ExploreContent() {
  const searchParams = useSearchParams();
  const urlAssetClass = searchParams.get("assetClass") || "All";
  const urlQuery = searchParams.get("q") || "";
  const urlCity = searchParams.get("city") || "All";
  const urlDeveloper = searchParams.get("developer") || "All";
  const urlLocationHub = searchParams.get("locationHub") || "all";

  const [assetClass, setAssetClass] = useState<string>(urlAssetClass);
  const [city, setCity] = useState<string>(urlCity);
  const [developer, setDeveloper] = useState<string>(urlDeveloper);
  const [locationHub, setLocationHub] = useState<string>(urlLocationHub);
  const [minRoi, setMinRoi] = useState<number>(0);
  const [maxMinInvestment, setMaxMinInvestment] = useState<number>(0);
  const [sort, setSort] = useState<string>("irr_desc");
  const [query, setQuery] = useState<string>(urlQuery);
  const [mobileView, setMobileView] = useState<"split" | "cards" | "map">("cards");

  useEffect(() => {
    setAssetClass(urlAssetClass);
    setCity(urlCity);
    setDeveloper(urlDeveloper);
    setLocationHub(urlLocationHub);
    setQuery(urlQuery);
  }, [urlAssetClass, urlCity, urlDeveloper, urlLocationHub, urlQuery]);

  const [properties, setProperties] = useState<Property[]>([]);
  const [allCatalogCount, setAllCatalogCount] = useState<number>(0);
  const [categoryCounts, setCategoryCounts] = useState<Record<string, number>>({});
  const [locationCounts, setLocationCounts] = useState<Record<string, number>>({});
  const [developerCounts, setDeveloperCounts] = useState<Record<string, number>>({});
  const [cities, setCities] = useState<string[]>([]);
  const [watchlistIds, setWatchlistIds] = useState<number[]>([]);
  const [compareItems, setCompareItems] = useState<Property[]>([]);
  const [selectedPropertyId, setSelectedPropertyId] = useState<number | null>(null);
  const [focusRegion, setFocusRegion] = useState<{
    lat: number;
    lng: number;
    zoom: number;
    ts: number;
  } | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [addModalOpen, setAddModalOpen] = useState<boolean>(false);
  const [showPlanner, setShowPlanner] = useState<boolean>(false);

  const [newAsset, setNewAsset] = useState({
    title: "",
    assetClass: "Residential" as AssetClass,
    city: "",
    state: "",
    microMarket: "",
    latitude: "19.0760",
    longitude: "72.8777",
    areaDisplay: "",
    totalValuationInr: "150000000",
    minInvestmentInr: "4500000",
    rentalYieldPct: "6.0",
    appreciationPct: "10.0",
    holdingPeriodYears: "5",
    summary: "",
  });
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");

  const fetchProperties = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (assetClass !== "All") params.set("assetClass", assetClass);
      if (city !== "All") params.set("city", city);
      if (developer !== "All") params.set("developer", developer);
      if (locationHub !== "all") params.set("locationHub", locationHub);
      if (minRoi > 0) params.set("minRoi", String(minRoi));
      if (maxMinInvestment > 0) params.set("maxMinInvestment", String(maxMinInvestment));
      if (sort) params.set("sort", sort);
      if (query.trim()) params.set("q", query.trim());

      const res = await fetch(`/api/properties?${params.toString()}`);
      const data = await res.json();
      setProperties(data.properties || []);
      setCities(data.meta?.cities || []);
      setAllCatalogCount(data.meta?.totalCatalog || 0);
      setCategoryCounts(data.meta?.categoryCounts || {});
      setLocationCounts(data.meta?.locationCounts || {});
      setDeveloperCounts(data.meta?.developerCounts || {});
    } catch (err) {
      console.error("Failed to fetch properties", err);
    } finally {
      setLoading(false);
    }
  }, [assetClass, city, developer, locationHub, minRoi, maxMinInvestment, sort, query]);

  const fetchWatchlist = useCallback(async () => {
    try {
      const res = await fetch("/api/watchlist");
      if (res.ok) {
        const data = await res.json();
        setWatchlistIds(data.propertyIds || []);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    fetchProperties();
  }, [fetchProperties]);

  useEffect(() => {
    fetchWatchlist();
    const handler = () => fetchWatchlist();
    window.addEventListener("valera:auth-changed", handler);
    return () => window.removeEventListener("valera:auth-changed", handler);
  }, [fetchWatchlist]);

  async function handleToggleWatchlist(propertyId: number) {
    const res = await fetch("/api/watchlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ propertyId }),
    });
    if (res.status === 401) {
      window.dispatchEvent(new Event("valera:open-auth"));
      return;
    }
    if (res.ok) {
      const data = await res.json();
      setWatchlistIds((prev) =>
        data.saved
          ? Array.from(new Set([...prev, propertyId]))
          : prev.filter((id) => id !== propertyId)
      );
      window.dispatchEvent(new Event("valera:watchlist-changed"));
    }
  }

  function handleToggleCompare(property: Property) {
    setCompareItems((prev) => {
      if (prev.some((p) => p.id === property.id)) {
        return prev.filter((p) => p.id !== property.id);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), property];
      }
      return [...prev, property];
    });
  }

  function applyQuickPreset(preset: "cashflow" | "growth" | "starter" | "reset") {
    if (preset === "reset") {
      setAssetClass("All");
      setCity("All");
      setDeveloper("All");
      setLocationHub("all");
      setMinRoi(0);
      setMaxMinInvestment(0);
      setSort("irr_desc");
      setQuery("");
      return;
    }
    if (preset === "cashflow") {
      setAssetClass("All");
      setMinRoi(15);
      setMaxMinInvestment(0);
      setSort("yield_desc");
    } else if (preset === "growth") {
      setAssetClass("Plot");
      setMinRoi(18);
      setMaxMinInvestment(0);
      setSort("irr_desc");
    } else if (preset === "starter") {
      setAssetClass("All");
      setMinRoi(0);
      setMaxMinInvestment(5_500_000);
      setSort("min_asc");
    }
  }

  async function handleCreateAsset(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    setCreateError("");
    try {
      const res = await fetch("/api/properties", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newAsset,
          latitude: Number(newAsset.latitude),
          longitude: Number(newAsset.longitude),
          totalValuationInr: Number(newAsset.totalValuationInr),
          minInvestmentInr: Number(newAsset.minInvestmentInr),
          rentalYieldPct: Number(newAsset.rentalYieldPct),
          appreciationPct: Number(newAsset.appreciationPct),
          holdingPeriodYears: Number(newAsset.holdingPeriodYears),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCreateError(data.error || "Unable to create asset");
        return;
      }
      setAddModalOpen(false);
      setAssetClass("All");
      await fetchProperties();
      if (data.property?.id) {
        setSelectedPropertyId(data.property.id);
      }
    } catch {
      setCreateError("Network error creating asset");
    } finally {
      setCreating(false);
    }
  }

  const areaIntelligence = useMemo(() => {
    if (properties.length === 0) return null;
    const avgYield = Number(
      (
        properties.reduce((s, p) => s + p.rentalYieldPct, 0) / properties.length
      ).toFixed(1)
    );
    const avgApp = Number(
      (
        properties.reduce((s, p) => s + p.appreciationPct, 0) / properties.length
      ).toFixed(1)
    );
    const avgIrr = Number(
      (
        properties.reduce((s, p) => s + p.targetIrr, 0) / properties.length
      ).toFixed(1)
    );
    const sample5Y = calculateRoiProjection({
      principal: 4_500_000,
      years: 5,
      rentalYieldPct: avgYield,
      appreciationPct: avgApp,
      reinvestYield: true,
    });
    const monthlyRentOn45L = Math.round((4_500_000 * (avgYield / 100)) / 12);
    return {
      avgYield,
      avgApp,
      avgIrr,
      monthlyRentOn45L,
      wealth5YOn45L: sample5Y.finalTotalWealth,
    };
  }, [properties]);

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 pb-24 sm:px-6 md:pb-12">
      {/* Institutional Deal Room Header & Filters */}
      <div className="valera-surface rounded-3xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D9B664]">
              Geospatial Asset Discovery
            </span>
            <h1 className="font-display mt-0.5 text-2xl font-semibold text-white sm:text-3xl">
              Luxmi Raadha Live Map &amp; Deal Room
            </h1>
            <p className="text-xs text-zinc-400">
              Select any area or asset class to inspect live rental yields,
              connectivity, upcoming catalysts, and 5-year wealth projections.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowPlanner((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition ${
                showPlanner
                  ? "border-emerald-400 bg-emerald-500 text-zinc-950"
                  : "border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20"
              }`}
            >
              <Wallet className="h-3.5 w-3.5" />
              {showPlanner ? "Hide Budget Planner" : "Where to Invest My Budget?"}
            </button>
            <button
              type="button"
              onClick={() => setAddModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D9B664]/45 bg-[#D9B664]/10 px-4 py-2 text-xs font-semibold text-[#E6CA82] transition hover:bg-[#D9B664] hover:text-zinc-950"
            >
              <Plus className="h-4 w-4" />
              List New Asset
            </button>
          </div>
        </div>

        {/* Category Pills + Quick Strategy Presets */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex w-full flex-nowrap gap-2 overflow-x-auto pb-1 sm:w-auto sm:flex-wrap sm:overflow-visible sm:pb-0">
            {["All", ...ASSET_CLASSES].map((cls) => {
              const catCount =
                cls === "All" ? allCatalogCount : categoryCounts[cls];
              const isComingSoon = cls !== "All" && catCount === 0;

              return (
                <button
                  key={cls}
                  type="button"
                  onClick={() => {
                    setAssetClass(cls);
                    setMaxMinInvestment(0);
                  }}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    assetClass === cls
                      ? "bg-emerald-500 text-zinc-950 shadow-sm shadow-emerald-500/30"
                      : "border border-white/10 bg-[#050A08] text-zinc-300 hover:border-emerald-500/45"
                  }`}
                >
                  <span>{cls}</span>
                  {catCount !== undefined && catCount > 0 ? (
                    <span className="opacity-75">({catCount})</span>
                  ) : null}
                  {isComingSoon && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider ${
                        assetClass === cls
                          ? "bg-zinc-950/20 text-zinc-950"
                          : "bg-[#D9B664]/20 text-[#E6CA82]"
                      }`}
                    >
                      Coming Soon
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="inline-flex items-center gap-1 text-zinc-400">
              <Sparkles className="h-3.5 w-3.5 text-[#E6CA82]" />
              Quick Pick:
            </span>
            <button
              type="button"
              onClick={() => applyQuickPreset("cashflow")}
              className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-zinc-300 hover:border-emerald-500/40 hover:text-emerald-300"
            >
              High Rental Yield
            </button>
            <button
              type="button"
              onClick={() => applyQuickPreset("growth")}
              className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-zinc-300 hover:border-[#D9B664]/45 hover:text-[#E6CA82]"
            >
              18%+ Growth Plots
            </button>
            <button
              type="button"
              onClick={() => applyQuickPreset("starter")}
              className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-zinc-300 hover:border-emerald-500/40 hover:text-white"
            >
              ₹45L–₹55L Base Ticket
            </button>
          </div>
        </div>

        {/* Location Hub Interactive Pills */}
        <div className="mt-4 border-t border-white/[0.06] pt-3">
          <div className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
            <MapPin className="h-3 w-3 text-emerald-400" />
            Location Hub (Select Noida, Gurugram, Jewar, Garhmukteshwar or Uttarakhand):
          </div>
          <div className="flex w-full flex-nowrap gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
            {LOCATION_HUBS.map((hub) => {
              const active = locationHub === hub.slug;
              const cnt = locationCounts[hub.slug];
              return (
                <button
                  key={hub.slug}
                  type="button"
                  onClick={() => {
                    setLocationHub(hub.slug);
                    setCity("All");
                    setFocusRegion({
                      lat: hub.lat,
                      lng: hub.lng,
                      zoom: hub.zoom,
                      ts: Date.now(),
                    });
                  }}
                  className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "bg-[#D9B664] text-zinc-950 shadow-sm shadow-[#D9B664]/30"
                      : "border border-white/10 bg-[#050A08] text-zinc-300 hover:border-[#D9B664]/50"
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <span>{hub.shortLabel}</span>
                    {cnt !== undefined && (
                      <span className="opacity-75">({cnt})</span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Search & Fine Filters */}
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search city, builder, or deal..."
              className="w-full rounded-xl border border-white/10 bg-[#050A08] py-2.5 pr-3 pl-10 text-xs text-white outline-none focus:border-emerald-500"
            />
          </div>

          <select
            value={developer}
            onChange={(e) => setDeveloper(e.target.value)}
            aria-label="Filter by Developer or Top 10 Builder"
            className="rounded-xl border border-white/10 bg-[#050A08] px-3 py-2.5 text-xs text-white outline-none focus:border-emerald-500"
          >
            <option value="All">All Top 10 Builders &amp; Partners</option>
            {TOP_DEVELOPERS.map((b) => (
              <option key={b.slug} value={b.slug}>
                {b.isTopTen ? `#${b.rank} ` : ""}
                {b.name}
                {developerCounts[b.slug] !== undefined ? ` (${developerCounts[b.slug]})` : ""}
              </option>
            ))}
          </select>

          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="rounded-xl border border-white/10 bg-[#050A08] px-3 py-2.5 text-xs text-white outline-none focus:border-emerald-500"
          >
            <option value="All">All Cities / Corridors</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={maxMinInvestment}
            onChange={(e) => setMaxMinInvestment(Number(e.target.value))}
            className="rounded-xl border border-white/10 bg-[#050A08] px-3 py-2.5 text-xs text-white outline-none focus:border-emerald-500"
          >
            <option value={0}>All Ticket Sizes</option>
            <option value={5_500_000}>Entry Ticket: Up to ₹55 L</option>
            <option value={7_500_000}>Entry Ticket: Up to ₹75 L</option>
            <option value={15_000_000}>Entry Ticket: Up to ₹1.5 Cr</option>
            <option value={25_000_000}>Entry Ticket: Up to ₹2.5 Cr</option>
          </select>

          <div className="flex min-w-0 items-center gap-2 rounded-xl border border-white/10 bg-[#050A08] px-3 py-2.5">
            <SlidersHorizontal className="h-3.5 w-3.5 shrink-0 text-[#E6CA82]" />
            <span className="shrink-0 text-xs text-zinc-400">Min ROI:</span>
            <input
              type="range"
              min={0}
              max={20}
              step={1}
              value={minRoi}
              onChange={(e) => setMinRoi(Number(e.target.value))}
              className="min-w-0 flex-1 accent-emerald-500"
            />
            <span className="num-tabular w-9 shrink-0 text-right text-xs font-bold text-emerald-400">
              {minRoi}%+
            </span>
          </div>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="rounded-xl border border-white/10 bg-[#050A08] px-3 py-2.5 text-xs text-white outline-none focus:border-emerald-500"
          >
            <option value="irr_desc">Sort: Highest Target IRR</option>
            <option value="yield_desc">Sort: Highest Rental Yield</option>
            <option value="min_asc">Sort: Lowest Min Investment</option>
            <option value="valuation_desc">Sort: Largest Asset Size</option>
          </select>
        </div>
      </div>

      {/* Smart Budget Allocator Drawer */}
      {showPlanner && (
        <div className="mt-5">
          <SmartBudgetPlanner
            properties={properties}
            onFocusProperty={(p) => setSelectedPropertyId(p.id)}
          />
        </div>
      )}

      {/* Live Area-Wise Data Intelligence Strip */}
      {areaIntelligence && (
        <div className="num-tabular mt-4 grid gap-3 rounded-2xl border border-white/[0.08] bg-[#0A1411] p-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
              <TrendingUp className="h-4 w-4" />
            </div>
            <div>
              <span className="block text-[10px] uppercase tracking-wider text-zinc-500">
                Filtered Avg. Target IRR
              </span>
              <span className="text-base font-bold text-white">
                {areaIntelligence.avgIrr}% p.a.
              </span>
            </div>
          </div>

          <div>
            <span className="block text-[10px] uppercase tracking-wider text-zinc-500">
              Avg. Rental Yield / Appreciation
            </span>
            <span className="text-base font-bold text-emerald-400">
              {areaIntelligence.avgYield}% Rent
            </span>{" "}
            <span className="text-xs text-zinc-500">+</span>{" "}
            <span className="text-base font-bold text-[#E6CA82]">
              {areaIntelligence.avgApp}% Growth
            </span>
          </div>

          <div>
            <span className="block text-[10px] uppercase tracking-wider text-zinc-500">
              Avg. Monthly Rent (per ₹45 L)
            </span>
            <span className="text-base font-bold text-white">
              ₹{areaIntelligence.monthlyRentOn45L.toLocaleString("en-IN")}/mo
            </span>
          </div>

          <div>
            <span className="block text-[10px] uppercase tracking-wider text-zinc-500">
              Projected 5Y Wealth (on ₹45 L)
            </span>
            <span className="text-base font-bold text-[#E6CA82]">
              {formatInrCompact(areaIntelligence.wealth5YOn45L)}
            </span>
          </div>
        </div>
      )}

      {/* Mobile View Switcher */}
      <div className="mt-4 flex items-center justify-between gap-2 rounded-2xl border border-white/10 bg-[#0A1411] p-1.5 lg:hidden">
        {(
          [
            ["cards", "Deals List", LayoutGrid],
            ["map", "Live Map", MapIcon],
            ["split", "Split View", Columns2],
          ] as const
        ).map(([mode, label, Icon]) => (
          <button
            key={mode}
            type="button"
            onClick={() => setMobileView(mode)}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition ${
              mobileView === mode
                ? "bg-emerald-500 text-zinc-950"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </button>
        ))}
      </div>

      {/* Split Map + Cards View */}
      <div className="mt-5 grid gap-5 lg:grid-cols-12">
        <div
          className={`lg:order-2 lg:col-span-6 lg:block ${
            mobileView === "cards" ? "hidden" : "block"
          }`}
        >
          <div className="lg:sticky lg:top-20">
            <div className="mb-2.5 flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="font-semibold text-zinc-400">Zoom Corridor:</span>
              {[
                { label: "Munger (Yoga Capital)", lat: 25.3708, lng: 86.4734, zoom: 12 },
                { label: "Gurugram (GCE & SPR)", lat: 28.41, lng: 77.04, zoom: 12 },
                { label: "Dwarka Exp. (109–113)", lat: 28.515, lng: 77.01, zoom: 13 },
                { label: "Sector 150 Sports City", lat: 28.422, lng: 77.4905, zoom: 15 },
                { label: "Noida 144–145 SEZ", lat: 28.4825, lng: 77.438, zoom: 14 },
                { label: "Jattari & Yamuna 22D", lat: 28.14, lng: 77.605, zoom: 11 },
                { label: "Garhmukteshwar (NH-9)", lat: 28.762, lng: 78.1799, zoom: 13 },
                { label: "Uttarakhand", lat: 30.05, lng: 78.35, zoom: 8 },
              ].map((cor) => (
                <button
                  key={cor.label}
                  type="button"
                  onClick={() =>
                    setFocusRegion({ lat: cor.lat, lng: cor.lng, zoom: cor.zoom, ts: Date.now() })
                  }
                  className="rounded-full border border-white/10 bg-[#0A1411] px-2.5 py-1 font-medium text-zinc-300 transition hover:border-[#D9B664]/60 hover:text-[#E6CA82]"
                >
                  {cor.label}
                </button>
              ))}
            </div>
            <DynamicPropertyMap
              properties={properties}
              selectedPropertyId={selectedPropertyId}
              onSelectProperty={(p) => setSelectedPropertyId(p.id)}
              focusRegion={focusRegion}
              heightClass="h-[380px] lg:h-[calc(100vh-150px)]"
            />
          </div>
        </div>

        <div
          className={`lg:order-1 lg:col-span-6 lg:block ${
            mobileView === "map" ? "hidden" : "block"
          }`}
        >
          <div className="mb-3 flex items-center justify-between text-xs text-zinc-400">
            <span>
              Showing <strong className="text-white">{properties.length}</strong>{" "}
              verified opportunities
            </span>
            <div className="flex items-center gap-3">
              {selectedPropertyId && (
                <button
                  type="button"
                  onClick={() => setSelectedPropertyId(null)}
                  className="text-[#E6CA82] hover:underline"
                >
                  Clear map focus
                </button>
              )}
              {(assetClass !== "All" ||
                city !== "All" ||
                minRoi > 0 ||
                maxMinInvestment > 0 ||
                query.trim() !== "") && (
                <button
                  type="button"
                  onClick={() => applyQuickPreset("reset")}
                  className="text-emerald-400 hover:underline"
                >
                  Reset all
                </button>
              )}
            </div>
          </div>

          {loading ? (
            <div className="flex h-64 items-center justify-center rounded-2xl border border-white/10 bg-[#0A1411]">
              <Loader2 className="h-6 w-6 animate-spin text-emerald-400" />
            </div>
          ) : properties.length === 0 ? (
            assetClass !== "All" && categoryCounts[assetClass] === 0 ? (
              <ComingSoonInterestCard assetClass={assetClass} />
            ) : (
              <div className="space-y-4">
                <div className="rounded-2xl border border-white/10 bg-[#0A1411] p-8 text-center">
                  <MapPin className="mx-auto h-8 w-8 text-zinc-500" />
                  <p className="mt-3 text-sm font-medium text-white">
                    No active deals match your current filters in {assetClass === "All" ? "all verticals" : assetClass}.
                  </p>
                  <button
                    type="button"
                    onClick={() => applyQuickPreset("reset")}
                    className="mt-3 rounded-xl bg-emerald-500/15 px-4 py-2 text-xs font-semibold text-emerald-300"
                  >
                    Reset Filters
                  </button>
                </div>
                <ComingSoonInterestCard
                  assetClass={
                    query.toLowerCase().includes("munger")
                      ? "Munger Yoga Heritage Estates"
                      : assetClass === "All"
                      ? "Bespoke Mandate"
                      : assetClass
                  }
                  compact
                />
              </div>
            )
          ) : (
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                {properties.map((prop) => (
                  <PropertyCard
                    key={prop.id}
                    property={prop}
                    selected={prop.id === selectedPropertyId}
                    saved={watchlistIds.includes(prop.id)}
                    compared={compareItems.some((c) => c.id === prop.id)}
                    onSelect={(p) => setSelectedPropertyId(p.id)}
                    onToggleWatchlist={handleToggleWatchlist}
                    onToggleCompare={handleToggleCompare}
                  />
                ))}
              </div>
              {assetClass === "Agriculture Land" && (
                <ComingSoonInterestCard assetClass="Agriculture Land" compact />
              )}
            </div>
          )}
        </div>
      </div>

      <CompareDrawer
        items={compareItems}
        onRemove={(id) =>
          setCompareItems((prev) => prev.filter((item) => item.id !== id))
        }
        onClear={() => setCompareItems([])}
      />

      {/* Add Property Asset Modal */}
      {addModalOpen && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#D9B664]/35 bg-[#0A1411] p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setAddModalOpen(false)}
              className="absolute top-4 right-4 rounded-lg p-1.5 text-zinc-400 hover:bg-white/5 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            <h2 className="font-display text-2xl font-semibold text-white">
              Add New Real Estate Asset
            </h2>
            <p className="mt-1 text-xs text-zinc-400">
              Publish a Residential, Plot, Agriculture Land, Commercial, or Warehouse
              deal directly to the database &amp; live map.
            </p>

            <form onSubmit={handleCreateAsset} className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs text-zinc-300">Asset Title</label>
                <input
                  required
                  value={newAsset.title}
                  onChange={(e) => setNewAsset({ ...newAsset, title: e.target.value })}
                  placeholder="e.g. Dholera Smart Logistics Hub"
                  className="w-full rounded-xl border border-white/10 bg-[#050A08] px-3 py-2 text-xs text-white outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-zinc-300">Asset Class</label>
                <select
                  value={newAsset.assetClass}
                  onChange={(e) =>
                    setNewAsset({ ...newAsset, assetClass: e.target.value as AssetClass })
                  }
                  className="w-full rounded-xl border border-white/10 bg-[#050A08] px-3 py-2 text-xs text-white outline-none"
                >
                  {ASSET_CLASSES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs text-zinc-300">Area / Size</label>
                <input
                  required
                  value={newAsset.areaDisplay}
                  onChange={(e) =>
                    setNewAsset({ ...newAsset, areaDisplay: e.target.value })
                  }
                  placeholder="e.g. 50,000 sq.ft or 12 Acres"
                  className="w-full rounded-xl border border-white/10 bg-[#050A08] px-3 py-2 text-xs text-white outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-zinc-300">City</label>
                <input
                  required
                  value={newAsset.city}
                  onChange={(e) => setNewAsset({ ...newAsset, city: e.target.value })}
                  placeholder="Ahmedabad"
                  className="w-full rounded-xl border border-white/10 bg-[#050A08] px-3 py-2 text-xs text-white outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-zinc-300">State</label>
                <input
                  required
                  value={newAsset.state}
                  onChange={(e) => setNewAsset({ ...newAsset, state: e.target.value })}
                  placeholder="Uttar Pradesh"
                  className="w-full rounded-xl border border-white/10 bg-[#050A08] px-3 py-2 text-xs text-white outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs text-zinc-300">
                  Micro-Market / Corridor
                </label>
                <input
                  value={newAsset.microMarket}
                  onChange={(e) =>
                    setNewAsset({ ...newAsset, microMarket: e.target.value })
                  }
                  placeholder="e.g. Sector 150 Sports City / Yamuna Expressway"
                  className="w-full rounded-xl border border-white/10 bg-[#050A08] px-3 py-2 text-xs text-white outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-zinc-300">Latitude</label>
                <input
                  required
                  type="number"
                  step="any"
                  value={newAsset.latitude}
                  onChange={(e) => setNewAsset({ ...newAsset, latitude: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-[#050A08] px-3 py-2 text-xs text-white outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-zinc-300">Longitude</label>
                <input
                  required
                  type="number"
                  step="any"
                  value={newAsset.longitude}
                  onChange={(e) => setNewAsset({ ...newAsset, longitude: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-[#050A08] px-3 py-2 text-xs text-white outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-zinc-300">
                  Min Investment (INR)
                </label>
                <input
                  required
                  type="number"
                  value={newAsset.minInvestmentInr}
                  onChange={(e) =>
                    setNewAsset({ ...newAsset, minInvestmentInr: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/10 bg-[#050A08] px-3 py-2 text-xs text-white outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-zinc-300">
                  Total Valuation (INR)
                </label>
                <input
                  required
                  type="number"
                  value={newAsset.totalValuationInr}
                  onChange={(e) =>
                    setNewAsset({ ...newAsset, totalValuationInr: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/10 bg-[#050A08] px-3 py-2 text-xs text-white outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-zinc-300">
                  Rental Yield (% p.a.)
                </label>
                <input
                  required
                  type="number"
                  step="0.1"
                  value={newAsset.rentalYieldPct}
                  onChange={(e) =>
                    setNewAsset({ ...newAsset, rentalYieldPct: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/10 bg-[#050A08] px-3 py-2 text-xs text-white outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-zinc-300">
                  Appreciation (% p.a.)
                </label>
                <input
                  required
                  type="number"
                  step="0.1"
                  value={newAsset.appreciationPct}
                  onChange={(e) =>
                    setNewAsset({ ...newAsset, appreciationPct: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/10 bg-[#050A08] px-3 py-2 text-xs text-white outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs text-zinc-300">Summary</label>
                <textarea
                  rows={2}
                  value={newAsset.summary}
                  onChange={(e) => setNewAsset({ ...newAsset, summary: e.target.value })}
                  placeholder="Brief investment thesis and highway/metro connectivity..."
                  className="w-full rounded-xl border border-white/10 bg-[#050A08] px-3 py-2 text-xs text-white outline-none"
                />
              </div>

              {createError && (
                <p className="sm:col-span-2 rounded-lg bg-red-500/10 px-3 py-2 text-xs text-red-300">
                  {createError}
                </p>
              )}

              <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="rounded-xl border border-white/10 px-4 py-2 text-xs text-zinc-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2 text-xs font-bold text-zinc-950"
                >
                  {creating && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Publish to Map
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ExplorePage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-96 items-center justify-center text-sm text-zinc-400">
          Loading Luxmi Raadha Asset Explorer...
        </div>
      }
    >
      <ExploreContent />
    </Suspense>
  );
}
