"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Heart,
  MapPin,
  TrendingUp,
  ArrowUpRight,
  Scale,
  Award,
  Building2,
  Palette,
} from "lucide-react";
import { ASSET_CLASS_META, formatInrCompact } from "@/lib/format";
import {
  buildUnitRateTrajectory,
  computeValeraAlphaScore,
} from "@/lib/algorithm";
import type { Property } from "@/lib/types";

interface PropertyCardProps {
  property: Property;
  selected?: boolean;
  saved?: boolean;
  compared?: boolean;
  onSelect?: (property: Property) => void;
  onToggleWatchlist?: (propertyId: number) => void;
  onToggleCompare?: (property: Property) => void;
}

export function PropertyCard({
  property,
  selected = false,
  saved = false,
  compared = false,
  onSelect,
  onToggleWatchlist,
  onToggleCompare,
}: PropertyCardProps) {
  const meta = ASSET_CLASS_META[property.assetClass];
  const alpha = computeValeraAlphaScore(property);
  const rateSeries = buildUnitRateTrajectory(
    property.entryRateInr,
    property.appreciationPct
  );

  // Build clean SVG sparkline polyline
  const minR = Math.min(...rateSeries.map((p) => p.rate));
  const maxR = Math.max(...rateSeries.map((p) => p.rate));
  const span = Math.max(1, maxR - minR);
  const sparkPoints = rateSeries
    .map((pt, idx) => {
      const x = (idx / (rateSeries.length - 1)) * 100;
      const y = 26 - ((pt.rate - minR) / span) * 20;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <motion.div
      whileHover={{ y: -4, transition: { duration: 0.24, ease: [0.22, 1, 0.36, 1] } }}
      onClick={() => onSelect?.(property)}
      className={`group relative flex flex-col overflow-hidden rounded-2xl border bg-[#1C1724] transition-colors duration-300 ${
        selected
          ? "border-[#DDBD81]/80 ring-1 ring-[#DDBD81]/45 shadow-xl shadow-[#DDBD81]/10"
          : "border-white/[0.1] hover:border-[#DDBD81]/60 hover:shadow-xl hover:shadow-black/50"
      } ${onSelect ? "cursor-pointer" : ""}`}
    >
      <div className="media-overlay relative h-44 w-full overflow-hidden bg-[#060D0A]">
        <Image
          src={property.imageUrl}
          alt={property.title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A1411] via-black/20 to-black/40" />

        <div className="absolute top-2.5 right-2.5 left-2.5 flex items-start justify-between gap-1.5">
          <div className="flex flex-wrap items-center gap-1">
            <span
              style={{
                backgroundColor: "rgba(5, 10, 8, 0.8)",
                borderColor: meta.borderTint,
                color: meta.badgeText,
              }}
              className="rounded-full border px-2 py-0.5 text-[10px] font-semibold backdrop-blur-md"
            >
              {property.assetClass}
            </span>
            <span className="num-tabular inline-flex items-center gap-1 rounded-full border border-[#D9B664]/40 bg-black/65 px-2 py-0.5 text-[10px] font-bold text-[#E6CA82] backdrop-blur-md">
              <Award className="h-3 w-3" />
              {alpha.totalScore}/100
            </span>
            <span className="inline-flex items-center rounded-full border border-emerald-500/40 bg-black/65 px-2 py-0.5 text-[10px] font-semibold text-emerald-300 backdrop-blur-md">
              3D
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            {onToggleCompare && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleCompare(property);
                }}
                title="Compare property"
                className={`rounded-full border px-2 py-1 text-[10px] font-semibold backdrop-blur-md transition ${
                  compared
                    ? "border-[#D9B664] bg-[#D9B664] text-zinc-950"
                    : "border-white/20 bg-black/55 text-zinc-200 hover:border-[#D9B664]/60"
                }`}
              >
                <span className="inline-flex items-center gap-1">
                  <Scale className="h-3 w-3" />
                  {compared ? "Added" : "Compare"}
                </span>
              </button>
            )}
            {onToggleWatchlist && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleWatchlist(property.id);
                }}
                aria-label="Toggle watchlist"
                className="rounded-full border border-white/20 bg-black/55 p-1.5 text-zinc-200 backdrop-blur-md transition hover:border-[#D9B664]/60 hover:text-[#E6CA82]"
              >
                <Heart
                  className={`h-3.5 w-3.5 ${
                    saved ? "fill-[#E6CA82] text-[#E6CA82]" : ""
                  }`}
                />
              </button>
            )}
          </div>
        </div>

        <div className="absolute right-3 bottom-2.5 left-3 flex items-center justify-between gap-2 text-xs">
          <span className="inline-flex max-w-[62%] items-center gap-1 truncate rounded-md bg-black/65 px-2 py-0.5 text-zinc-200 backdrop-blur-sm">
            <MapPin className="h-3 w-3 shrink-0 text-emerald-400" />
            <span className="truncate">
              {property.city}, {property.state}
            </span>
          </span>
          <span className="num-tabular shrink-0 whitespace-nowrap rounded-md bg-emerald-500/20 px-2.5 py-0.5 font-bold text-emerald-300 ring-1 ring-emerald-500/40 backdrop-blur-sm">
            {property.targetIrr}% IRR
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1.5 text-[10px]">
          <span className="inline-flex items-center gap-1 font-semibold text-emerald-400">
            <Building2 className="h-3 w-3 shrink-0" />
            <span className="max-w-[140px] truncate">{property.developerName}</span>
          </span>
          <span className="rounded-full border border-[#D9B664]/30 bg-[#D9B664]/10 px-2 py-0.5 font-medium text-[#E6CA82]">
            {property.projectStatus.split("•")[0].trim()}
          </span>
        </div>

        <h3 className="line-clamp-1 text-[15px] font-bold tracking-tight text-white group-hover:text-[#E6CA82]">
          {property.title}
        </h3>
        <p className="mt-0.5 line-clamp-1 text-xs text-zinc-400">
          {property.microMarket}
        </p>

        {property.projectTheme && (
          <div className="mt-2 inline-flex w-fit max-w-full items-center gap-1 rounded-md border border-white/10 bg-[#050A08] px-2 py-0.5 text-[10px] text-zinc-300">
            <Palette className="h-3 w-3 shrink-0 text-[#D9B664]" />
            <span className="truncate">{property.projectTheme}</span>
          </div>
        )}

        {/* Market Unit Rate + Mini Sparkline */}
        <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-[#060C0A] px-3 py-2">
          <div>
            <span className="block text-[9px] font-semibold uppercase tracking-wider text-zinc-500">
              Entry Rate ({property.unitLabel})
            </span>
            <span className="num-tabular text-xs font-bold text-white">
              ₹{property.entryRateInr.toLocaleString("en-IN")}/{property.unitLabel}
            </span>
            <span className="block text-[10px] text-emerald-400">
              Portal avg ₹{property.marketBenchmarkInr.toLocaleString("en-IN")}
            </span>
          </div>
          <div className="w-20 shrink-0 text-right">
            <svg viewBox="0 0 100 30" className="h-7 w-full overflow-visible">
              <polyline
                fill="none"
                stroke="#10b981"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={sparkPoints}
              />
            </svg>
            <span className="block text-[9px] text-zinc-500">2023–30 Trend</span>
          </div>
        </div>

        <div className="num-tabular mt-3 grid grid-cols-3 gap-2 rounded-xl border border-white/[0.06] bg-[#050A08] p-2.5">
          <div>
            <span className="block text-[9px] font-semibold uppercase tracking-wider text-zinc-500">
              Min Ticket
            </span>
            <span className="text-sm font-bold text-white">
              {formatInrCompact(property.minInvestmentInr)}
            </span>
          </div>
          <div>
            <span className="block text-[9px] font-semibold uppercase tracking-wider text-zinc-500">
              Rental Yield
            </span>
            <span className="text-sm font-bold text-emerald-400">
              {property.rentalYieldPct}%
            </span>
          </div>
          <div>
            <span className="block text-[9px] font-semibold uppercase tracking-wider text-zinc-500">
              Appreciation
            </span>
            <span className="text-sm font-bold text-[#E6CA82]">
              {property.appreciationPct}%
            </span>
          </div>
        </div>

        {property.floorPlans.length > 0 && (
          <div className="mt-2.5 rounded-xl border border-white/[0.06] bg-[#050A08] p-2.5">
            <div className="mb-1.5 flex items-center justify-between text-[9px] font-semibold uppercase tracking-wider text-zinc-500">
              <span>Inventory Ticket Sizes ({property.floorPlans.length})</span>
              <span className="text-[#E6CA82]">
                {formatInrCompact(Math.min(...property.floorPlans.map((f) => f.priceInr)))} –{" "}
                {formatInrCompact(Math.max(...property.floorPlans.map((f) => f.priceInr)))}
              </span>
            </div>
            <div className="num-tabular flex flex-wrap gap-1">
              {property.floorPlans.slice(0, 4).map((fp) => {
                const shortLabel = fp.label.split("(")[0].trim().slice(0, 16);
                return (
                  <span
                    key={fp.label}
                    className="rounded-md border border-white/10 bg-[#0A1411] px-1.5 py-0.5 text-[10px] text-zinc-300"
                  >
                    {shortLabel} •{" "}
                    <strong className="text-emerald-400">
                      {formatInrCompact(fp.priceInr)}
                    </strong>
                  </span>
                );
              })}
              {property.floorPlans.length > 4 && (
                <span className="rounded-md border border-white/10 bg-[#0A1411] px-1.5 py-0.5 text-[10px] text-[#E6CA82]">
                  +{property.floorPlans.length - 4} more
                </span>
              )}
            </div>
          </div>
        )}

        <div className="mt-3.5">
          <div className="mb-1 flex items-center justify-between text-[11px]">
            <span className="text-zinc-400">Tranche Subscribed</span>
            <span className="num-tabular font-semibold text-zinc-200">
              {property.fundedPct}%
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-emerald-400 to-[#D9B664]"
              style={{ width: `${Math.min(100, property.fundedPct)}%` }}
            />
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/[0.06] pt-3">
          <span className="truncate text-[11px] text-zinc-400">
            {property.holdingPeriodYears}Y Horizon
          </span>

          <div className="flex shrink-0 items-center gap-2">
            {onSelect && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect(property);
                }}
                className="rounded-lg border border-white/10 px-2.5 py-1.5 text-xs font-medium text-zinc-300 transition hover:border-[#D9B664]/50 hover:text-[#E6CA82]"
              >
                Map Pin
              </button>
            )}
            <Link
              href={`/properties/${property.slug}`}
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-500/35 transition hover:bg-emerald-500 hover:text-zinc-950"
            >
              <TrendingUp className="h-3.5 w-3.5" />
              ROI &amp; Invest
              <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
