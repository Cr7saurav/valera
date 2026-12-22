import {
  DestinationsDirectoryClient,
  type DestinationDirectoryCardItem,
} from "@/components/DestinationsDirectoryClient";
import { listPublishedDestinations, listPublishedProperties } from "@/lib/db";
import { DESTINATION_RESEARCH, matchesDestination } from "@/lib/placeTaxonomy";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "All 14 Destinations Atlas | The House of Luxmi & Raadha",
  description:
    "Explore Munger, Vrindavan, Garhmukteshwar, Jewar, Jim Corbett, Rishikesh, Goa, Panchkula, Dehradun, Haridwar, Gaya Ji, Bodh Gaya, Noida, and Sector 150 Commercial with real location photos and local legal clarity.",
};

export default function DestinationsIndexPage() {
  const destinations = listPublishedDestinations();
  const properties = listPublishedProperties();

  const items: DestinationDirectoryCardItem[] = destinations.map((dest) => {
    const research = DESTINATION_RESEARCH[dest.slug] || null;
    const matching = properties.filter((p) => matchesDestination(p, dest.slug));
    const visualSrc =
      dest.heroImage || research?.conceptualVisualUrl || "/images/luxmi-raadha-land-aerial.jpg";
    const visualBadge =
      dest.slug === "munger"
        ? "Munger Yoga Sanctuary Vision · Parcel photos pending"
        : dest.heroImage
        ? "Real Location Photo · Parcel shoot pending"
        : research?.conceptualVisualUrl
        ? "Regional Photo · Parcel photos pending"
        : "Corridor Context Visual";

    return {
      slug: dest.slug,
      name: dest.name,
      state: dest.state,
      headline: dest.headline,
      storyLead: dest.storyLead,
      collections: dest.collections,
      isPrimaryOrigin: dest.isPrimaryOrigin,
      visualSrc,
      visualBadge,
      liveCount: matching.length,
    };
  });

  return (
    <div className="bg-[#F7F3EA] text-[#172820]">
      <section className="mx-auto max-w-7xl px-4 py-10 pb-20 sm:px-6 sm:py-14">
        <div className="max-w-3xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#745834]">
            Destination Briefs &amp; Real Location Atlas
          </p>
          <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#172820] sm:text-5xl">
            Fourteen destinations across India, grounded in real place context.
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#36453D] sm:text-base">
            Explore real heritage and corridor photographs across Bihar, Uttar Pradesh, Uttarakhand, Haryana, and Goa. Every dossier separates destination photography, infrastructure status, and local zoning rules (keeping Gaya Ji and Bodh Gaya strictly distinct).
          </p>
        </div>

        <div className="mt-8">
          <DestinationsDirectoryClient items={items} />
        </div>
      </section>
    </div>
  );
}
