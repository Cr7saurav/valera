"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, MapPin, Search } from "lucide-react";

export interface DestinationDirectoryCardItem {
  slug: string;
  name: string;
  state: string;
  headline: string;
  storyLead: string;
  collections: string[];
  isPrimaryOrigin?: boolean;
  visualSrc: string;
  visualBadge: string;
  liveCount: number;
}

const REGION_TABS = [
  { id: "all", label: "All 14 Corridors" },
  { id: "origin", label: "Munger & Bihar Heritage" },
  { id: "spiritual-wealth", label: "Spiritual & Ganga Belt" },
  { id: "land-and-nature", label: "Himalayas, Orchards & Coast" },
  { id: "connected-land", label: "Expressway & Airport Growth" },
] as const;

export function DestinationsDirectoryClient({
  items,
}: {
  items: DestinationDirectoryCardItem[];
}) {
  const [activeTab, setActiveTab] = useState<(typeof REGION_TABS)[number]["id"]>("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (activeTab === "origin") {
        if (item.state.toLowerCase() !== "bihar") return false;
      } else if (activeTab !== "all") {
        if (!item.collections.includes(activeTab)) return false;
      }
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.state.toLowerCase().includes(q) ||
        item.headline.toLowerCase().includes(q) ||
        item.storyLead.toLowerCase().includes(q)
      );
    });
  }, [items, activeTab, query]);

  return (
    <div className="space-y-8">
      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-[#172820]/14 bg-[#FCFAF6] p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {REGION_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[38px] rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                activeTab === tab.id
                  ? "bg-[#172820] !text-[#FCFAF6] [[data-theme=dark]_&]:!bg-[#E2C188] [[data-theme=dark]_&]:!text-[#101C16]"
                  : "border border-[#172820]/20 bg-[#F7F3EA] !text-[#172820] hover:border-[#947347] [[data-theme=dark]_&]:border-[#C5A373]/30 [[data-theme=dark]_&]:bg-[#101C16] [[data-theme=dark]_&]:!text-[#F7F3EA]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <label className="relative flex w-full items-center lg:w-72">
          <Search className="pointer-events-none absolute left-3 h-4 w-4 text-[#745834]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search city or state..."
            className="min-h-[40px] w-full rounded-full border border-[#172820]/18 bg-[#F7F3EA] pl-9 pr-4 text-xs text-[#172820] placeholder:text-[#6C625B] focus:border-[#947347] focus:outline-none"
          />
        </label>
      </div>

      {/* Munger Origin Spotlight Card when showing All or Origin */}
      {(activeTab === "all" || activeTab === "origin") && !query && (
        <div className="overflow-hidden rounded-2xl border border-[#947347]/45 bg-[#101C16] text-[#FCFAF6]">
          <div className="grid lg:grid-cols-12">
            <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-6">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-[#E2C188]/45 bg-[#172820] px-3 py-1 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#E2C188]">
                  Registered Origin · Munger, Bihar
                </span>
                <h2 className="font-display mt-3 text-3xl font-semibold leading-tight text-[#FCFAF6] sm:text-4xl">
                  Our Roots Begin in Munger — Yoga Heritage &amp; Ganga Bank
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#F7F3EA]/85">
                  Explore real district &amp; Wikimedia heritage views of Bihar School of Yoga (Ganga Darshan hilltop), Sita Kund thermal spring (Munger District Administration portal), and Ganga Ghats—paired transparently with parcel diligence status (0 verified parcels open; interest active).
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/destinations/munger"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#E2C188] px-5 py-2.5 text-xs font-semibold text-[#101C16] transition hover:bg-[#C5A373]"
                >
                  Open Munger Full Dossier
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-1 bg-[#0B1410] p-2 sm:gap-2 sm:p-3 lg:col-span-6">
              {[
                {
                  src: "/images/destinations/munger-yoga-heritage.jpg",
                  label: "Bihar School of Yoga",
                  srcNote: "Wikimedia Commons",
                },
                {
                  src: "/images/destinations/munger-kharagpur-jheel.jpg",
                  label: "Sita Kund Thermal Spring",
                  srcNote: "munger.nic.in",
                },
                {
                  src: "/images/destinations/munger-ganga-ghat.jpg",
                  label: "Ganga Bank, Munger",
                  srcNote: "Wikimedia Commons",
                },
              ].map((img) => (
                <figure key={img.src} className="relative min-h-[210px] overflow-hidden rounded-xl bg-[#172820]">
                  <Image
                    src={img.src}
                    alt={`${img.label}, Munger (${img.srcNote})`}
                    fill
                    sizes="(max-width: 1024px) 33vw, 18vw"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#101C16]/90 via-transparent to-transparent" />
                  <figcaption className="absolute inset-x-0 bottom-0 p-2.5 text-[10px]">
                    <span className="block font-semibold text-[#FCFAF6]">{img.label}</span>
                    <span className="text-[#E2C188]">{img.srcNote}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Grid of Matching Destinations */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((dest) => (
          <Link
            key={dest.slug}
            href={`/destinations/${dest.slug}`}
            className="group flex flex-col overflow-hidden rounded-2xl border border-[#172820]/14 bg-[#FCFAF6] transition hover:border-[#947347]"
          >
            <div className="relative h-56 w-full overflow-hidden border-b border-[#172820]/10 bg-[#101C16]">
              <Image
                src={dest.visualSrc}
                alt={`${dest.name}, ${dest.state} real location photograph`}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#101C16]/85 via-[#101C16]/25 to-transparent" />
              <div className="absolute left-3 right-3 top-3 flex items-center justify-between gap-2">
                <span className="rounded-full bg-[#101C16]/85 px-2.5 py-1 text-[10px] font-medium text-[#E2C188] backdrop-blur-sm">
                  {dest.isPrimaryOrigin ? "Origin Home · Munger" : dest.state}
                </span>
                <span className="rounded-full bg-[#101C16]/80 px-2.5 py-1 text-[10px] font-medium text-[#F7F3EA]">
                  {dest.liveCount > 0
                    ? `${dest.liveCount} ${dest.liveCount === 1 ? "parcel" : "parcels"}`
                    : "Interest open"}
                </span>
              </div>
              <p className="absolute bottom-2.5 left-3.5 right-3.5 truncate text-[10px] font-medium text-[#F7F3EA]/90">
                {dest.visualBadge}
              </p>
            </div>

            <div className="flex flex-1 flex-col justify-between p-5">
              <div>
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#745834]">
                  <MapPin className="h-3.5 w-3.5 text-[#947347]" />
                  <span>
                    {dest.name}, {dest.state}
                  </span>
                </div>
                <h2 className="font-display mt-2 text-xl font-semibold leading-snug text-[#172820]">
                  {dest.headline}
                </h2>
                <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[#4C5851]">
                  {dest.storyLead}
                </p>
              </div>

              <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#172820] group-hover:text-[#745834]">
                Open destination dossier
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
