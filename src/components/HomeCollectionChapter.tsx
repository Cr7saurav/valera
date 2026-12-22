"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, MapPin } from "lucide-react";
import {
  DESTINATION_RESEARCH,
  EDITORIAL_COLLECTIONS,
  type CollectionSlug,
  type DestinationRecord,
} from "@/lib/placeTaxonomy";

const MUNGER_CHAPTERS = [
  {
    id: "origin",
    label: "01 · Munger Yoga Ethos",
    title: "Why we start with stillness before speculation",
    body: "We come from Munger, Bihar, a city known for its tradition of yoga. For us, choosing land begins with a simple question. What do you want to do with this place?",
  },
  {
    id: "diligence",
    label: "02 · Ground Reality",
    title: "Approach road and title records come first",
    body: "That is why we show you the exact approach road, what the authority and title records say, and what remains unverified before we ever ask you to visit.",
  },
  {
    id: "holding",
    label: "03 · Holding Clarity",
    title: "Know the exit math before the booking cheque",
    body: "Before you visit any residential plot, farmland, or commercial floor, you see cash needed today, cost to hold, and what sale price breaks even.",
  },
] as const;

export function HomeCollectionChapter({
  destinations,
}: {
  destinations: DestinationRecord[];
}) {
  const [activeCollection, setActiveCollection] = useState<CollectionSlug>("spiritual-wealth");
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);

  const collectionInfo =
    EDITORIAL_COLLECTIONS.find((c) => c.slug === activeCollection) || EDITORIAL_COLLECTIONS[0];

  const featuredPlaces = destinations
    .filter((d) => d.collections.includes(activeCollection))
    .slice(0, 4);

  const activeChapter = MUNGER_CHAPTERS[activeChapterIdx];

  return (
    <section aria-labelledby="origin-collections-heading" className="py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Munger Origin Chapter */}
        <div className="grid gap-8 rounded-2xl border border-[#172820]/12 bg-[#FCFAF6] p-6 sm:p-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#745834]">
              Munger Origin Story
            </p>
            <h2
              id="origin-collections-heading"
              className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#172820] sm:text-4xl"
            >
              Our standard begins in Munger, Bihar
            </h2>
            <blockquote className="mt-4 border-l-2 border-[#947347] pl-4 text-sm leading-relaxed text-[#36453D]">
              &ldquo;We come from Munger, Bihar, a city known for its tradition of yoga. For us, choosing land begins with a simple question. What do you want to do with this place? That&apos;s why we show you the approach road, what the records say and what it could cost to hold, before you plan a visit.&rdquo;
            </blockquote>

            <div className="mt-6 flex flex-wrap gap-2">
              {MUNGER_CHAPTERS.map((ch, idx) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setActiveChapterIdx(idx)}
                  className={`min-h-[40px] rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    activeChapterIdx === idx
                      ? "bg-[#172820] !text-[#FCFAF6]"
                      : "border border-[#172820]/18 bg-[#F7F3EA] text-[#172820] hover:border-[#947347]"
                  }`}
                >
                  {ch.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-between overflow-hidden rounded-xl border border-[#172820]/12 bg-[#F7F3EA] lg:col-span-6">
            <div className="relative h-52 w-full border-b border-[#172820]/10 bg-[#101C16]">
              <Image
                src="/images/munger-yoga-owner.jpg"
                alt="Meditative yoga practice over tranquil sunset water — Munger Yoga Ethos"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#101C16]/85 via-[#101C16]/20 to-transparent" />
              <span className="absolute bottom-2.5 left-3.5 rounded-full bg-[#101C16]/85 px-2.5 py-1 text-[10px] font-medium text-[#E2C188]">
                Munger · City of Yoga Philosophy · Parcel photos pending
              </span>
            </div>

            <div className="flex flex-1 flex-col justify-between p-6">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#745834]">
                  {activeChapter.label}
                </p>
                <h3 className="font-display mt-2 text-2xl font-semibold text-[#172820]">
                  {activeChapter.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#36453D]">{activeChapter.body}</p>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#172820]/10 pt-4">
                <span className="text-[11px] text-[#4C5851]">
                  Munger live land parcels: 0 verified open offers (interest registration active)
                </span>
                <Link
                  href="/destinations/munger"
                  className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-[#172820] underline underline-offset-4 hover:text-[#745834]"
                >
                  Read Our Munger Story
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Short Editorial Collection Index */}
        <div className="mt-14">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#745834]">
                Collections by Buyer Purpose
              </p>
              <h3 className="font-display mt-1 text-3xl font-semibold tracking-tight text-[#172820]">
                Destinations &amp; Corridors
              </h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {EDITORIAL_COLLECTIONS.map((col) => (
                <button
                  key={col.slug}
                  type="button"
                  onClick={() => setActiveCollection(col.slug)}
                  className={`min-h-[40px] rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    activeCollection === col.slug
                      ? "bg-[#172820] !text-[#FCFAF6]"
                      : "border border-[#172820]/18 bg-[#FCFAF6] text-[#172820] hover:border-[#947347]"
                  }`}
                >
                  {col.title}
                </button>
              ))}
            </div>
          </div>

          <p className="mt-3 max-w-3xl text-xs text-[#4C5851]">{collectionInfo.editorialNote}</p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featuredPlaces.map((place) => {
              const research = DESTINATION_RESEARCH[place.slug] || null;
              const coverSrc = place.heroImage || research?.conceptualVisualUrl || null;
              const coverAlt =
                place.heroImage
                  ? place.heroCaption || `${place.name} real location view`
                  : research?.conceptualVisualCaption || `${place.name} location context`;

              return (
                <Link
                  key={place.slug}
                  href={`/destinations/${place.slug}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[#172820]/14 bg-[#FCFAF6] transition hover:border-[#947347]"
                >
                  <div className="relative h-48 w-full overflow-hidden bg-[#101C16]">
                    {coverSrc ? (
                      <>
                        <Image
                          src={coverSrc}
                          alt={coverAlt}
                          fill
                          sizes="(max-width: 768px) 100vw, 25vw"
                          className="object-cover transition duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#101C16]/85 via-[#101C16]/15 to-transparent" />
                        <span className="absolute left-3 top-3 rounded-full bg-[#101C16]/80 px-2.5 py-0.5 text-[10px] font-medium text-[#E2C188] backdrop-blur-sm">
                          {place.isPrimaryOrigin ? "Origin · Munger" : place.state}
                        </span>
                        <span className="absolute bottom-2.5 left-3 right-3 truncate text-[10px] font-medium text-[#F7F3EA]/90">
                          {place.slug === "munger"
                            ? "Munger Yoga Vision · Parcel photos pending"
                            : place.heroImage
                            ? "Real Location Photo · Parcel photos pending"
                            : "Regional Photo · Parcel photos pending"}
                        </span>
                      </>
                    ) : (
                      <div className="flex h-full flex-col justify-between bg-[#EFE8DA] p-4">
                        <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#745834]">
                          {place.state}
                        </span>
                        <div>
                          <p className="font-display text-2xl font-semibold text-[#172820]">
                            {place.name}
                          </p>
                          <p className="mt-1 text-[11px] text-[#4C5851]">
                            Site photography scheduled
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="font-display text-xl font-semibold text-[#172820]">
                          {place.name}
                        </h4>
                        <span className="inline-flex items-center gap-1 text-[11px] text-[#4C5851]">
                          <MapPin className="h-3 w-3 text-[#947347]" />
                          {place.state}
                        </span>
                      </div>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#4C5851]">
                        {place.headline}
                      </p>
                    </div>
                    <p className="mt-3 text-[11px] font-semibold text-[#745834] group-hover:underline">
                      Inspect destination brief &rarr;
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/destinations"
              className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-semibold text-[#745834] underline underline-offset-4 hover:text-[#172820]"
            >
              Explore all 14 destinations atlas
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href={`/collections/${activeCollection}`}
              className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-semibold text-[#172820] underline underline-offset-4 hover:text-[#745834]"
            >
              View all in {collectionInfo.title}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
