"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Award,
  Building2,
  CheckCircle2,
  Compass,
  MapPin,
  Palette,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { LOCATION_HUBS, TOP_DEVELOPERS } from "@/lib/builders";
import { formatInrCompact } from "@/lib/format";
import type { Property } from "@/lib/types";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

function statusToneClass(status: string): string {
  const low = status.toLowerCase();
  if (low.includes("ready") || low.includes("freehold") || low.includes("oc ")) {
    return "border-emerald-500/45 bg-emerald-500/15 text-emerald-300";
  }
  if (low.includes("nearing") || low.includes("2026") || low.includes("2027")) {
    return "border-[#D9B664]/50 bg-[#D9B664]/15 text-[#E6CA82]";
  }
  return "border-sky-500/40 bg-sky-500/15 text-sky-300";
}

export function DeveloperShowcase({
  properties,
  initialBuilderSlug = "dlf",
  initialLocationSlug = "all",
  fullPage = false,
}: {
  properties: Property[];
  initialBuilderSlug?: string;
  initialLocationSlug?: string;
  fullPage?: boolean;
}) {
  const [selectedBuilderSlug, setSelectedBuilderSlug] = useState<string>(
    TOP_DEVELOPERS.some((b) => b.slug === initialBuilderSlug)
      ? initialBuilderSlug
      : "dlf"
  );
  const [selectedLocationSlug, setSelectedLocationSlug] = useState<string>(
    LOCATION_HUBS.some((l) => l.slug === initialLocationSlug)
      ? initialLocationSlug
      : "all"
  );

  const selectedLocation = useMemo(
    () => LOCATION_HUBS.find((l) => l.slug === selectedLocationSlug) || LOCATION_HUBS[0],
    [selectedLocationSlug]
  );

  // Filter builders that have properties in selected location (or show all with live count)
  const buildersWithCounts = useMemo(() => {
    return TOP_DEVELOPERS.map((builder) => {
      const allBuilderProps = properties.filter(
        (p) => p.developerSlug === builder.slug
      );
      const locationProps =
        selectedLocation.cities.length > 0
          ? allBuilderProps.filter((p) => selectedLocation.cities.includes(p.city))
          : allBuilderProps;
      return {
        builder,
        totalCount: allBuilderProps.length,
        matchingCount: locationProps.length,
        projects: locationProps,
      };
    });
  }, [properties, selectedLocation]);

  const activeEntry = useMemo(() => {
    const chosen = buildersWithCounts.find(
      (b) => b.builder.slug === selectedBuilderSlug
    );
    if (chosen && chosen.matchingCount > 0) return chosen;
    const firstNonEmpty = buildersWithCounts.find((b) => b.matchingCount > 0);
    return firstNonEmpty || chosen || buildersWithCounts[0];
  }, [buildersWithCounts, selectedBuilderSlug]);

  const activeBuilder = activeEntry.builder;
  const activeProjects = activeEntry.projects;

  const locationCounts = useMemo(() => {
    const map: Record<string, number> = { all: properties.length };
    for (const hub of LOCATION_HUBS) {
      if (hub.slug !== "all") {
        map[hub.slug] = properties.filter((p) => hub.cities.includes(p.city)).length;
      }
    }
    return map;
  }, [properties]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D9B664]">
            <Award className="h-3.5 w-3.5" />
            Location &amp; Top 10 Developers Intelligence
          </span>
          <h2 className="font-display mt-1 text-3xl font-semibold text-white sm:text-4xl">
            Explore by Location Hub &amp; Tier-1 Builder
          </h2>
          <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-zinc-400 sm:text-sm">
            Pick your target growth region across{" "}
            <strong className="text-zinc-200">
              Noida, Gurugram, Yamuna/Jewar, Garhmukteshwar &amp; Uttarakhand
            </strong>{" "}
            and inspect every Top-10 builder&apos;s live construction status, architectural
            theme, RERA registration, and real project visuals.
          </p>
        </div>

        {!fullPage && (
          <Link
            href="/developers"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#D9B664]/45 bg-[#D9B664]/10 px-4 py-2 text-xs font-semibold text-[#E6CA82] transition hover:bg-[#D9B664] hover:text-zinc-950"
          >
            Open Full Builder Dossier
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>

      {/* Interactive Location Hub Bar */}
      <div className="valera-surface rounded-2xl p-3 sm:p-4">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-emerald-400">
            <MapPin className="h-3.5 w-3.5" />
            Step 1 — Select Growth Location
          </span>
          <Link
            href={
              selectedLocation.slug === "all"
                ? "/explore"
                : `/explore?locationHub=${encodeURIComponent(selectedLocation.slug)}`
            }
            className="text-xs font-semibold text-[#E6CA82] hover:underline"
          >
            Open {selectedLocation.shortLabel} on Satellite Map →
          </Link>
        </div>

        <div className="flex flex-nowrap gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
          {LOCATION_HUBS.map((hub) => {
            const active = selectedLocationSlug === hub.slug;
            const count = locationCounts[hub.slug] ?? 0;
            return (
              <button
                key={hub.slug}
                type="button"
                onClick={() => {
                  setSelectedLocationSlug(hub.slug);
                  // Auto-switch to a builder that operates in this location if current builder has 0 there
                  const currentHas = properties.some(
                    (p) =>
                      p.developerSlug === selectedBuilderSlug &&
                      (hub.cities.length === 0 || hub.cities.includes(p.city))
                  );
                  if (!currentHas) {
                    const fallbackBuilder = TOP_DEVELOPERS.find((b) =>
                      properties.some(
                        (p) =>
                          p.developerSlug === b.slug &&
                          (hub.cities.length === 0 || hub.cities.includes(p.city))
                      )
                    );
                    if (fallbackBuilder) setSelectedBuilderSlug(fallbackBuilder.slug);
                  }
                }}
                className={`shrink-0 rounded-xl px-3.5 py-2 text-left transition ${
                  active
                    ? "bg-gradient-to-r from-emerald-400 to-emerald-500 text-zinc-950 shadow-lg shadow-emerald-500/25"
                    : "border border-white/10 bg-[#050A08] text-zinc-300 hover:border-emerald-500/45"
                }`}
              >
                <span className="flex items-center gap-2 text-xs font-bold">
                  <span>{hub.shortLabel}</span>
                  <span
                    className={`num-tabular rounded-full px-1.5 py-0.5 text-[10px] ${
                      active
                        ? "bg-zinc-950/20 text-zinc-950"
                        : "bg-white/10 text-zinc-300"
                    }`}
                  >
                    {count}
                  </span>
                </span>
                <span
                  className={`relative z-10 block text-[10px] ${
                    active ? "text-zinc-900/85" : "text-zinc-500"
                  }`}
                >
                  {hub.stateLabel}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.06] bg-[#050A08] px-3.5 py-2 text-xs">
          <div className="flex items-center gap-2">
            <Compass className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
            <span className="font-semibold text-white">{selectedLocation.headline}:</span>
            <span className="text-zinc-400">{selectedLocation.catalyst}</span>
          </div>
        </div>
      </div>

      {/* Top 10 Developer Selector Grid */}
      <div>
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D9B664]">
            <Building2 className="h-3.5 w-3.5" />
            Step 2 — Select Developer / Top 10 Builder
          </span>
          <span className="text-[11px] text-zinc-400">
            Click any builder to view live project status, theme &amp; inventory
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {buildersWithCounts.map(({ builder, matchingCount, totalCount }) => {
            const isActive = activeBuilder.slug === builder.slug;
            const disabled = matchingCount === 0;
            return (
              <button
                key={builder.slug}
                type="button"
                disabled={disabled}
                onClick={() => setSelectedBuilderSlug(builder.slug)}
                className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border p-3 text-left transition ${
                  isActive
                    ? "border-transparent shadow-xl"
                    : disabled
                      ? "cursor-not-allowed border-white/[0.05] bg-[#050A08]/45 opacity-45"
                      : "border-white/10 bg-[#0A1411] hover:-translate-y-0.5 hover:border-white/25"
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="valera-builder-active"
                    transition={{ type: "spring", stiffness: 360, damping: 28 }}
                    className={`absolute inset-0 bg-gradient-to-br ${builder.themeGradient} border-2`}
                    style={{ borderColor: builder.themeColor }}
                  />
                )}
                <div className="relative z-10 flex items-center justify-between gap-1">
                  <span
                    className="num-tabular rounded-md px-1.5 py-0.5 text-[10px] font-bold"
                    style={{
                      backgroundColor: builder.badgeBg,
                      color: builder.themeColor,
                    }}
                  >
                    {builder.isTopTen ? `#${builder.rank}` : "Partner"}
                  </span>
                  <span className="num-tabular rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-zinc-200">
                    {selectedLocation.cities.length > 0 ? matchingCount : totalCount}{" "}
                    {(selectedLocation.cities.length > 0 ? matchingCount : totalCount) === 1
                      ? "Proj"
                      : "Projs"}
                  </span>
                </div>
                <div className="relative z-10 mt-2.5">
                  <p className="truncate text-xs font-bold text-white sm:text-[13px]">
                    {builder.shortName}
                  </p>
                  <p className="mt-0.5 line-clamp-1 text-[10px] text-zinc-400">
                    {builder.headquarters.split("(")[0].trim()}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Animated Active Builder Dossier + Projects Grid */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${activeBuilder.slug}-${selectedLocation.slug}`}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.32, ease: EASE }}
          className="valera-surface overflow-hidden rounded-3xl border border-white/15"
        >
          {/* Builder Brand Header */}
          <div
            className={`relative border-b border-white/10 bg-gradient-to-r ${activeBuilder.themeGradient} p-5 sm:p-7`}
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider"
                    style={{
                      backgroundColor: activeBuilder.badgeBg,
                      color: activeBuilder.themeColor,
                      border: `1px solid ${activeBuilder.themeColor}55`,
                    }}
                  >
                    {activeBuilder.isTopTen
                      ? `Top 10 NCR Builder • Rank #${activeBuilder.rank}`
                      : "Curated Regional Alliance"}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-1 text-[10px] font-semibold text-emerald-300">
                    <ShieldCheck className="h-3 w-3" />
                    {activeBuilder.reraTrackRecord}
                  </span>
                </div>

                <h3 className="font-display mt-3 text-2xl font-semibold text-white sm:text-3xl">
                  {activeBuilder.name}
                </h3>
                <p className="mt-1 text-xs font-medium text-[#E6CA82]">
                  {activeBuilder.tagline}
                </p>
                <p className="mt-2.5 text-xs leading-relaxed text-zinc-300 sm:text-sm">
                  {activeBuilder.description}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:min-w-[280px]">
                <div className="rounded-2xl border border-white/10 bg-[#050A08]/85 p-3">
                  <span className="block text-[9px] uppercase tracking-wider text-zinc-400">
                    Delivered Track Record
                  </span>
                  <span className="mt-0.5 block text-xs font-bold text-white">
                    {activeBuilder.deliveredSqFt}
                  </span>
                </div>
                <div className="rounded-2xl border border-white/10 bg-[#050A08]/85 p-3">
                  <span className="block text-[9px] uppercase tracking-wider text-zinc-400">
                    Est. &amp; Rating
                  </span>
                  <span className="mt-0.5 block text-xs font-bold text-[#E6CA82]">
                    {activeBuilder.established} • {activeBuilder.ratingLabel.split(" ")[0]}
                  </span>
                </div>
                <div className="col-span-2 rounded-2xl border border-white/10 bg-[#050A08]/85 p-3">
                  <span className="flex items-center gap-1.5 text-[9px] uppercase tracking-wider text-zinc-400">
                    <Palette className="h-3 w-3 text-[#D9B664]" />
                    Signature Architectural Theme
                  </span>
                  <span className="mt-1 block text-xs font-medium text-zinc-200">
                    {activeBuilder.signatureStyle}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-2">
              <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-zinc-300">
                <Sparkles className="h-3.5 w-3.5 text-[#D9B664]" />
                <span>Active Corridors:</span>
                {activeBuilder.corridors.map((c) => (
                  <span
                    key={c}
                    className="rounded-md border border-white/10 bg-[#050A08]/80 px-2 py-0.5 text-[10px] font-medium"
                  >
                    {c}
                  </span>
                ))}
              </div>
              <Link
                href={`/explore?developer=${encodeURIComponent(activeBuilder.slug)}${
                  selectedLocation.slug !== "all"
                    ? `&locationHub=${encodeURIComponent(selectedLocation.slug)}`
                    : ""
                }`}
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-4 py-1.5 text-xs font-bold text-zinc-950 transition hover:bg-emerald-400"
              >
                Filter {activeBuilder.shortName} on Satellite Map
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Projects List for Selected Builder */}
          <div className="p-5 sm:p-7">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h4 className="text-sm font-bold text-white">
                Verified Projects by {activeBuilder.name} ({activeProjects.length})
              </h4>
              <span className="text-[11px] text-zinc-400">
                Showing real project visuals, latest possession status &amp; RERA IDs
              </span>
            </div>

            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {activeProjects.map((prop, idx) => (
                <motion.div
                  key={prop.slug}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: idx * 0.05, ease: EASE }}
                  whileHover={{ y: -4 }}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#050A08] transition hover:border-[#D9B664]/55 hover:shadow-2xl"
                >
                  <div className="media-overlay relative h-44 w-full overflow-hidden">
                    <Image
                      src={prop.imageUrl}
                      alt={prop.title}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover transition duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#050A08] via-black/25 to-black/35" />

                    <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-1.5">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold backdrop-blur-md ${statusToneClass(
                          prop.projectStatus
                        )}`}
                      >
                        {prop.projectStatus}
                      </span>
                      <span className="num-tabular rounded-full bg-black/70 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300 ring-1 ring-emerald-500/40 backdrop-blur-md">
                        {prop.targetIrr}% IRR
                      </span>
                    </div>

                    <div className="absolute right-3 bottom-2.5 left-3 flex items-center justify-between gap-2 text-[11px] text-zinc-200">
                      <span className="inline-flex items-center gap-1 rounded-md bg-black/70 px-2 py-0.5 backdrop-blur-sm">
                        <MapPin className="h-3 w-3 text-emerald-400" />
                        {prop.city}, {prop.state}
                      </span>
                      <span className="rounded-md bg-black/70 px-2 py-0.5 text-[10px] text-[#E6CA82] backdrop-blur-sm">
                        {prop.assetClass}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <h5 className="line-clamp-1 text-sm font-bold text-white group-hover:text-[#E6CA82]">
                        {prop.title}
                      </h5>
                      <p className="mt-0.5 line-clamp-1 text-[11px] text-zinc-400">
                        {prop.microMarket}
                      </p>

                      {/* Theme Pill */}
                      <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg border border-[#D9B664]/30 bg-[#D9B664]/10 px-2.5 py-1 text-[10px] font-semibold text-[#E6CA82]">
                        <Palette className="h-3 w-3 shrink-0" />
                        <span className="line-clamp-1">{prop.projectTheme}</span>
                      </div>

                      <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-zinc-300">
                        {prop.summary}
                      </p>

                      <div className="mt-3 flex items-center gap-1.5 text-[10px] text-zinc-400">
                        <CheckCircle2 className="h-3 w-3 shrink-0 text-emerald-400" />
                        <span className="truncate">{prop.reraOrApprovalId}</span>
                      </div>
                    </div>

                    <div className="mt-4 border-t border-white/[0.07] pt-3">
                      <div className="num-tabular mb-3 grid grid-cols-3 gap-2 text-center">
                        <div className="rounded-lg bg-[#0A1411] p-1.5">
                          <span className="block text-[9px] text-zinc-500">Min Ticket</span>
                          <span className="text-xs font-bold text-white">
                            {formatInrCompact(prop.minInvestmentInr)}
                          </span>
                        </div>
                        <div className="rounded-lg bg-[#0A1411] p-1.5">
                          <span className="block text-[9px] text-zinc-500">Entry Rate</span>
                          <span className="text-xs font-bold text-emerald-400">
                            ₹{(prop.entryRateInr / 1000).toFixed(1)}k/{prop.unitLabel}
                          </span>
                        </div>
                        <div className="rounded-lg bg-[#0A1411] p-1.5">
                          <span className="block text-[9px] text-zinc-500">Yield</span>
                          <span className="text-xs font-bold text-[#E6CA82]">
                            {prop.rentalYieldPct}%
                          </span>
                        </div>
                      </div>

                      <Link
                        href={`/properties/${prop.slug}`}
                        className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500/15 py-2 text-xs font-bold text-emerald-300 ring-1 ring-emerald-500/35 transition hover:bg-emerald-500 hover:text-zinc-950"
                      >
                        <TrendingUp className="h-3.5 w-3.5" />
                        Inspect Project &amp; Floor Plans
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
