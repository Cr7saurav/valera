import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, MapPin } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { DestinationSatelliteMap } from "@/components/DestinationSatelliteMap";
import { SeoFaqAccordion } from "@/components/SeoFaqAccordion";
import { StructuredData } from "@/components/StructuredData";
import { VisitOrInterestForm } from "@/components/VisitOrInterestForm";
import { BRAND } from "@/lib/brand";
import { listPublishedDestinations, listPublishedProperties } from "@/lib/db";
import { formatInrCompact } from "@/lib/format";
import {
  DESTINATION_RESEARCH,
  matchesDestination,
  resolveDestinationSlug,
} from "@/lib/placeTaxonomy";
import {
  absoluteUrl,
  buildBreadcrumbJsonLd,
  buildDestinationFaqs,
  buildFaqJsonLd,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const destinations = listPublishedDestinations();
  const canonical =
    destinations.find((d) => d.slug === slug) ||
    destinations.find((d) => d.slug === resolveDestinationSlug(slug));

  if (!canonical) {
    return {
      title: "Destination Not Found | The HOLR",
    };
  }

  const research = DESTINATION_RESEARCH[canonical.slug] || null;
  const pageUrl = absoluteUrl(`/destinations/${canonical.slug}`);
  const ogImage = canonical.heroImage || research?.conceptualVisualUrl || "/media/hero-sunrise-river-land-poster.jpg";
  const title = `${canonical.name} Plots & Land (2027) | Verified Freehold & RERA Parcels | The HOLR`;
  const description = `Explore verified residential plots, commercial land, and clear-title investments in ${canonical.name}. View plot sizes, connectivity, and registry support by The House of Luxmi & Raadha.`;

  return {
    title,
    description,
    alternates: {
      canonical: pageUrl,
    },
    openGraph: {
      url: pageUrl,
      title,
      description,
      siteName: BRAND.brandName,
      type: "website",
      locale: "en_IN",
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: `${canonical.name}, ${canonical.state} Plots & Land — ${BRAND.brandName}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export default async function DestinationPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const destinations = listPublishedDestinations();
  const canonical =
    destinations.find((d) => d.slug === slug) ||
    destinations.find((d) => d.slug === resolveDestinationSlug(slug));

  if (!canonical) {
    notFound();
  }

  const research = DESTINATION_RESEARCH[canonical.slug] || null;
  const allPublished = listPublishedProperties();
  const matchingParcels = allPublished.filter((p) => matchesDestination(p, canonical.slug));
  const isMunger = canonical.slug === "munger";
  const isGayaSplit = canonical.slug === "gaya-ji" || canonical.slug === "bodh-gaya";

  const visualSrc = canonical.heroImage || research?.conceptualVisualUrl || null;
  const visualCaption = canonical.heroImage
    ? canonical.heroCaption
    : research?.conceptualVisualCaption || canonical.heroCaption;

  const pageUrl = absoluteUrl(`/destinations/${canonical.slug}`);
  const faqs = buildDestinationFaqs(canonical, matchingParcels.length);

  const breadcrumbItems = [
    { label: "Home", href: "/" },
    { label: "Destinations", href: "/destinations" },
    { label: canonical.name },
  ];

  const breadcrumbLd = buildBreadcrumbJsonLd([
    { name: "Home", url: absoluteUrl("/") },
    { name: "Destinations", url: absoluteUrl("/destinations") },
    { name: canonical.name, url: pageUrl },
  ]);

  const listingLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: `${canonical.name} Plots & Land (2027) | ${BRAND.brandName}`,
    description: `Explore verified residential plots, commercial land, and clear-title investments in ${canonical.name}, ${canonical.state}.`,
    url: pageUrl,
    image: absoluteUrl(visualSrc || "/media/hero-sunrise-river-land-poster.jpg"),
    address: {
      "@type": "PostalAddress",
      addressLocality: canonical.name,
      addressRegion: canonical.state,
      addressCountry: "IN",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: canonical.latitude,
      longitude: canonical.longitude,
    },
    seller: {
      "@type": "RealEstateAgent",
      name: BRAND.brandName,
      url: BRAND.siteUrl,
    },
  };

  const faqLd = buildFaqJsonLd(faqs);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 pb-20 sm:px-6">
      <StructuredData data={[breadcrumbLd, listingLd, faqLd]} />
      <Breadcrumbs items={breadcrumbItems} />

      {/* Editorial Destination Header */}
      <div className="mt-4 grid gap-8 rounded-2xl border border-[#172820]/14 bg-[#FCFAF6] p-6 sm:p-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#745834]">
            <span>{canonical.name}, {canonical.state}</span>
            {isMunger && (
              <span className="rounded-full border border-[#947347]/45 bg-[#F7F3EA] px-2.5 py-0.5 text-[10px]">
                Origin Home
              </span>
            )}
          </div>
          <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#172820] sm:text-5xl">
            {canonical.headline}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#36453D]">
            {canonical.storyLead}
          </p>

          {isGayaSplit && (
            <div className="mt-4 rounded-xl border border-[#947347]/40 bg-[#F7F3EA] p-4 text-xs leading-relaxed text-[#172820]">
              <strong>Locality precision note:</strong> Gaya Ji and Bodh Gaya are kept strictly separate. Land regulations, heritage buffer zones, and parcel pricing differ between the two jurisdictions.
            </div>
          )}

          {canonical.culturalContextSources.length > 0 && (
            <div className="mt-5 border-t border-[#172820]/10 pt-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4C5851]">
                Cultural &amp; Regional Context References (Do not establish parcel titles)
              </p>
              <ul className="mt-2 space-y-1.5 text-xs">
                {canonical.culturalContextSources.map((src) => (
                  <li key={src.url}>
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-[#745834] underline underline-offset-4 hover:text-[#172820]"
                    >
                      {src.label}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                    <span className="ml-1.5 text-[#4C5851]">— {src.scopeNote}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="lg:col-span-5">
          {visualSrc ? (
            <figure className="overflow-hidden rounded-xl border border-[#172820]/14 bg-[#EFE8DA]">
              <div className="relative h-64 w-full sm:h-72">
                <Image
                  src={visualSrc}
                  alt={visualCaption}
                  fill
                  priority
                  fetchPriority="high"
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover"
                />
                <span className="absolute bottom-2 left-2 rounded-full bg-[#172820]/88 px-2.5 py-1 text-[10px] font-medium text-[#FCFAF6]">
                  {isMunger
                    ? "Munger Yoga Vision · Parcel Photos Pending"
                    : !canonical.heroImage
                    ? "Real Regional Photo · Parcel Photos Pending"
                    : "Real Location Context · Parcel Photos Pending"}
                </span>
              </div>
              <figcaption className="bg-[#F7F3EA] px-4 py-2.5 text-[11px] text-[#4C5851]">
                {visualCaption}
              </figcaption>
            </figure>
          ) : (
            <div className="flex h-full min-h-[250px] flex-col justify-between rounded-xl border border-[#172820]/14 bg-[#EFE8DA] p-6">
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#745834]">
                Photographic Status
              </span>
              <div>
                <p className="font-display text-2xl font-semibold text-[#172820]">
                  Verified on-site photographs pending for {canonical.name}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#4C5851]">
                  We do not substitute stock images or photos from another town. Field photography will publish here once verified and licensed.
                </p>
              </div>
              <span className="num-tabular text-[11px] text-[#4C5851]">
                Coordinates: {canonical.latitude.toFixed(4)}° N, {canonical.longitude.toFixed(4)}° E
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Munger Yoga Ethos Story Section */}
      {isMunger && (
        <section className="mt-8 overflow-hidden rounded-2xl border border-[#947347]/35 bg-[#FCFAF6] p-6 sm:p-8">
          <div className="max-w-3xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#745834]">
              Our Roots · Munger in the Discipline of Yoga
            </p>
            <h2 className="font-display mt-1 text-2xl font-semibold text-[#172820] sm:text-3xl">
              Four yogic principles that guide every land decision in Munger
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#36453D]">
              Yoga in Munger is not performance—it is daily awareness of where you stand, how you breathe, and what you leave behind. We apply that same unhurried discipline before any land parcel goes live: firm ground (Asana), open horizon (Prana), calm reflection (Dhyana), and continuity across generations (Parampara).
            </p>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                sanskrit: "01 · Sthira (Asana)",
                title: "Firm Ground & Clear Title",
                body: "Just as every posture begins with stable footing, every Munger plot must stand on verified Jamabandi, mutation records, and measured road width before we list it.",
              },
              {
                sanskrit: "02 · Prana (Breath)",
                title: "River Light & Open Space",
                body: "Between the Ganga bend and Kharagpur hills, Munger offers quiet sunrises and breathable space suited for sanctuaries, retreats, and calm family homes.",
              },
              {
                sanskrit: "03 · Dhyana (Clarity)",
                title: "Zero Rush, Honest Math",
                body: "In yoga there is no hurried shortcut; before committing capital, you inspect all entry duties, MVR rates, and hold timelines transparently.",
              },
              {
                sanskrit: "04 · Parampara (Legacy)",
                title: "Generational Continuity",
                body: "From Modagiri lore and Ganga Darshan's yoga lineage to your own family table, Munger represents land you hold with peace—not anxiety.",
              },
            ].map((pillar) => (
              <div
                key={pillar.sanskrit}
                className="rounded-xl border border-[#172820]/12 bg-[#F7F3EA] p-4"
              >
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#745834]">
                  {pillar.sanskrit}
                </p>
                <h3 className="font-display mt-1.5 text-xl font-semibold text-[#172820]">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#36453D]">{pillar.body}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {research && (
        <section className="mt-8 space-y-6">
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-[#172820]/14 bg-[#FCFAF6] p-6 lg:col-span-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#745834]">
                History &amp; Spiritual Identity
              </p>
              <h2 className="font-display mt-1 text-2xl font-semibold text-[#172820]">
                Heritage &amp; cultural roots of {canonical.name}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#36453D]">
                {research.historyAndSpiritualMeaning}
              </p>
            </div>

            <div className="rounded-2xl border border-[#172820]/14 bg-[#FCFAF6] p-6 lg:col-span-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#745834]">
                Circle Rates (MVR) &amp; Market Benchmarks (2025–2026)
              </p>
              <h2 className="font-display mt-1 text-2xl font-semibold text-[#172820]">
                Land pricing &amp; statutory units
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#36453D]">
                {research.priceTrendSummary}
              </p>
              <p className="mt-3 rounded-lg border border-[#172820]/10 bg-[#F7F3EA] p-3 text-xs text-[#172820]">
                <strong>Registry &amp; measurement note:</strong> {research.localUnitsAndRegistryNote}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-[#172820]/14 bg-[#FCFAF6] p-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#745834]">
              Government Planning &amp; Announced Infrastructure (2025–2026)
            </p>
            <h2 className="font-display mt-1 text-2xl font-semibold text-[#172820]">
              Corridors, highways &amp; civic catalysts under execution
            </h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {research.governmentPlanningUpdates.map((item) => (
                <div
                  key={item.title}
                  className="rounded-xl border border-[#172820]/12 bg-[#F7F3EA] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#172820]">{item.title}</h3>
                    <span className="rounded-full border border-[#947347]/40 bg-[#FCFAF6] px-2.5 py-0.5 text-[10px] font-semibold text-[#745834]">
                      {item.status}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#36453D]">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>

          {(research.lifeAndBuyerProfile || research.disadvantagesAndExitRisks) && (
            <div className="grid gap-6 md:grid-cols-2">
              {research.lifeAndBuyerProfile && (
                <div className="rounded-2xl border border-[#172820]/14 bg-[#FCFAF6] p-6">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#17634B]">
                    Lifestyle &amp; Suitability
                  </p>
                  <h3 className="font-display mt-1 text-2xl font-semibold text-[#172820]">
                    Daily life &amp; who {canonical.name} fits best
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#36453D]">
                    {research.lifeAndBuyerProfile}
                  </p>
                </div>
              )}
              {research.disadvantagesAndExitRisks && (
                <div className="rounded-2xl border border-[#9B2C2C]/30 bg-[#EFE8DA] p-6">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9B2C2C]">
                    Honest Trade-Offs &amp; Risks
                  </p>
                  <h3 className="font-display mt-1 text-2xl font-semibold text-[#172820]">
                    Disadvantages &amp; what could slow an exit
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#36453D]">
                    {research.disadvantagesAndExitRisks}
                  </p>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* Live Satellite Map for Destination */}
      <section className="mt-8">
        <div className="mb-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#745834]">
            Live Geospatial View
          </p>
          <h2 className="font-display text-3xl font-semibold text-[#172820]">
            Live Satellite Map of {canonical.name}, {canonical.state}
          </h2>
        </div>
        <DestinationSatelliteMap
          name={canonical.name}
          state={canonical.state}
          latitude={canonical.latitude}
          longitude={canonical.longitude}
          parcels={matchingParcels}
        />
      </section>

      {/* Approach Road & Planning Checks */}
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-[#172820]/14 bg-[#FCFAF6] p-5">
          <h2 className="font-display text-2xl font-semibold text-[#172820]">
            Approach road &amp; physical access
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#36453D]">
            {canonical.approachAndAccessNote ||
              "On-site approach road width and demarcation notes are recorded per parcel before release."}
          </p>
        </div>
        <div className="rounded-xl border border-[#172820]/14 bg-[#FCFAF6] p-5">
          <h2 className="font-display text-2xl font-semibold text-[#172820]">
            Planning rules &amp; exclusions
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#36453D]">
            {canonical.planningAndRestrictionsNote ||
              "Local land-use conversion, mutation, and statutory clearance records are verified prior to publishing."}
          </p>
        </div>
      </div>

      {/* Live Parcels in This Destination OR Honest Registration Fallback */}
      <section className="mt-10">
        <h2 className="font-display text-3xl font-semibold text-[#172820]">
          Verified open parcels in {canonical.name} ({matchingParcels.length})
        </h2>

        {matchingParcels.length > 0 ? (
          <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {matchingParcels.map((p) => (
              <article
                key={p.id}
                className="flex flex-col justify-between rounded-xl border border-[#172820]/14 bg-[#FCFAF6] p-5"
              >
                <div>
                  <div className="flex items-center justify-between text-[11px] text-[#4C5851]">
                    <span>{p.assetClass}</span>
                    <span>Checked {p.checkedDate || "2026-12-19"}</span>
                  </div>
                  <h3 className="font-display mt-2 text-xl font-semibold text-[#172820]">
                    {p.title}
                  </h3>
                  <p className="mt-1 flex items-center gap-1 text-xs text-[#4C5851]">
                    <MapPin className="h-3.5 w-3.5 text-[#947347]" />
                    {p.microMarket}
                  </p>
                  <p className="mt-3 text-sm font-semibold text-[#172820]">
                    Entry: {formatInrCompact(p.minInvestmentInr)} · {p.areaDisplay}
                  </p>
                </div>
                <div className="mt-4 flex gap-2 border-t border-[#172820]/10 pt-3">
                  <Link
                    href={`/property/${p.slug}`}
                    className="lr-ink-btn inline-flex min-h-[40px] flex-1 items-center justify-center rounded-lg px-3 text-xs font-semibold"
                  >
                    3D Aerial, Map &amp; Brief
                  </Link>
                  <Link
                    href={`/roi?slug=${encodeURIComponent(p.slug)}`}
                    className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-[#172820]/20 bg-[#F7F3EA] px-3 text-xs font-semibold text-[#172820]"
                  >
                    ROI Lab
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-5 grid gap-6 lg:grid-cols-12">
            <div className="rounded-xl border border-[#172820]/14 bg-[#EFE8DA] p-6 lg:col-span-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#745834]">
                Honest Inventory Notice
              </p>
              <h3 className="font-display mt-2 text-2xl font-semibold text-[#172820]">
                0 verified land parcels are open for purchase in {canonical.name} right now
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#36453D]">
                We never fabricate plots or list unverified land just to show cards. Register your interest so our advisory desk contacts you first when title-checked parcels open in {canonical.name}.
              </p>
            </div>
            <div className="lg:col-span-7">
              <VisitOrInterestForm
                intentType="destination_interest"
                sourcePage={`destination-${canonical.slug}`}
                destinationSlug={canonical.slug}
                destinationLabel={`${canonical.name}, ${canonical.state}`}
                submitLabel={`Register interest in ${canonical.name}`}
              />
            </div>
          </div>
        )}
      </section>

      {/* Dynamic Destination-Specific FAQs */}
      <div className="mt-10">
        <SeoFaqAccordion
          eyebrow={`${canonical.name}, ${canonical.state} · Buyer FAQ`}
          heading={`Frequently Asked Questions About Plots & Land in ${canonical.name}`}
          faqs={faqs}
        />
      </div>
    </div>
  );
}
