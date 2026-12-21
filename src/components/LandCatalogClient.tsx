"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { MapPin, Search } from "lucide-react";
import { formatInrCompact } from "@/lib/format";
import { resolveMediaCaption } from "@/lib/mediaManifest";
import {
  matchesDestination,
  resolveDestinationSlug,
  type DestinationRecord,
} from "@/lib/placeTaxonomy";
import type { Property } from "@/lib/types";
import { VisitOrInterestForm } from "./VisitOrInterestForm";

type FilterTab = "All" | "Plot" | "Agriculture Land" | "Commercial" | "Residential";

export function LandCatalogClient({
  properties,
  destinations,
  initialAssetClass = "All",
  initialDestination = "all",
  initialQuery = "",
}: {
  properties: Property[];
  destinations: DestinationRecord[];
  initialAssetClass?: FilterTab;
  initialDestination?: string;
  initialQuery?: string;
}) {
  const [tab, setTab] = useState<FilterTab>(initialAssetClass);
  const [destinationSlug, setDestinationSlug] = useState<string>(initialDestination);
  const [query, setQuery] = useState<string>(initialQuery);

  const inferredSlugFromQuery = useMemo(() => resolveDestinationSlug(query), [query]);

  const activeDestSlug =
    destinationSlug !== "all" ? destinationSlug : inferredSlugFromQuery || "all";

  const activeDestination = useMemo(
    () => destinations.find((d) => d.slug === activeDestSlug) || null,
    [destinations, activeDestSlug]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return properties.filter((p) => {
      if (tab !== "All" && p.assetClass !== tab) return false;

      if (destinationSlug !== "all") {
        if (!matchesDestination(p, destinationSlug)) return false;
      } else if (inferredSlugFromQuery) {
        if (!matchesDestination(p, inferredSlugFromQuery)) return false;
      } else if (q) {
        const hay = `${p.title} ${p.city} ${p.state} ${p.microMarket} ${p.developerName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [properties, tab, destinationSlug, inferredSlugFromQuery, query]);

  return (
    <div className="space-y-8">
      {/* Filter Bar */}
      <div className="rounded-2xl border border-[#172820]/14 bg-[#FCFAF6] p-5">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: "All", label: `All Checked (${properties.length})` },
              { id: "Plot", label: "Residential Plots" },
              { id: "Agriculture Land", label: "Farm Land" },
              { id: "Commercial", label: "Commercial Land" },
              { id: "Residential", label: "Residences" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`min-h-[42px] rounded-full px-4 text-xs font-semibold transition ${
                tab === item.id
                  ? "bg-[#172820] !text-[#FCFAF6]"
                  : "border border-[#172820]/18 bg-[#F7F3EA] text-[#172820] hover:border-[#947347]"
              }`}
            >
              {item.label}
            </button>
          ))}

          <Link
            href="/commercial/noida-sector-150"
            className="inline-flex min-h-[42px] items-center rounded-full border border-[#947347] bg-[#F7F3EA] px-4 text-xs font-semibold text-[#172820] hover:bg-[#172820] hover:!text-[#FCFAF6]"
          >
            Noida Sector 150 Commercial &rarr;
          </Link>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-12">
          <div className="sm:col-span-5">
            <label htmlFor="land-dest-select" className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#4C5851]">
              Destination / Locality
            </label>
            <select
              id="land-dest-select"
              value={destinationSlug}
              onChange={(e) => setDestinationSlug(e.target.value)}
              className="min-h-[44px] w-full rounded-lg border border-[#172820]/20 bg-[#FFFFFF] px-3 text-sm text-[#172820]"
            >
              <option value="all">All destinations</option>
              {destinations.map((d) => (
                <option key={d.slug} value={d.slug}>
                  {d.name}, {d.state}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-7">
            <label htmlFor="land-search-input" className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#4C5851]">
              Search village, sector, or project (e.g., Munger, Gaya Ji, Bodh Gaya, Jattari)
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-[#4C5851]" />
              <input
                id="land-search-input"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type location or parcel name..."
                className="min-h-[44px] w-full rounded-lg border border-[#172820]/20 bg-[#FFFFFF] pr-3 pl-10 text-sm text-[#172820]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Results OR Honest Empty State */}
      {filtered.length > 0 ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => {
            const media = resolveMediaCaption(p.imageUrl, p.title);
            return (
              <article
                key={p.id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#172820]/14 bg-[#FCFAF6]"
              >
                <div>
                  <div className="relative h-48 w-full bg-[#EFE8DA]">
                    <Image
                      src={p.imageUrl}
                      alt={media.caption}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover"
                    />
                    <span className="absolute bottom-2 left-2 rounded-full bg-[#172820]/88 px-2.5 py-1 text-[10px] font-medium text-[#FCFAF6]">
                      {media.scopeLabel}
                    </span>
                  </div>

                  <div className="p-5">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-[#4C5851]">
                      <span>{p.assetClass}</span>
                      <span>Checked {p.checkedDate || "2026-12-19"}</span>
                    </div>
                    <h2 className="font-display mt-1.5 text-2xl font-semibold leading-snug text-[#172820]">
                      {p.title}
                    </h2>
                    <p className="mt-1 flex items-center gap-1 text-xs text-[#4C5851]">
                      <MapPin className="h-3.5 w-3.5 text-[#947347]" />
                      {p.microMarket} · {p.city}, {p.state}
                    </p>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#36453D]">
                      {p.summary}
                    </p>

                    <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#172820]/10 pt-3">
                      <div>
                        <p className="text-[11px] text-[#4C5851]">Asking Entry</p>
                        <p className="num-tabular text-base font-semibold text-[#172820]">
                          {formatInrCompact(p.minInvestmentInr)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] text-[#4C5851]">Approval / Size</p>
                        <p className="line-clamp-1 text-xs font-medium text-[#172820]">
                          {p.areaDisplay}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 border-t border-[#172820]/10 px-5 py-3.5">
                  <Link
                    href={`/property/${p.slug}`}
                    className="lr-ink-btn inline-flex min-h-[40px] flex-1 items-center justify-center rounded-lg px-3 text-xs font-semibold"
                  >
                    Inspect record &amp; unit
                  </Link>
                  <Link
                    href={`/roi?slug=${encodeURIComponent(p.slug)}`}
                    className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-[#172820]/20 bg-[#F7F3EA] px-3 text-xs font-semibold text-[#172820]"
                  >
                    ROI Lab
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="space-y-6 rounded-2xl border border-[#172820]/15 bg-[#FCFAF6] p-6 sm:p-8">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#745834]">
              Zero Unverified Substitutions
            </p>
            <h2 className="font-display mt-1.5 text-3xl font-semibold text-[#172820]">
              {activeDestination
                ? `No verified live parcels are open in ${activeDestination.name}, ${activeDestination.state} right now.`
                : "No verified parcels match this exact filter."}
            </h2>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#36453D]">
              {activeDestination
                ? `${activeDestination.planningAndRestrictionsNote} Rather than showing unrelated parcels from another district, we invite you to register interest for ${activeDestination.name}.`
                : "Clear a filter above or register your target district below so an advisor alerts you when records check out."}
            </p>
            {activeDestination && (
              <div className="mt-3">
                <Link
                  href={`/destinations/${activeDestination.slug}`}
                  className="text-xs font-semibold text-[#172820] underline underline-offset-4 hover:text-[#745834]"
                >
                  Open full {activeDestination.name} planning &amp; access brief &rarr;
                </Link>
              </div>
            )}
          </div>

          <VisitOrInterestForm
            intentType="destination_interest"
            sourcePage="land-catalog-empty"
            destinationSlug={activeDestination?.slug || (query.trim() || "custom-search")}
            destinationLabel={activeDestination?.name || query.trim() || "this filter"}
          />
        </div>
      )}
    </div>
  );
}
