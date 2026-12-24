"use client";

import Image from "next/image";
import { useState } from "react";
import {
  LayoutPanelLeft,
  Coins,
  Maximize2,
  Sparkles,
  Calculator,
  Box,
  Layers,
  Map as MapIcon,
} from "lucide-react";
import { formatInrCompact } from "@/lib/format";
import type { AssetClass, FloorPlanVariant } from "@/lib/types";

interface FloorPlanExplorerProps {
  projectTitle: string;
  assetClass?: AssetClass;
  floorPlans: FloorPlanVariant[];
}

type LayoutViewMode = "2d" | "3d_unit" | "3d_masterplan";

export function FloorPlanExplorer({
  projectTitle,
  assetClass = "Residential",
  floorPlans,
}: FloorPlanExplorerProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [viewMode, setViewMode] = useState<LayoutViewMode>("2d");

  if (!floorPlans || floorPlans.length === 0) return null;

  const active = floorPlans[selectedIdx] ?? floorPlans[0];
  const displayImageUrl =
    viewMode === "3d_masterplan"
      ? "/images/layout-3d-masterplan.jpg"
      : viewMode === "3d_unit"
        ? assetClass === "Residential"
          ? "/images/layout-3d-apartment.jpg"
          : "/images/layout-3d-masterplan.jpg"
        : active.layoutImageUrl;

  const viewBadge =
    viewMode === "3d_masterplan"
      ? "3D Isometric Township Masterplan"
      : viewMode === "3d_unit"
        ? "3D Isometric Unit Cutaway Layout"
        : `${active.label} • 2D Architectural Floor Plan`;

  function handleSelectTicket(idx: number, scrollToSimulator = false) {
    setSelectedIdx(idx);
    const chosen = floorPlans[idx];
    if (chosen) {
      window.dispatchEvent(
        new CustomEvent("valera:select-ticket", {
          detail: { priceInr: chosen.priceInr, label: chosen.label },
        })
      );
    }
    if (scrollToSimulator) {
      const el = document.getElementById("roi-engine");
      el?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  return (
    <div className="valera-surface rounded-3xl p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#E6CA82]">
            <LayoutPanelLeft className="h-3.5 w-3.5" />
            Inventory-Wise Ticket Sizes &amp; Floor Blueprints ({floorPlans.length} Options)
          </span>
          <h2 className="font-display mt-0.5 text-2xl font-semibold text-white">
            All Ticket Sizes, Unit Areas &amp; Rental Yield Matrix
          </h2>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {floorPlans.map((fp, idx) => (
            <button
              key={fp.label}
              type="button"
              onClick={() => handleSelectTicket(idx)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                selectedIdx === idx
                  ? "bg-emerald-500 text-zinc-950"
                  : "border border-white/10 bg-[#050A08] text-zinc-300 hover:border-emerald-500/45"
              }`}
            >
              {fp.label} • {formatInrCompact(fp.priceInr)}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 grid items-center gap-6 lg:grid-cols-12">
        {/* Floor Plan / 3D Cutaway / Masterplan Layout Image */}
        <div className="lg:col-span-7">
          <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
            {(
              [
                ["2d", "2D Floor Layout", Layers],
                ["3d_unit", "3D Unit Layout", Box],
                ["3d_masterplan", "3D Project Masterplan", MapIcon],
              ] as const
            ).map(([mode, label, Icon]) => (
              <button
                key={mode}
                type="button"
                onClick={() => setViewMode(mode)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-semibold transition ${
                  viewMode === mode
                    ? "border border-[#D9B664] bg-[#D9B664]/20 text-[#E6CA82]"
                    : "border border-white/10 bg-[#050A08] text-zinc-400 hover:text-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
          </div>

          <div className="media-overlay relative h-64 overflow-hidden rounded-2xl border border-white/10 bg-[#050A08] sm:h-80">
            <Image
              src={displayImageUrl}
              alt={`${projectTitle} - ${viewBadge}`}
              fill
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/20" />
            <div className="absolute top-3 left-3 rounded-full border border-[#D9B664]/45 bg-black/70 px-3 py-1 text-[11px] font-semibold text-[#E6CA82] backdrop-blur-md">
              {viewBadge}
            </div>
            <div className="absolute right-3 bottom-3 left-3 flex flex-wrap items-center justify-between gap-2 text-xs text-white">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-black/65 px-2.5 py-1 backdrop-blur-sm">
                <Maximize2 className="h-3.5 w-3.5 text-emerald-400" />
                {active.area}
              </span>
              <span className="rounded-lg bg-emerald-500/25 px-2.5 py-1 font-bold text-emerald-300 ring-1 ring-emerald-500/40 backdrop-blur-sm">
                Ticket Size: {formatInrCompact(active.priceInr)}
              </span>
            </div>
          </div>
        </div>

        {/* Unit Economics & Investor Verdict */}
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-2xl border border-[#D9B664]/30 bg-[#050A08] p-4">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#E6CA82]">
              <Sparkles className="h-3.5 w-3.5" />
              Investor Sweet-Spot Verdict
            </span>
            <div className="mt-1 text-base font-bold text-white">
              {active.bestFor}
            </div>
          </div>

          <div className="num-tabular grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-white/10 bg-[#050A08] p-3.5">
              <span className="block text-[10px] uppercase text-zinc-500">
                Unit Area / Size
              </span>
              <span className="mt-0.5 block text-sm font-bold text-white">
                {active.area}
              </span>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#050A08] p-3.5">
              <span className="block text-[10px] uppercase text-zinc-500">
                All-In Capital Ticket
              </span>
              <span className="mt-0.5 block text-sm font-bold text-[#E6CA82]">
                {formatInrCompact(active.priceInr)}
              </span>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#050A08] p-3.5">
              <span className="block text-[10px] uppercase text-zinc-500">
                Monthly Rental Income
              </span>
              <span className="mt-0.5 block text-sm font-bold text-emerald-400">
                {active.monthlyRentRange}
              </span>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#050A08] p-3.5">
              <span className="block text-[10px] uppercase text-zinc-500">
                Gross Rental Yield
              </span>
              <span className="mt-0.5 block text-sm font-bold text-white">
                {active.yieldPct}% p.a.
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleSelectTicket(selectedIdx, true)}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500/15 px-4 py-2.5 text-xs font-bold text-emerald-300 ring-1 ring-emerald-500/40 transition hover:bg-emerald-500 hover:text-zinc-950"
          >
            <Calculator className="h-4 w-4" />
            Apply {formatInrCompact(active.priceInr)} to ROI &amp; Bank EMI Lab
          </button>

          <div className="flex items-start gap-2 rounded-xl border border-white/10 bg-[#050A08] p-3 text-[11px] text-zinc-400">
            <Coins className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            <span>
              Compiled from UP-RERA, 99acres, MagicBricks &amp; developer BSP sheets.
              Click any ticket row below to model its exact ROI and bank EMI.
            </span>
          </div>
        </div>
      </div>

      {/* Complete Inventory Ticket Sizes Table */}
      <div className="mt-6 overflow-x-auto rounded-2xl border border-white/10 bg-[#050A08]">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-white/10 text-[10px] uppercase tracking-wider text-zinc-400">
            <tr>
              <th className="px-4 py-3">Unit / Plot Configuration</th>
              <th className="px-4 py-3">Area / Dimension</th>
              <th className="px-4 py-3">Ticket Size (INR)</th>
              <th className="px-4 py-3">Est. Monthly Rent</th>
              <th className="px-4 py-3">Yield</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="num-tabular divide-y divide-white/5">
            {floorPlans.map((fp, idx) => {
              const isSelected = idx === selectedIdx;
              return (
                <tr
                  key={fp.label}
                  onClick={() => handleSelectTicket(idx)}
                  className={`cursor-pointer transition ${
                    isSelected
                      ? "bg-emerald-500/[0.09]"
                      : "hover:bg-white/[0.02]"
                  }`}
                >
                  <td className="px-4 py-3 font-bold text-white">
                    {fp.label}
                    <span className="mt-0.5 block text-[10px] font-normal text-zinc-400">
                      {fp.bestFor}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-zinc-300">{fp.area}</td>
                  <td className="px-4 py-3 font-bold text-[#E6CA82]">
                    {formatInrCompact(fp.priceInr)}
                  </td>
                  <td className="px-4 py-3 text-emerald-400">
                    {fp.monthlyRentRange}
                  </td>
                  <td className="px-4 py-3 font-semibold text-white">
                    {fp.yieldPct}%
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelectTicket(idx, true);
                      }}
                      className="rounded-lg border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 transition hover:bg-emerald-500 hover:text-zinc-950"
                    >
                      Model Ticket →
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
