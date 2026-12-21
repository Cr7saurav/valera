import Image from "next/image";
import { DestinationSatelliteMap } from "@/components/DestinationSatelliteMap";
import { Sector150CommercialClient } from "@/components/Sector150CommercialClient";
import { listPublishedProperties } from "@/lib/db";
import { DESTINATION_RESEARCH } from "@/lib/placeTaxonomy";

export const dynamic = "force-dynamic";

export default function NoidaSector150CommercialPage() {
  const allPublished = listPublishedProperties();
  const adjacentCommercial = allPublished.filter(
    (p) =>
      p.slug === "sector-144-noida-expressway-commercial" ||
      p.slug === "sector-145-noida-sez-residential-commercial-plots" ||
      (p.assetClass === "Commercial" && p.city.toLowerCase().includes("noida"))
  );
  const sec150Research = DESTINATION_RESEARCH["noida-sector-150-commercial"];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 pb-20 sm:px-6">
      <div className="mb-8 grid gap-8 rounded-2xl border border-[#172820]/14 bg-[#FCFAF6] p-6 sm:p-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#745834]">
            Permanent Commercial Focus · Noida Expressway
          </p>
          <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#172820] sm:text-5xl">
            Noida Sector 150 Commercial
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#36453D]">
            Dedicated commercial intelligence for Sector 150 and the adjacent Sector 144 / Sector 145 Expressway corridor. Verified parcels, 3D aerial perspectives, live satellite location, lease assumptions, and missing Sector 150 subtypes are shown side by side without substitution.
          </p>
          {sec150Research && (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {sec150Research.governmentPlanningUpdates.map((u) => (
                <div key={u.title} className="rounded-xl border border-[#172820]/12 bg-[#F7F3EA] p-3.5 text-xs">
                  <p className="font-semibold text-[#172820]">{u.title}</p>
                  <p className="mt-1 text-[11px] text-[#4C5851]">{u.detail}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <figure className="overflow-hidden rounded-xl border border-[#172820]/14 bg-[#EFE8DA] lg:col-span-5">
          <div className="relative h-60 w-full sm:h-72">
            <Image
              src="/images/sector150-commercial-aerial.jpg"
              alt="Conceptual 3D aerial render of Noida Sector 150 commercial plaza and green corridor"
              fill
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="object-cover"
            />
            <span className="absolute bottom-2 left-2 rounded-full bg-[#172820]/88 px-2.5 py-1 text-[10px] font-medium text-[#FCFAF6]">
              Conceptual 3D Aerial Render
            </span>
          </div>
          <figcaption className="bg-[#F7F3EA] px-4 py-2 text-[11px] text-[#4C5851]">
            Conceptual 3D architectural perspective of Sector 150 / Expressway Commercial belt (not a specific unit boundary photo).
          </figcaption>
        </figure>
      </div>

      {/* Live Satellite Corridor View */}
      <div className="mb-8">
        <DestinationSatelliteMap
          name="Noida Sector 150 Commercial Corridor"
          state="Uttar Pradesh"
          latitude={28.426}
          longitude={77.482}
          parcels={adjacentCommercial}
        />
      </div>

      <Sector150CommercialClient adjacentHoldings={adjacentCommercial} />
    </div>
  );
}
