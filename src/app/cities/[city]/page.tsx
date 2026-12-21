import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Building2, Compass, ShieldCheck } from "lucide-react";
import { listPublishedProperties } from "@/lib/db";
import { BRAND } from "@/lib/brand";
import { formatInrCompact } from "@/lib/format";
import { AREA_DRIVER_PROFILES } from "@/lib/roiWealthEngine";

export const dynamic = "force-dynamic";

const CITY_CATALOG: Record<
  string,
  {
    name: string;
    state: string;
    region: string;
    headline: string;
    thesis: string;
    areaDriverSlug?: string;
    matchTerms: string[];
  }
> = {
  noida: {
    name: "Noida",
    state: "Uttar Pradesh",
    region: "NCR",
    headline: "Sector 150 Sports City & Noida–Greater Noida Expressway",
    thesis:
      "Low-density residential sanctuaries along Sector 150 paired with Sector 144/145 Expressway IT-SEZ commercial & mixed-use authority plots.",
    areaDriverSlug: "noida",
    matchTerms: ["noida", "sector 150", "sector 144", "sector 145"],
  },
  "greater-noida": {
    name: "Greater Noida & Yamuna Corridor",
    state: "Uttar Pradesh",
    region: "NCR",
    headline: "Jewar, Jattari & Yamuna Expressway Growth Belt",
    thesis:
      "Freehold plotted enclaves along NH-334D & Yamuna Expressway linked directly to Noida International Airport and YEIDA industrial/logistics zones.",
    areaDriverSlug: "yamuna-jewar",
    matchTerms: ["jattari", "jewar", "yamuna", "greater noida"],
  },
  jewar: {
    name: "Jewar",
    state: "Uttar Pradesh",
    region: "NCR",
    headline: "Noida International Airport (Jewar) & Logistics Axis",
    thesis:
      "Emerging aviation, plotted township, and laser-screed PEB warehouse opportunities anchored around NH-334D and Yamuna Expressway.",
    areaDriverSlug: "yamuna-jewar",
    matchTerms: ["jewar", "jattari", "yamuna"],
  },
  gurugram: {
    name: "Gurugram",
    state: "Haryana",
    region: "NCR",
    headline: "Golf Course Extension, SPR & Dwarka Expressway",
    thesis:
      "Institutionally tracked HARERA luxury corridors across Sectors 62, 63, 76, and 113 near IGI Airport & CyberHub.",
    areaDriverSlug: "gurugram",
    matchTerms: ["gurugram", "gurgaon"],
  },
  munger: {
    name: "Munger",
    state: "Bihar",
    region: "Eastern India",
    headline: "Yoga Capital Heritage & Sacred Ganga Corridor",
    thesis:
      "Founding home of The House of Luxmi & Raadha. Evaluated parcel by parcel for mutation clarity, flood-plain zoning, and cultural legacy ownership.",
    matchTerms: ["munger"],
  },
  dehradun: {
    name: "Dehradun",
    state: "Uttarakhand",
    region: "Himalayan Foothills",
    headline: "Rajpur Foothills Plots & High-Street Hospitality",
    thesis:
      "Contour-terraced residential villa plots and triple-net Rajpur Road retail showrooms backed by Delhi–Dehradun Economic Corridor transit.",
    matchTerms: ["dehradun", "rajpur"],
  },
};

export async function generateMetadata({ params }: { params: Promise<{ city: string }> }) {
  const { city } = await params;
  const info = CITY_CATALOG[city.toLowerCase()];
  if (!info) return {};
  return {
    title: `${info.name}, ${info.state} Real Estate & Land | ${BRAND.brandName}`,
    description: info.thesis,
  };
}

export default async function CityExplorerPage({
  params,
}: {
  params: Promise<{ city: string }>;
}) {
  const { city } = await params;
  const info = CITY_CATALOG[city.toLowerCase()];
  if (!info) notFound();

  const properties = listPublishedProperties();
  const cityProperties = properties.filter((p) =>
    info.matchTerms.some((t) =>
      `${p.title} ${p.city} ${p.state} ${p.microMarket}`.toLowerCase().includes(t)
    )
  );
  const driver = info.areaDriverSlug
    ? AREA_DRIVER_PROFILES.find((a) => a.slug === info.areaDriverSlug)
    : null;

  const groupedByDeveloper = new Map<string, typeof cityProperties>();
  for (const prop of cityProperties) {
    const dev = prop.developerName || "Independent / Authority Parcel";
    groupedByDeveloper.set(dev, [...(groupedByDeveloper.get(dev) || []), prop]);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 pb-20 sm:px-6">
      {/* Hierarchy Breadcrumb: Country -> Region -> State -> City */}
      <nav aria-label="Breadcrumb" className="mb-4 text-xs text-[#4C5851]">
        India <span className="mx-1">→</span> {info.region} <span className="mx-1">→</span>{" "}
        {info.state} <span className="mx-1">→</span>{" "}
        <strong className="text-[#172820]">{info.name}</strong>
      </nav>

      <div className="rounded-3xl border border-[#172820]/15 bg-[#FCFAF6] p-6 sm:p-10">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#745834]">
          Explore Cities &amp; Residences · {info.state}
        </p>
        <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#172820] sm:text-5xl">
          {info.headline}
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#36453D]">{info.thesis}</p>

        {driver && (
          <div className="mt-6 grid gap-4 border-t border-[#172820]/10 pt-6 sm:grid-cols-3">
            <div className="rounded-xl bg-[#F7F3EA] p-4">
              <div className="text-[10px] uppercase tracking-wider text-[#4C5851]">
                5Y Historical Benchmark CAGR
              </div>
              <div className="num-tabular font-display mt-1 text-2xl font-semibold text-[#172820]">
                {driver.historicalCagr5YrPct}% p.a.
              </div>
              <div className="mt-1 text-[10px] text-[#4C5851]">Past benchmark; never a guarantee</div>
            </div>
            <div className="rounded-xl bg-[#F7F3EA] p-4">
              <div className="text-[10px] uppercase tracking-wider text-[#4C5851]">
                Avg Corridor Rental Yield
              </div>
              <div className="num-tabular font-display mt-1 text-2xl font-semibold text-[#17634B]">
                {driver.avgRentalYieldPct}% p.a.
              </div>
              <div className="mt-1 text-[10px] text-[#4C5851]">Built / commercial units only</div>
            </div>
            <div className="rounded-xl bg-[#F7F3EA] p-4">
              <div className="text-[10px] uppercase tracking-wider text-[#4C5851]">
                Tracked Evidence Source
              </div>
              <div className="mt-1 text-xs font-medium text-[#172820]">{driver.sourceNote}</div>
            </div>
          </div>
        )}
      </div>

      {/* City Properties Grouped by Developer -> Project -> Units */}
      <div className="mt-10 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-2xl font-semibold text-[#172820]">
            Developers &amp; Active Projects in {info.name} ({cityProperties.length})
          </h2>
          <Link
            href="/developers"
            className="text-xs font-semibold text-[#745834] underline underline-offset-4"
          >
            Open Builder Verification Hub &rarr;
          </Link>
        </div>

        {cityProperties.length === 0 ? (
          <div className="rounded-2xl border border-[#172820]/14 bg-[#FCFAF6] p-8 text-center">
            <Compass className="mx-auto h-7 w-7 text-[#947347]" />
            <p className="font-display mt-3 text-2xl font-semibold text-[#172820]">
              Field Audit Underway for {info.name}
            </p>
            <p className="mx-auto mt-2 max-w-xl text-sm text-[#4C5851]">
              Parcels in {info.name} only appear here once title chain, approach road, and RERA/revenue extracts are verified. Request a field update or explore destination briefings.
            </p>
            <Link
              href={`/destinations/${city.toLowerCase() === "greater-noida" ? "jewar" : city.toLowerCase()}`}
              className="lr-ink-btn mt-5 inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-xs font-semibold"
            >
              Read {info.name} Destination Dossier
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          Array.from(groupedByDeveloper.entries()).map(([developer, items]) => (
            <section
              key={developer}
              className="rounded-2xl border border-[#172820]/14 bg-[#FCFAF6] p-6"
            >
              <div className="flex items-center gap-2 border-b border-[#172820]/10 pb-3">
                <Building2 className="h-4 w-4 text-[#947347]" />
                <h3 className="font-display text-xl font-semibold text-[#172820]">{developer}</h3>
              </div>
              <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {items.map((p) => (
                  <div
                    key={p.id}
                    className="flex flex-col justify-between rounded-xl border border-[#172820]/12 bg-[#F7F3EA] p-4"
                  >
                    <div>
                      <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-[#745834]">
                        <span>{p.assetClass}</span>
                        <span className="inline-flex items-center gap-1 text-[#17634B]">
                          <ShieldCheck className="h-3 w-3" />
                          {p.titleStatus}
                        </span>
                      </div>
                      <h4 className="font-display mt-1.5 text-lg font-semibold text-[#172820]">
                        {p.title}
                      </h4>
                      <p className="mt-1 text-xs text-[#4C5851]">{p.microMarket}</p>
                      <p className="num-tabular mt-2 text-xs font-semibold text-[#172820]">
                        From {formatInrCompact(p.minInvestmentInr)} · {p.areaDisplay}
                      </p>
                    </div>
                    <div className="mt-4 flex gap-2">
                      <Link
                        href={`/property/${p.slug}`}
                        className="lr-ink-btn flex-1 rounded-lg py-2 text-center text-xs font-semibold"
                      >
                        3D &amp; Unit Details
                      </Link>
                      <Link
                        href={`/roi?slug=${p.slug}`}
                        className="rounded-lg border border-[#172820]/20 bg-[#FCFAF6] px-3 py-2 text-xs font-semibold text-[#172820]"
                      >
                        ROI
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))
        )}
      </div>
    </div>
  );
}
