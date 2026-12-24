"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ShieldCheck,
  Trees,
  Route,
  Building2,
  TrendingUp,
  Scale,
  ArrowUpRight,
  Box,
  Layers,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { formatInrCompact } from "@/lib/format";
import { buildUnitRateTrajectory } from "@/lib/algorithm";
import type { Property } from "@/lib/types";
import { PropertyCard } from "./PropertyCard";
import { CompareDrawer } from "./CompareDrawer";
import { AdvisorInquiryForm } from "./AdvisorInquiryForm";

interface Sector150ShowcaseProps {
  projects: Property[];
}

const SECTOR_150_HISTORY = [
  { year: 2019, rate: 5800, label: "Early Infra", isProj: false },
  { year: 2021, rate: 6900, label: "Post-COVID", isProj: false },
  { year: 2022, rate: 7800, label: "Low-Density Boom", isProj: false },
  { year: 2024, rate: 11200, label: "Jewar Momentum", isProj: false },
  { year: 2025, rate: 12900, label: "ANAROCK #1 Growth", isProj: false },
  { year: 2026, rate: 14200, label: "Current Avg", isProj: false },
  { year: 2027, rate: 15800, label: "Handover Wave", isProj: true },
  { year: 2028, rate: 17600, label: "FNG + Airport", isProj: true },
  { year: 2029, rate: 19500, label: "Metro Extension", isProj: true },
  { year: 2030, rate: 21800, label: "2030 Base Forecast", isProj: true },
];

export function Sector150Showcase({ projects }: Sector150ShowcaseProps) {
  const [builderFilter, setBuilderFilter] = useState<string>("All");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [compareItems, setCompareItems] = useState<Property[]>([]);
  const [visualMode, setVisualMode] = useState<
    "skyline" | "3d_masterplan" | "3d_unit" | "2d_4bhk"
  >("skyline");

  const builders = useMemo(() => {
    const names = projects.map((p) => {
      const dev = p.developerName.toLowerCase();
      if (dev.includes("ats")) return "ATS Group";
      if (dev.includes("godrej")) return "Godrej Properties";
      if (dev.includes("ace")) return "ACE Group";
      if (dev.includes("tata")) return "Tata Value Homes";
      if (dev.includes("samridhi")) return "Samridhi Group";
      if (dev.includes("prateek")) return "Prateek Group";
      if (dev.includes("eldeco")) return "Eldeco Group";
      if (dev.includes("mahagun")) return "Mahagun Group";
      if (dev.includes("max")) return "Max Group";
      return p.developerName;
    });
    return ["All", ...Array.from(new Set(names))];
  }, [projects]);

  const filtered = useMemo(() => {
    return projects.filter((p) => {
      const dev = p.developerName.toLowerCase();
      if (builderFilter !== "All") {
        const key = builderFilter.split(" ")[0].toLowerCase();
        if (!dev.includes(key)) return false;
      }
      if (statusFilter === "ready") {
        const txt = `${p.titleStatus} ${p.catalystTag} ${p.summary}`.toLowerCase();
        if (!txt.includes("ready") && !txt.includes("oc") && !txt.includes("completed")) {
          return false;
        }
      } else if (statusFilter === "upcoming") {
        const txt = `${p.titleStatus} ${p.catalystTag} ${p.summary}`.toLowerCase();
        if (txt.includes("ready to move") || txt.includes("100% ready")) {
          return false;
        }
      }
      return true;
    });
  }, [projects, builderFilter, statusFilter]);

  function handleToggleCompare(property: Property) {
    setCompareItems((prev) => {
      if (prev.some((p) => p.id === property.id)) {
        return prev.filter((p) => p.id !== property.id);
      }
      if (prev.length >= 3) return [...prev.slice(1), property];
      return [...prev, property];
    });
  }

  const avgIrr =
    projects.length > 0
      ? (projects.reduce((s, p) => s + p.targetIrr, 0) / projects.length).toFixed(1)
      : "14.4";
  const minEntry =
    projects.length > 0
      ? Math.min(...projects.map((p) => p.minInvestmentInr))
      : 12_700_000;

  const visualMap = {
    skyline: {
      src: "/images/sector150-skyline.jpg",
      caption: "Sector 150 Sports City — 80% Green Low-Density Skyline",
    },
    "3d_masterplan": {
      src: "/images/layout-3d-masterplan.jpg",
      caption: "3D Isometric Township Masterplan & Sports Facilities",
    },
    "3d_unit": {
      src: "/images/layout-3d-apartment.jpg",
      caption: "3D Isometric 3 BHK + Study Residence Layout",
    },
    "2d_4bhk": {
      src: "/images/floorplan-4bhk.jpg",
      caption: "2D CAD Blueprint — 4 BHK + Servant Luxury Floor Plan",
    },
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Hero Banner: Why Sector 150 Sports City */}
      <section className="valera-surface overflow-hidden rounded-3xl border border-[#D9B664]/35">
        <div className="grid items-stretch lg:grid-cols-12">
          <div className="p-6 sm:p-8 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Sector 150 Sports City • Noida&apos;s #1 Appreciation Corridor
            </div>

            <h1 className="font-display mt-4 text-3xl font-semibold leading-tight text-white sm:text-5xl">
              Why Sector 150{" "}
              <span className="bg-gradient-to-r from-[#E6CA82] to-emerald-400 bg-clip-text text-transparent italic">
                Sports City, Noida?
              </span>
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-zinc-300">
              Mandated with an <strong className="text-white">80:20 Open-Green Density Ratio</strong>,
              underground utilities, a 42-acre Shaheed Bhagat Singh Park, and exclusively
              Tier-1 developers—Sector 150 recorded <strong className="text-emerald-400">+139% capital appreciation</strong>{" "}
              (ANAROCK benchmark) and remains anchored by Jewar Airport &amp; FNG Expressway.
            </p>

            <div className="num-tabular mt-5 grid grid-cols-3 gap-3 rounded-2xl border border-white/10 bg-[#050A08] p-4">
              <div>
                <span className="block text-[10px] uppercase text-zinc-500">
                  Listed Projects
                </span>
                <span className="text-xl font-bold text-white">
                  {projects.length} RERA Deals
                </span>
              </div>
              <div>
                <span className="block text-[10px] uppercase text-zinc-500">
                  Avg. Target IRR
                </span>
                <span className="text-xl font-bold text-emerald-400">
                  {avgIrr}% p.a.
                </span>
              </div>
              <div>
                <span className="block text-[10px] uppercase text-zinc-500">
                  Starting Ticket
                </span>
                <span className="text-xl font-bold text-[#E6CA82]">
                  {formatInrCompact(minEntry)}
                </span>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2.5 text-xs text-zinc-300">
              <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#050A08] px-3 py-2">
                <Trees className="h-4 w-4 shrink-0 text-emerald-400" />
                80% Green &amp; 42-Acre Central Park
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#050A08] px-3 py-2">
                <Route className="h-4 w-4 shrink-0 text-[#E6CA82]" />
                Triple Expressway + Sec 148 Metro
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#050A08] px-3 py-2">
                <Building2 className="h-4 w-4 shrink-0 text-emerald-400" />
                9 Tier-1 Branded Developers Only
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#050A08] px-3 py-2">
                <TrendingUp className="h-4 w-4 shrink-0 text-[#E6CA82]" />
                30 mins to Jewar Int&apos;l Airport
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between border-t border-white/10 bg-[#050A08] p-4 lg:col-span-6 lg:border-t-0 lg:border-l">
            <div className="mb-3 flex flex-wrap gap-1.5">
              {(
                [
                  ["skyline", "Sector 150 Skyline", Sparkles],
                  ["3d_masterplan", "3D Masterplan", Box],
                  ["3d_unit", "3D Unit Cutaway", Box],
                  ["2d_4bhk", "2D 4BHK Blueprint", Layers],
                ] as const
              ).map(([key, label, Icon]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setVisualMode(key)}
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                    visualMode === key
                      ? "bg-emerald-500 text-zinc-950"
                      : "border border-white/10 bg-[#0A1411] text-zinc-300 hover:text-white"
                  }`}
                >
                  <Icon className="h-3 w-3" />
                  {label}
                </button>
              ))}
            </div>

            <div className="media-overlay relative h-72 overflow-hidden rounded-2xl border border-white/10 sm:h-80">
              <Image
                src={visualMap[visualMode].src}
                alt={visualMap[visualMode].caption}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />
              <div className="absolute right-3 bottom-3 left-3 flex items-center justify-between text-xs text-white">
                <span className="font-semibold">{visualMap[visualMode].caption}</span>
                <span className="rounded-full bg-[#D9B664] px-2.5 py-0.5 text-[10px] font-bold text-zinc-950">
                  80:20 Zoning
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Appreciation History (2019-2026) & Future Forecast (2026-2030) */}
      <section className="mt-8 grid gap-6 lg:grid-cols-12">
        <div className="valera-surface rounded-3xl p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-400">
                ANAROCK &amp; 99acres Sector Telemetry
              </span>
              <h2 className="font-display mt-0.5 text-2xl font-semibold text-white">
                Sector 150 Price History (2019–26) &amp; 2030 Forecast
              </h2>
            </div>
            <span className="num-tabular rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-300">
              ₹5,800 → ₹14,200 → ₹21,800/sq.ft
            </span>
          </div>

          <div className="mt-5 grid grid-cols-5 gap-2 sm:grid-cols-10">
            {SECTOR_150_HISTORY.map((pt) => {
              const heightPct = Math.round((pt.rate / 22500) * 100);
              return (
                <div key={pt.year} className="flex flex-col items-center">
                  <span className="num-tabular mb-1 text-[10px] font-bold text-zinc-300">
                    {(pt.rate / 1000).toFixed(1)}k
                  </span>
                  <div className="flex h-36 w-full items-end rounded-lg bg-[#050A08] p-1">
                    <div
                      className={`w-full rounded-md ${
                        pt.isProj
                          ? "bg-gradient-to-t from-[#D9B664]/60 to-[#E6CA82]"
                          : "bg-gradient-to-t from-emerald-600 to-emerald-400"
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span
                    className={`mt-1.5 text-[10px] font-bold ${
                      pt.year === 2026
                        ? "text-[#E6CA82]"
                        : pt.isProj
                          ? "text-zinc-400"
                          : "text-emerald-300"
                    }`}
                  >
                    {pt.year}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 text-[11px] text-zinc-400">
            <span>
              <strong className="text-emerald-400">Green:</strong> Historical Avg Rate
              (2019–2026: +144%) • <strong className="text-[#E6CA82]">Gold:</strong>{" "}
              2027–2030 Forecast (10–12% CAGR)
            </span>
            <span>Source: ANAROCK, 99acres &amp; MagicBricks</span>
          </div>
        </div>

        <div className="valera-surface rounded-3xl p-6 lg:col-span-5">
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D9B664]">
            Why Investors Prefer Sector 150
          </span>
          <h2 className="font-display mt-0.5 text-2xl font-semibold text-white">
            5 Pillars of Institutional Alpha
          </h2>
          <ul className="mt-4 space-y-3 text-xs text-zinc-300">
            {[
              "Lowest population density in NCR: only ~50–80 families/acre vs 150+ in Noida Extension.",
              "Zero overhead wires: 100% underground cabling, storm-water drainage, and fiber network.",
              "Elite developer ring-fence: Tata, Godrej, ATS, ACE, Prateek, Eldeco, Samridhi, Mahagun, Max.",
              "Sports infrastructure moat: 9-hole golf course, cricket academies, and 42-acre central park.",
              "2026–2030 re-rating catalysts: Jewar Airport flight ops + FNG Expressway + Sector 148/145 Metro.",
            ].map((point) => (
              <li
                key={point}
                className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-[#050A08] p-3"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Filters + Complete Sector 150 Project Cards */}
      <section className="mt-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-400">
              Complete Sector 150 Sports City Directory
            </span>
            <h2 className="font-display mt-0.5 text-3xl font-semibold text-white">
              All {filtered.length} Listed Sector 150 Projects
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={builderFilter}
              onChange={(e) => setBuilderFilter(e.target.value)}
              className="rounded-xl border border-white/10 bg-[#0A1411] px-3 py-2 text-xs text-white outline-none focus:border-emerald-500"
            >
              {builders.map((b) => (
                <option key={b} value={b}>
                  {b === "All" ? "All Builders / Developers" : b}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-white/10 bg-[#0A1411] px-3 py-2 text-xs text-white outline-none focus:border-emerald-500"
            >
              <option value="All">All Delivery Status</option>
              <option value="ready">Ready to Move / OC</option>
              <option value="upcoming">2026–2027 Handover</option>
            </select>
          </div>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((prop) => (
            <PropertyCard
              key={prop.id}
              property={prop}
              compared={compareItems.some((c) => c.id === prop.id)}
              onToggleCompare={handleToggleCompare}
            />
          ))}
        </div>
      </section>

      {/* Complete Sector 150 Side-by-Side Comparison Table */}
      <section className="mt-10 overflow-hidden rounded-3xl border border-white/10 bg-[#0A1411]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-6 py-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E6CA82]">
              Research-Backed Matrix
            </span>
            <h2 className="font-display text-2xl font-semibold text-white">
              Sector 150 All-Project Comparison, History &amp; 2030 Forecast
            </h2>
          </div>
          <span className="text-xs text-zinc-400">
            Click Compare on any row to launch the 3-way matrix
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] text-left text-xs">
            <thead className="border-b border-white/10 bg-[#050A08] text-[10px] uppercase tracking-wider text-zinc-400">
              <tr>
                <th className="px-4 py-3.5">Project &amp; Developer</th>
                <th className="px-4 py-3.5">RERA / Status</th>
                <th className="px-4 py-3.5">Ticket Range</th>
                <th className="px-4 py-3.5">2026 Rate</th>
                <th className="px-4 py-3.5">2030 Forecast</th>
                <th className="px-4 py-3.5">Yield / IRR</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="num-tabular divide-y divide-white/5">
              {filtered.map((p) => {
                const traj = buildUnitRateTrajectory(p.entryRateInr, p.appreciationPct);
                const est2030 = traj[traj.length - 1]?.rate || p.entryRateInr;
                const minFp = p.floorPlans.length
                  ? Math.min(...p.floorPlans.map((f) => f.priceInr))
                  : p.minInvestmentInr;
                const maxFp = p.floorPlans.length
                  ? Math.max(...p.floorPlans.map((f) => f.priceInr))
                  : p.minInvestmentInr;
                const isCompared = compareItems.some((c) => c.id === p.id);

                return (
                  <tr key={p.id} className="hover:bg-white/[0.02]">
                    <td className="px-4 py-3.5">
                      <Link
                        href={`/properties/${p.slug}`}
                        className="font-bold text-white hover:text-[#E6CA82]"
                      >
                        {p.title.replace(" — Sector 150, Noida", "")}
                      </Link>
                      <div className="text-[11px] text-zinc-400">{p.developerName}</div>
                    </td>
                    <td className="px-4 py-3.5 text-[11px] text-emerald-300">
                      {p.reraOrApprovalId.split("•")[0]}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-[#E6CA82]">
                      {formatInrCompact(minFp)} – {formatInrCompact(maxFp)}
                      <span className="block text-[10px] font-normal text-zinc-400">
                        {p.floorPlans.length} layouts
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-bold text-white">
                      ₹{p.entryRateInr.toLocaleString("en-IN")}/sq.ft
                    </td>
                    <td className="px-4 py-3.5 font-bold text-emerald-400">
                      ₹{est2030.toLocaleString("en-IN")}/sq.ft
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="font-bold text-white">{p.targetIrr}% IRR</span>
                      <span className="block text-[10px] text-zinc-400">
                        {p.rentalYieldPct}% rent + {p.appreciationPct}% growth
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleToggleCompare(p)}
                          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                            isCompared
                              ? "border-[#D9B664] bg-[#D9B664] text-zinc-950"
                              : "border-white/15 text-zinc-300 hover:border-[#D9B664]/60"
                          }`}
                        >
                          <Scale className="h-3 w-3" />
                          {isCompared ? "Added" : "Compare"}
                        </button>
                        <Link
                          href={`/properties/${p.slug}`}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500 hover:text-zinc-950"
                        >
                          Layouts &amp; ROI
                          <ArrowUpRight className="h-3 w-3" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Dedicated Sector 150 Lead Capture */}
      <section className="mt-10 grid items-center gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D9B664]">
            Sector 150 Private Advisory
          </span>
          <h2 className="font-display mt-1 text-3xl font-semibold text-white">
            Get All {projects.length} Sector 150 Floor Plans, 3D Layouts &amp; Best Resale Quotes
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-zinc-400">
            Our Sector 144 Noida Expressway desk is 8 minutes from Sector 150. Book a
            guided tour comparing Tata, Godrej, ATS, ACE, Samridhi, Prateek, Eldeco,
            Mahagun &amp; Max Antara in a single afternoon.
          </p>
        </div>
        <div className="lg:col-span-7">
          <AdvisorInquiryForm />
        </div>
      </section>

      <CompareDrawer
        items={compareItems}
        onRemove={(id) =>
          setCompareItems((prev) => prev.filter((item) => item.id !== id))
        }
        onClear={() => setCompareItems([])}
      />
    </div>
  );
}
