"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, MapPin } from "lucide-react";
import { formatInrCompact } from "@/lib/format";
import { resolveMediaCaption } from "@/lib/mediaManifest";
import { matchesDestination, type DestinationRecord } from "@/lib/placeTaxonomy";
import type { Property } from "@/lib/types";
import { VisitOrInterestForm } from "./VisitOrInterestForm";

type LandFinderCategory = "Plot" | "Agriculture Land" | "Commercial";

export function HomeLandFinder({
  properties,
  destinations,
}: {
  properties: Property[];
  destinations: DestinationRecord[];
}) {
  const [category, setCategory] = useState<LandFinderCategory>("Plot");
  const [destinationSlug, setDestinationSlug] = useState<string>("all");
  const [budgetCap, setBudgetCap] = useState<number>(0);
  const [showInterestBox, setShowInterestBox] = useState(false);

  const selectedDestination = useMemo(
    () => destinations.find((d) => d.slug === destinationSlug) || null,
    [destinations, destinationSlug]
  );

  const matching = useMemo(() => {
    const filtered = properties.filter((p) => {
      if (p.assetClass !== category) return false;
      if (destinationSlug !== "all" && !matchesDestination(p, destinationSlug)) {
        return false;
      }
      if (budgetCap > 0 && p.minInvestmentInr > budgetCap) {
        return false;
      }
      return true;
    });
    return filtered;
  }, [properties, category, destinationSlug, budgetCap]);

  const displayed = matching.slice(0, 3);

  function logEvent(eventName: string, extra?: Record<string, string>) {
    fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eventName,
        destinationSlug: destinationSlug === "all" ? "" : destinationSlug,
        assetClass: category,
        sourcePage: "home-finder",
        meta: extra || {},
      }),
    }).catch(() => {});
  }

  return (
    <section
      id="land-finder"
      aria-labelledby="land-finder-heading"
      className="border-y border-[#172820]/12 bg-[#FCFAF6]"
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="flex flex-col justify-between gap-4 border-b border-[#172820]/10 pb-6 md:flex-row md:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#745834]">
              Land Finder
            </p>
            <h2
              id="land-finder-heading"
              className="font-display mt-1.5 text-3xl font-semibold tracking-tight text-[#172820] sm:text-4xl"
            >
              Choose land type and location
            </h2>
          </div>
          <Link
            href="/land"
            className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-[#172820] underline underline-offset-4 hover:text-[#745834]"
          >
            Browse full inventory ({properties.length} live parcels &amp; projects)
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Category Toggles + Separate Sector 150 Commercial Link */}
        <div className="mt-6 flex flex-wrap items-center gap-2">
          {(
            [
              { id: "Plot", label: "Residential plots" },
              { id: "Agriculture Land", label: "Farm land" },
              { id: "Commercial", label: "Commercial land" },
            ] as const
          ).map((item) => {
            const active = category === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setCategory(item.id);
                  setShowInterestBox(false);
                }}
                className={`min-h-[44px] rounded-full px-4 py-2 text-xs font-semibold transition ${
                  active
                    ? "bg-[#172820] !text-[#FCFAF6]"
                    : "border border-[#172820]/18 bg-[#F7F3EA] text-[#172820] hover:border-[#947347]"
                }`}
              >
                {item.label}
              </button>
            );
          })}

          <Link
            href="/commercial/noida-sector-150"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#947347] bg-[#F7F3EA] px-4 py-2 text-xs font-semibold text-[#172820] transition hover:bg-[#172820] hover:!text-[#FCFAF6]"
          >
            Sector 150 commercial
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* District / Destination & Optional Budget Selector */}
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <label
              htmlFor="finder-destination"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#4C5851]"
            >
              Destination / District
            </label>
            <select
              id="finder-destination"
              value={destinationSlug}
              onChange={(e) => {
                const next = e.target.value;
                setDestinationSlug(next);
                setShowInterestBox(false);
                if (next !== "all") {
                  logEvent("destination_selected", { destinationSlug: next });
                }
              }}
              className="min-h-[44px] w-full rounded-lg border border-[#172820]/20 bg-[#FFFFFF] px-3.5 text-sm text-[#172820]"
            >
              <option value="all">All verified corridors</option>
              {destinations.map((dest) => (
                <option key={dest.slug} value={dest.slug}>
                  {dest.name}, {dest.state}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-4">
            <label
              htmlFor="finder-budget"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#4C5851]"
            >
              All-in purchase budget (optional)
            </label>
            <select
              id="finder-budget"
              value={budgetCap}
              onChange={(e) => setBudgetCap(Number(e.target.value))}
              className="min-h-[44px] w-full rounded-lg border border-[#172820]/20 bg-[#FFFFFF] px-3.5 text-sm text-[#172820]"
            >
              <option value={0}>Any budget</option>
              <option value={7_500_000}>Up to ₹75 Lakh</option>
              <option value={20_000_000}>Up to ₹2 Cr</option>
              <option value={50_000_000}>Up to ₹5 Cr</option>
            </select>
          </div>

          <div className="flex items-end lg:col-span-2">
            <Link
              href={`/land?assetClass=${encodeURIComponent(category)}${
                destinationSlug !== "all" ? `&destination=${encodeURIComponent(destinationSlug)}` : ""
              }`}
              className="lr-ink-btn flex min-h-[44px] w-full items-center justify-center rounded-lg px-4 text-xs font-semibold"
            >
              View all matching
            </Link>
          </div>
        </div>

        {/* Live Result Strip (Max 3 live offers OR honest empty-destination state) */}
        <div className="mt-7">
          {displayed.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-3">
              {displayed.map((p) => {
                const media = resolveMediaCaption(p.imageUrl, p.title);
                return (
                  <article
                    key={p.id}
                    className="flex flex-col justify-between overflow-hidden rounded-xl border border-[#172820]/14 bg-[#F7F3EA]"
                  >
                    <div>
                      <div className="relative h-44 w-full bg-[#EFE8DA]">
                        <Image
                          src={p.imageUrl || "/images/luxmi-raadha-land-aerial.jpg"}
                          alt={media.caption}
                          fill
                          sizes="(max-width: 768px) 100vw, 33vw"
                          className="object-cover"
                        />
                        <span className="absolute bottom-2 left-2 rounded-full bg-[#101C16]/85 px-2.5 py-0.5 text-[10px] font-medium text-[#FCFAF6]">
                          {media.scopeLabel}
                        </span>
                      </div>
                      <div className="p-5 pb-0">
                        <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-[#4C5851]">
                          <span>{p.assetClass}</span>
                          <span>Checked {p.checkedDate || "2026-12-19"}</span>
                        </div>
                        <h3 className="font-display mt-2 text-xl font-semibold leading-snug text-[#172820]">
                          {p.title}
                        </h3>
                        <p className="mt-1 flex items-center gap-1 text-xs text-[#4C5851]">
                          <MapPin className="h-3.5 w-3.5 text-[#947347]" />
                          {p.microMarket} · {p.city}
                        </p>
                        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#172820]/10 pt-3">
                          <div>
                            <p className="text-[11px] text-[#4C5851]">Entry ticket</p>
                            <p className="num-tabular text-sm font-semibold text-[#172820]">
                              {formatInrCompact(p.minInvestmentInr)}
                            </p>
                          </div>
                          <div>
                            <p className="text-[11px] text-[#4C5851]">Size / Unit</p>
                            <p className="text-xs font-medium text-[#172820]">{p.areaDisplay}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#172820]/10 p-5 pt-3.5">
                      <Link
                        href={`/property/${p.slug}`}
                        className="lr-ink-btn inline-flex min-h-[40px] flex-1 items-center justify-center rounded-lg px-3 text-xs font-semibold"
                      >
                        View land &amp; 3D
                      </Link>
                      <Link
                        href={`/roi?slug=${encodeURIComponent(p.slug)}`}
                        className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-[#172820]/20 bg-[#FCFAF6] px-3 text-xs font-semibold text-[#172820] hover:border-[#947347]"
                      >
                        Check ROI
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="rounded-xl border border-[#172820]/15 bg-[#F7F3EA] p-6">
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#745834]">
                    Availability notice — No silent substitutions
                  </p>
                  <h3 className="font-display mt-1 text-2xl font-semibold text-[#172820]">
                    No verified {category.toLowerCase()} parcels are currently open
                    {selectedDestination ? ` in ${selectedDestination.name}` : " for this filter"}.
                  </h3>
                  <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-[#4C5851]">
                    {selectedDestination?.planningAndRestrictionsNote ||
                      "We publish parcels only after record and approach-road checks. Leave your contact below to be notified first when a parcel opens here."}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => setShowInterestBox((v) => !v)}
                    className="lr-ink-btn min-h-[44px] rounded-lg px-4 py-2.5 text-xs font-semibold"
                  >
                    {selectedDestination
                      ? `Register interest in ${selectedDestination.name}`
                      : "Register interest in this search"}
                  </button>
                  {selectedDestination && (
                    <Link
                      href={`/destinations/${selectedDestination.slug}`}
                      className="inline-flex min-h-[44px] items-center rounded-lg border border-[#172820]/20 bg-[#FCFAF6] px-4 py-2.5 text-xs font-semibold text-[#172820]"
                    >
                      Read {selectedDestination.name} brief
                    </Link>
                  )}
                </div>
              </div>

              {showInterestBox && (
                <div className="mt-5">
                  <VisitOrInterestForm
                    intentType="destination_interest"
                    sourcePage="home-land-finder"
                    destinationSlug={selectedDestination?.slug || category.toLowerCase()}
                    destinationLabel={
                      selectedDestination
                        ? `${selectedDestination.name} (${category})`
                        : category
                    }
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
