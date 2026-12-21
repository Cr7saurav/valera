import Image from "next/image";
import { listPublishedDestinations, listPublishedProperties } from "@/lib/db";
import { LandCatalogClient } from "@/components/LandCatalogClient";

export const dynamic = "force-dynamic";

export default async function LandPage({
  searchParams,
}: {
  searchParams: Promise<{ assetClass?: string; destination?: string; q?: string }>;
}) {
  const params = await searchParams;
  const properties = listPublishedProperties();
  const destinations = listPublishedDestinations();

  const allowedTabs = new Set(["All", "Plot", "Agriculture Land", "Commercial", "Residential"]);
  const initialAssetClass = allowedTabs.has(params.assetClass || "")
    ? (params.assetClass as "All" | "Plot" | "Agriculture Land" | "Commercial" | "Residential")
    : "All";

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 pb-20 sm:px-6">
      <div className="mb-8 grid items-center gap-6 rounded-2xl border border-[#172820]/14 bg-[#FCFAF6] p-6 sm:p-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#745834]">
            Verified Land &amp; Corridor Catalog
          </p>
          <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#172820] sm:text-5xl">
            Residential plots, farmland &amp; commercial land
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#36453D]">
            Open any parcel to inspect its interactive 3D aerial massing, live satellite map, 2021–2026 price trajectory, step-by-step investing protocol, and exact break-even math. Destinations with zero live inventory never display filler plots from other cities.
          </p>
        </div>
        <figure className="overflow-hidden rounded-xl border border-[#172820]/14 bg-[#EFE8DA] lg:col-span-5">
          <div className="relative h-48 w-full">
            <Image
              src="/images/luxmi-raadha-land-aerial.jpg"
              alt="Conceptual aerial visualization of curated residential plots and farmland along a river corridor"
              fill
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="object-cover"
            />
            <span className="absolute bottom-2 left-2 rounded-full bg-[#172820]/88 px-2.5 py-1 text-[10px] font-medium text-[#FCFAF6]">
              Conceptual 3D Aerial Masterplan
            </span>
          </div>
          <figcaption className="bg-[#F7F3EA] px-3.5 py-2 text-[11px] text-[#4C5851]">
            Representative aerial land layout visual (each parcel page opens live satellite &amp; 3D view)
          </figcaption>
        </figure>
      </div>

      <LandCatalogClient
        properties={properties}
        destinations={destinations}
        initialAssetClass={initialAssetClass}
        initialDestination={params.destination || "all"}
        initialQuery={params.q || ""}
      />
    </div>
  );
}
