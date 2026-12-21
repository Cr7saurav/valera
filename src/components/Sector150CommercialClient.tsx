"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, MapPin } from "lucide-react";
import { formatInrCompact, formatInrFull } from "@/lib/format";
import type { Property } from "@/lib/types";
import { VisitOrInterestForm } from "./VisitOrInterestForm";

type CommercialSubtype =
  | "all"
  | "sec150-shops"
  | "sec150-offices"
  | "sec150-plots"
  | "adjacent-144-145";

export function Sector150CommercialClient({
  adjacentHoldings,
}: {
  adjacentHoldings: Property[];
}) {
  const [subtype, setSubtype] = useState<CommercialSubtype>("all");

  const isSec150DirectSubtype =
    subtype === "sec150-shops" || subtype === "sec150-offices" || subtype === "sec150-plots";

  return (
    <div className="space-y-8">
      {/* Subtype Filter Strip */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: "all", label: "Overview (All Commercial Checks)" },
            { id: "sec150-shops", label: "Sector 150 Retail Shops (0 live)" },
            { id: "sec150-offices", label: "Sector 150 Offices (0 live)" },
            { id: "sec150-plots", label: "Sector 150 Commercial Plots (0 live)" },
            { id: "adjacent-144-145", label: `Adjacent Sector 144 / 145 (${adjacentHoldings.length} documented)` },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSubtype(item.id)}
            className={`min-h-[42px] rounded-full px-4 text-xs font-semibold transition ${
              subtype === item.id
                ? "bg-[#172820] !text-[#FCFAF6]"
                : "border border-[#172820]/18 bg-[#FCFAF6] text-[#172820] hover:border-[#947347]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Explicit Sector 150 Proper Inventory Honesty Card */}
      {(subtype === "all" || isSec150DirectSubtype) && (
        <section className="rounded-2xl border-2 border-[#947347]/55 bg-[#FCFAF6] p-6 sm:p-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#745834]">
            Boundary &amp; Inventory Verification — Noida Sector 150 Proper
          </p>
          <h2 className="font-display mt-2 text-3xl font-semibold text-[#172820]">
            0 verified commercial units inside Sector 150 boundary are open right now
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#36453D]">
            Sector 150 is predominantly low-density residential Sports City housing. Rather than falsely relabelling adjacent Sector 144 or Sector 145 commercial offices as inside Sector 150, we separate them cleanly and verify UP-RERA commercial allotment before publishing any Sector 150 retail shop or SCO plot.
          </p>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-[#172820]/12 bg-[#F7F3EA] p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4C5851]">
                Required Commercial Checks
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#172820]">
                Noida Authority commercial FAR &amp; allotment letter, UP-RERA commercial registration, and fire NOC.
              </p>
            </div>
            <div className="rounded-xl border border-[#172820]/12 bg-[#F7F3EA] p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4C5851]">
                Lease &amp; Cash-Flow Rule
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#172820]">
                ROI Lab separates lock-in rent, GST input rules, parking charges, and CAM before citing net yield.
              </p>
            </div>
            <div className="rounded-xl border border-[#172820]/12 bg-[#F7F3EA] p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4C5851]">
                Direct Sector 150 Alert
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#172820]">
                Request the Sector 150 Commercial dossier below for immediate notification upon title confirmation.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Adjacent Verified Expressway Commercial Holdings (Explicitly Labelled Adjacent) */}
      {(subtype === "all" || subtype === "adjacent-144-145") && (
        <section>
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#745834]">
                Adjacent Noida Expressway Holdings (Explicit Locality Labels)
              </p>
              <h2 className="font-display mt-1 text-3xl font-semibold text-[#172820]">
                Verified commercial opportunities in Sector 144 &amp; Sector 145
              </h2>
            </div>
            <span className="text-xs text-[#4C5851]">
              Shown separately from Sector 150 boundary
            </span>
          </div>

          <div className="mt-5 grid gap-5 md:grid-cols-2">
            {adjacentHoldings.map((p) => (
              <article
                key={p.id}
                className="flex flex-col justify-between rounded-2xl border border-[#172820]/15 bg-[#FCFAF6] p-6"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium text-[#745834]">
                    <span>{p.assetClass} · {p.city}</span>
                    <span>Checked {p.checkedDate || "2026-12-19"}</span>
                  </div>
                  <h3 className="font-display mt-2 text-2xl font-semibold text-[#172820]">
                    {p.title}
                  </h3>
                  <p className="mt-1 flex items-center gap-1 text-xs text-[#4C5851]">
                    <MapPin className="h-3.5 w-3.5 text-[#947347]" />
                    {p.microMarket}
                  </p>
                  <p className="mt-3 text-xs leading-relaxed text-[#36453D]">{p.summary}</p>

                  <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#172820]/10 pt-3">
                    <div>
                      <p className="text-[11px] text-[#4C5851]">Entry Ticket</p>
                      <p className="num-tabular text-base font-semibold text-[#172820]">
                        {formatInrFull(p.minInvestmentInr)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#4C5851]">Total Valuation / Size</p>
                      <p className="text-xs font-medium text-[#172820]">
                        {formatInrCompact(p.totalValuationInr)} · {p.areaDisplay}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-2.5 border-t border-[#172820]/10 pt-4">
                  <Link
                    href={`/property/${p.slug}`}
                    className="lr-ink-btn inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-lg px-4 text-xs font-semibold"
                  >
                    Inspect Record &amp; Risks
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href={`/roi?slug=${encodeURIComponent(p.slug)}`}
                    className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-[#172820]/20 bg-[#F7F3EA] px-4 text-xs font-semibold text-[#172820]"
                  >
                    Model in ROI Lab
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Dedicated Commercial Brief / Site Visit Request */}
      <VisitOrInterestForm
        intentType="destination_interest"
        sourcePage="commercial-noida-sector-150"
        destinationSlug="noida-sector-150-commercial"
        destinationLabel="Noida Sector 150 Commercial & Expressway Corridor"
        heading="Request Sector 150 Commercial Brief or Expressway Site Walk-through"
        submitLabel="Request Sector 150 Commercial Brief"
      />
    </div>
  );
}
