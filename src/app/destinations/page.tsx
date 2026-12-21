import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { listPublishedDestinations, listPublishedProperties } from "@/lib/db";
import { DESTINATION_RESEARCH, matchesDestination } from "@/lib/placeTaxonomy";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "All 14 Destinations | The House of Luxmi & Raadha",
  description:
    "Explore Munger, Vrindavan, Garhmukteshwar, Jewar, Jim Corbett, Rishikesh, Goa, Panchkula, Dehradun, Haridwar, Gaya Ji, Bodh Gaya, Ayodhya, and Noida Sector 150 Commercial.",
};

export default function DestinationsIndexPage() {
  const destinations = listPublishedDestinations();
  const properties = listPublishedProperties();

  return (
    <div className="bg-[#F7F3EA] text-[#172820]">
      <section className="mx-auto max-w-7xl px-4 py-10 pb-20 sm:px-6 sm:py-14">
        <div className="max-w-3xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#745834]">
            Destination Briefs &amp; Corridors
          </p>
          <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#172820] sm:text-5xl">
            Fourteen geographies, documented with local clarity.
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#36453D] sm:text-base">
            Every destination dossier separates documented infrastructure and zoning context from conceptual corridor photography—and keeps localities such as Gaya Ji and Bodh Gaya strictly distinct.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {destinations.map((dest) => {
            const research = DESTINATION_RESEARCH[dest.slug] || null;
            const matching = properties.filter((p) => matchesDestination(p, dest.slug));
            const visualSrc =
              dest.heroImage || research?.conceptualVisualUrl || "/images/luxmi-raadha-land-aerial.jpg";
            const visualLabel = dest.heroImage
              ? "Documented Corridor Visual"
              : "Conceptual Destination Visual";

            return (
              <Link
                key={dest.slug}
                href={`/destinations/${dest.slug}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#172820]/14 bg-[#FCFAF6] transition hover:border-[#947347]"
              >
                <div className="relative h-52 w-full overflow-hidden border-b border-[#172820]/10 bg-[#101C16]">
                  <Image
                    src={visualSrc}
                    alt={`${dest.name}, ${dest.state} visual`}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#101C16]/85 via-[#101C16]/25 to-transparent" />
                  <div className="absolute left-3 right-3 top-3 flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#101C16]/85 px-2.5 py-1 text-[10px] font-medium text-[#E2C188] backdrop-blur-sm">
                      {dest.isPrimaryOrigin ? "Origin Home · Munger" : dest.state}
                    </span>
                    <span className="rounded-full bg-[#101C16]/75 px-2.5 py-1 text-[10px] font-medium text-[#F7F3EA]">
                      {matching.length} {matching.length === 1 ? "parcel" : "parcels"}
                    </span>
                  </div>
                  <p className="absolute bottom-2.5 left-3.5 text-[10px] font-medium text-[#F7F3EA]/85">
                    {visualLabel}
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
                    Open destination brief
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
