import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { HeroLivePhotoBackdrop } from "@/components/HeroLivePhotoBackdrop";
import { HomeCollectionChapter } from "@/components/HomeCollectionChapter";
import {
  PurposeChapterLiveShowcase,
  type PurposeReelSlide,
} from "@/components/PurposeChapterLiveShowcase";
import { HomeLandFinder } from "@/components/HomeLandFinder";
import { VisitOrInterestForm } from "@/components/VisitOrInterestForm";
import { listPublishedDestinations, listPublishedProperties } from "@/lib/db";
import { formatInrFull } from "@/lib/format";
import { evaluateStrictRoiContract } from "@/lib/roiLabStrict";
import { BRAND } from "@/lib/brand";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `${BRAND.brandName} | Jewar Airport, Noida Expressway, Bihar & Uttarakhand Plots`,
  description:
    "Discover verified residential plots, commercial land, and clear-title farmland across Jewar Airport, Noida Expressway, Munger Bihar, and Uttarakhand with The House of Luxmi & Raadha.",
  alternates: {
    canonical: BRAND.siteUrl,
  },
  openGraph: {
    url: BRAND.siteUrl,
    title: `${BRAND.brandName} — Verified Plots & Land Across India`,
    description:
      "Verified freehold & RERA plots in Noida, Jewar, Bihar & Uttarakhand with transparent road-width, registry & break-even arithmetic.",
    siteName: BRAND.brandName,
    type: "website",
    locale: "en_IN",
    images: [
      {
        url: "/media/hero-sunrise-river-land-poster.jpg",
        width: 1200,
        height: 630,
        alt: `${BRAND.brandName} — Land. Love. Legacy.`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${BRAND.brandName} | Land. Love. Legacy.`,
    description:
      "Explore verified freehold plots, farmland & Noida Expressway commercial land with transparent holding-cost math.",
    images: ["/media/hero-sunrise-river-land-poster.jpg"],
  },
};

export default function HomePage() {
  const properties = listPublishedProperties();
  const destinations = listPublishedDestinations();

  const sector144Commercial = properties.find(
    (p) => p.slug === "sector-144-noida-expressway-commercial"
  );

  // Authoritative Section 7 illustrative ₹50 Lakh calculation via decimal/paise engine
  const samplePreview = evaluateStrictRoiContract({
    purchasePriceInr: 5_000_000,
    entryCostsInr: 400_000,
    holdingCostsAnnualInr: 0,
    holdingCostsAtExitInr: 200_000,
    fixedSellingCostsInr: 0,
    sellingFeePct: 0,
    holdingYears: 3,
    targetExitPriceInr: null,
    annualRentNetInr: 0,
    assumptionDate: "2026-12-19",
    assetCategory: "Land",
  });

  return (
    <div className="bg-[#F7F3EA] text-[#172820]">
      {/* SECTION 1: Full-Bleed Atmospheric Opening Spread & Munger Origin */}
      <section className="relative flex min-h-[78vh] w-full items-end overflow-hidden border-b border-[#947347]/30 bg-[#101C16] text-[#FCFAF6]">
        <HeroLivePhotoBackdrop />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-10 pt-28 sm:px-6 sm:pb-14 sm:pt-32 lg:pb-16">
          <div className="max-w-3xl">
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#E2C188]/45 bg-[#101C16]/75 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#FCFAF6] backdrop-blur-sm">
              <span className="text-[#E2C188]">The House of Luxmi &amp; Raadha</span>
              <span className="text-[#C5A373]">·</span>
              <span>Munger, Bihar</span>
              <span className="hidden text-[#C5A373] sm:inline">·</span>
              <span className="num-tabular hidden text-[#F7F3EA]/80 sm:inline">25.3708° N, 86.4734° E</span>
            </div>

            <p className="mt-5 text-xs font-semibold uppercase tracking-[0.22em] text-[#E2C188]">
              Our roots are in Munger, Bihar · Land. Love. Legacy.
            </p>
            <h1 className="font-display mt-2 text-4xl font-semibold leading-[1.05] tracking-tight text-[#FCFAF6] sm:text-5xl lg:text-[62px]">
              Land for the life you want to build.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#F7F3EA]/90 sm:text-lg">
              Explore residential plots, farmland, and commercial holdings with <strong>The House of Luxmi &amp; Raadha</strong>. Rooted along the Ganga in Munger, we verify title, approach road, and holding arithmetic before you step onto any site.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/land"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-[#E2C188] px-6 py-3 text-sm font-semibold text-[#101C16] transition hover:bg-[#C5A373]"
              >
                Explore land
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/find-my-match"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-lg border border-[#E2C188]/60 bg-[#101C16]/75 px-5 py-3 text-sm font-semibold text-[#FCFAF6] backdrop-blur-sm transition hover:border-[#E2C188] hover:bg-[#172820]"
              >
                Find My Match
              </Link>
              <Link
                href="/destinations/munger"
                className="inline-flex min-h-[48px] items-center rounded-lg border border-[#FCFAF6]/30 bg-[#101C16]/55 px-5 py-3 text-sm font-semibold text-[#F7F3EA] backdrop-blur-sm transition hover:border-[#E2C188] hover:text-[#E2C188]"
              >
                Our Munger story
              </Link>
            </div>
          </div>

          {/* Bottom 3-Pillar Whisper Strip + Provenance Disclosure */}
          <div className="mt-10 grid gap-4 border-t border-[#FCFAF6]/20 pt-5 sm:grid-cols-12 sm:items-center">
            <div className="grid grid-cols-3 gap-4 text-[11px] sm:col-span-7">
              <div>
                <span className="block font-semibold uppercase tracking-[0.16em] text-[#E2C188]">Luxmi</span>
                <span className="text-[#F7F3EA]/85">Prosperity &amp; Math</span>
              </div>
              <div>
                <span className="block font-semibold uppercase tracking-[0.16em] text-[#E2C188]">Raadha</span>
                <span className="text-[#F7F3EA]/85">Purpose &amp; Care</span>
              </div>
              <div>
                <span className="block font-semibold uppercase tracking-[0.16em] text-[#E2C188]">Sons</span>
                <span className="text-[#F7F3EA]/85">Generational Legacy</span>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#F7F3EA]/80 sm:col-span-5 sm:justify-end">
              <span>Ambient riverfront footage · Site photos verified per parcel</span>
              <Link
                href="/destinations/munger"
                className="font-semibold text-[#E2C188] underline underline-offset-4"
              >
                Explore Munger brief
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2A: Discover Your Purpose — Three Grand Aesthetic Storytelling Chapters */}
      <section aria-labelledby="purpose-heading" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-[#172820]/12 pb-6 [[data-theme=dark]_&]:border-[#C5A373]/22">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#745834]">
              Discover Your Purpose
            </p>
            <h2 id="purpose-heading" className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#172820] sm:text-5xl">
              What would you like to create?
            </h2>
          </div>
          <Link href="/compare" className="text-xs font-semibold tracking-wide text-[#745834] underline underline-offset-4 hover:text-[#172820]">
            Compare up to 3 holdings side-by-side &rarr;
          </Link>
        </div>

        <div className="space-y-10 sm:space-y-14">
          {(
            [
              {
                href: "/land/residential",
                number: "01",
                kicker: "Residential, Villa & Retreat Sanctuary Plots",
                title: "Live & Evolve",
                subtitle: "Freehold Homes Built for Stillness & Generations",
                story:
                  "Imagine waking before the city stirs—morning sunlight filtering across your own courtyard while elders read on the verandah and children grow up beside mature trees instead of concrete walls. Every Live & Evolve parcel is vetted for clean freehold title, wide paved approach roads, and peaceful low-density neighborhoods so your family builds a sanctuary without legal anxiety.",
                cta: "Explore Live & Evolve",
                slides: [
                  {
                    src: "/images/luxmi-raadha-land-aerial.jpg",
                    alt: "Conceptual aerial view of masterplanned residential villa plots and riverside greens",
                    label: "Masterplanned Riverside Plots Aerial",
                    scopeBadge: "Live Aerial View",
                  },
                  {
                    src: "/images/projects/prateek-canary-sector-150-noida.webp",
                    alt: "Prateek Canary residential towers overlooking Sector 150 golf greens",
                    label: "Prateek Canary · Sector 150 Sports City, Noida",
                    scopeBadge: "Inventory Showcase",
                  },
                  {
                    src: "/images/projects/maxpine-skyline-aero-homes-jattari-jewar.jpg",
                    alt: "Maxpine Skyline Aero Homes green corridor near Jewar Airport",
                    label: "Maxpine Skyline Aero Homes · Jattari / Jewar Axis",
                    scopeBadge: "Plotted Inventory",
                  },
                  {
                    src: "/images/projects/anugrah-homes-jattari-jewar-plots.webp",
                    alt: "Anugrah Homes Jattari internal paved road and street lighting",
                    label: "Anugrah Homes · Jattari Paved Road Site View",
                    scopeBadge: "Verified Site Road",
                  },
                  {
                    src: "/images/projects/dehradun-rajpur-foothills-plots.jpg",
                    alt: "Dehradun Rajpur Road terraced residential villa plots",
                    label: "Rajpur Road Foothills · Dehradun Villa Plots",
                    scopeBadge: "Foothill Sanctuary",
                  },
                ],
              },
              {
                href: "/land/agricultural",
                number: "02",
                kicker: "Orchards, Bagicha & Foothill Agrarian Estates",
                title: "Farm & Grow",
                subtitle: "Living Soil, Fruit Canopies & Unhurried Abundance",
                story:
                  "There is quiet wealth in walking beneath your own mango, litchi, and timber canopy—knowing the earth you tend feeds your family table and anchors your roots for decades to come. Before you invest in any farmland or bagicha estate, we draw a firm boundary around truth: verifying state agriculture eligibility, domicile rules, khasra mutation lines, and permitted land use upfront.",
                cta: "Explore Farm & Grow",
                slides: [
                  {
                    src: "/images/agriculture.jpg",
                    alt: "Misty sunrise over sunlit terraced orchards and hillside estate pavilion",
                    label: "Terraced Orchards & Foothill Agro Pavilion",
                    scopeBadge: "Live Orchard View",
                  },
                  {
                    src: "/images/destinations/garhmukteshwar-ganga.jpg",
                    alt: "Ganga agricultural plains belt in Garhmukteshwar",
                    label: "Garhmukteshwar Ganga Basin Fertile Corridor",
                    scopeBadge: "Real Corridor Photo",
                  },
                  {
                    src: "/images/projects/nandini-greens-garhmukteshwar-plots.jpg",
                    alt: "Nandini Greens plotted estates near NH-9 Garhmukteshwar",
                    label: "Nandini Greens · Garhmukteshwar NH-9 Estates",
                    scopeBadge: "Inventory Showcase",
                  },
                  {
                    src: "/images/destinations/panchkula-morni-hills.jpg",
                    alt: "Shivalik foothills terrain near Morni Hills Panchkula",
                    label: "Shivalik Foothills · Orchard & Nature Terrain",
                    scopeBadge: "Real Foothill Photo",
                  },
                ],
              },
              {
                href: "/land/commercial",
                number: "03",
                kicker: "Expressway High-Street, SEZ Offices & Logistics Land",
                title: "Build a Business",
                subtitle: "Institutional Footfall & Capital-Compounding Arteries",
                story:
                  "Prosperity expands when land sits at the crossroads of active trade, commuter rail, and air-cargo infrastructure—turning patient capital into durable operating cashflow. From Noida Expressway high-street floors to airport-corridor warehousing, we strip away brochure promises and anchor every commercial decision in net yield math, lease covenants, and exit liquidity.",
                cta: "Explore Build a Business",
                slides: [
                  {
                    src: "/images/sector150-commercial-aerial.jpg",
                    alt: "Architectural aerial showcase of modern commercial plaza surrounded by expressway greens",
                    label: "Expressway Commercial & High-Street Plaza Aerial",
                    scopeBadge: "Live Commercial Aerial",
                  },
                  {
                    src: "/images/projects/sector-144-noida-expressway-commercial.jpg",
                    alt: "Noida Expressway Grade-A SEZ campus in Sector 144 belt",
                    label: "Sector 144 Noida Expressway Commercial Hub",
                    scopeBadge: "Inventory Showcase",
                  },
                  {
                    src: "/images/projects/sector-145-noida-sez-residential-commercial-plots.jpg",
                    alt: "Sector 145 Noida SEZ mixed commercial and plotted corridor",
                    label: "Sector 145 SEZ Corridor · Noida Expressway",
                    scopeBadge: "SEZ Inventory",
                  },
                  {
                    src: "/images/projects/dehradun-commercial-hospitality-plaza.jpg",
                    alt: "Dehradun Rajpur Road high-street hospitality commercial plaza",
                    label: "Dehradun Rajpur High-Street Commercial Plaza",
                    scopeBadge: "Hospitality Yield",
                  },
                  {
                    src: "/images/commercial.jpg",
                    alt: "Glass facade Grade-A commercial office complex at twilight",
                    label: "Grade-A Office & Institutional Asset Benchmark",
                    scopeBadge: "Commercial Benchmark",
                  },
                ],
              },
            ] satisfies {
              href: string;
              number: string;
              kicker: string;
              title: string;
              subtitle: string;
              story: string;
              cta: string;
              slides: PurposeReelSlide[];
            }[]
          ).map((chapter) => (
            <Link
              key={chapter.href}
              href={chapter.href}
              className="group block overflow-hidden rounded-3xl border border-[#947347]/25 bg-[#FCFAF6] transition duration-300 hover:border-[#947347] hover:shadow-[0_24px_60px_rgba(16,28,22,0.12)]"
            >
              {/* Live Aerial & Inventory Motion Reel (exact same grand size) */}
              <PurposeChapterLiveShowcase
                number={chapter.number}
                subtitle={chapter.subtitle}
                slides={chapter.slides}
              />

              {/* Commanding Title + Emotional Storytelling Below */}
              <div className="p-6 sm:p-10 lg:p-12">
                <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
                  <div className="max-w-3xl">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#745834]">
                      {chapter.number} · {chapter.kicker}
                    </p>
                    <h3 className="font-display mt-2 text-4xl font-semibold tracking-tight text-[#172820] sm:text-5xl lg:text-[54px] lg:leading-[1.05]">
                      {chapter.title}
                    </h3>
                    <p className="mt-4 text-base leading-relaxed text-[#36453D] sm:text-[17px] sm:leading-[1.75]">
                      {chapter.story}
                    </p>
                  </div>

                  <div className="shrink-0">
                    <span className="lr-ink-btn inline-flex min-h-[48px] items-center gap-2.5 rounded-full px-6 py-3 text-xs font-semibold uppercase tracking-[0.12em] transition group-hover:translate-x-0.5">
                      {chapter.cta}
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* SECTION 2: Interactive Land Finder at the Fold (Max 3 live offers or honest empty state) */}
      <HomeLandFinder properties={properties} destinations={destinations} />

      {/* SECTION 3: Munger Origin Chapter & Editorial Collection Index */}
      <HomeCollectionChapter destinations={destinations} />

      {/* SECTION 3B: Visual Corridors Story Strip (Across India — Curated Landscapes) */}
      <section aria-labelledby="corridors-gallery-heading" className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#745834]">
              Visual Stories Across India
            </p>
            <h2
              id="corridors-gallery-heading"
              className="font-display mt-1 text-2xl font-semibold text-[#172820] sm:text-3xl"
            >
              Destinations shaped by river, highway, and heritage.
            </h2>
          </div>
          <Link href="/destinations" className="text-xs font-semibold text-[#745834] underline underline-offset-4">
            Open all 14 destination briefs &rarr;
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              href: "/destinations/munger",
              title: "Munger · City of Yoga & Legacy",
              subtitle: "Home of Bihar School of Yoga · Stillness, clear soil title & multi-generational belonging",
              image: "/images/munger-yoga-owner.jpg",
              caption: "Munger Yoga Sanctuary Vision · 0 verified parcels live",
            },
            {
              href: "/destinations/noida",
              title: "Noida · Sector 150 & Expressway SEZ",
              subtitle: "80% green Sports City corridor & Expressway infrastructure hubs",
              image: "/images/destinations/noida-expressway-city.jpg",
              caption: "Noida Expressway SEZ corridor (Wikimedia Commons)",
            },
            {
              href: "/destinations/jewar",
              title: "Jewar · Yamuna Expressway",
              subtitle: "Airport-corridor residential plots checked for road width & authority registry",
              image: "/images/destinations/jewar-yamuna-corridor.jpg",
              caption: "Yamuna Expressway corridor (Wikimedia Commons)",
            },
            {
              href: "/destinations/rishikesh",
              title: "Rishikesh · Himalayan Ganga Valley",
              subtitle: "Retreat sanctuaries & hillside second-home corridors (UT-specific land laws)",
              image: "/images/destinations/rishikesh-ganga-valley.jpg",
              caption: "Rishikesh Ganga valley (Wikimedia Commons)",
            },
            {
              href: "/destinations/dehradun",
              title: "Dehradun · Rajpur & Shivalik Foothills",
              subtitle: "Multi-generational education, mountain air, and family estates",
              image: "/images/destinations/dehradun-valley.jpg",
              caption: "Doon Valley & Shivalik panorama (Wikimedia Commons)",
            },
            {
              href: "/destinations/garhmukteshwar",
              title: "Garhmukteshwar · NH-9 Ganga Belt",
              subtitle: "Weekend river retreat plots within 2 hours of East NCR",
              image: "/images/destinations/garhmukteshwar-ganga.jpg",
              caption: "Garhmukteshwar Ganga corridor (Wikimedia Commons)",
            },
          ].map((corridor) => (
            <Link
              key={corridor.href}
              href={corridor.href}
              className="group relative overflow-hidden rounded-2xl border border-[#172820]/14 bg-[#101C16]"
            >
              <div className="relative h-64 w-full">
                <Image
                  src={corridor.image}
                  alt={corridor.title}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#101C16] via-[#101C16]/40 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 text-[#FCFAF6]">
                  <p className="text-[10px] font-medium uppercase tracking-wider text-[#E2C188]">
                    {corridor.caption}
                  </p>
                  <h3 className="font-display mt-1 text-xl font-semibold text-[#FCFAF6]">
                    {corridor.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-[#F7F3EA]/85">
                    {corridor.subtitle}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* SECTION 4: Permanent Noida Sector 150 Commercial Feature Spread */}
      <section
        aria-labelledby="sector150-commercial-heading"
        className="lr-ink-band border-y border-[#947347]/30 py-14 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C5A373]">
                Permanent Commercial Focus
              </p>
              <h2
                id="sector150-commercial-heading"
                className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#FCFAF6] sm:text-4xl"
              >
                Noida Sector 150 Commercial &amp; Expressway Corridor
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#F7F3EA]/85">
                Compare verified Expressway commercial holdings adjacent to Sector 150 alongside lease-yield, parking, authority dues, and exit arithmetic—with clear separation between confirmed parcels and pending Sector 150 unit inventory.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/commercial/noida-sector-150"
                  className="lr-brass-pill inline-flex min-h-[46px] items-center gap-2 rounded-lg px-5 py-3 text-xs font-semibold uppercase tracking-wider"
                >
                  Open Sector 150 Commercial
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/roi?slug=sector-144-noida-expressway-commercial"
                  className="inline-flex min-h-[46px] items-center rounded-lg border border-[#F7F3EA]/25 px-5 py-3 text-xs font-semibold text-[#FCFAF6] transition hover:border-[#C5A373]"
                >
                  Model Commercial Yield in ROI Lab
                </Link>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#C5A373]/30 bg-[#101C16] lg:col-span-5">
              <div className="relative h-44 w-full border-b border-[#C5A373]/20">
                <Image
                  src="/images/sector150-commercial-aerial.jpg"
                  alt="Conceptual 3D aerial view of Noida Sector 150 commercial plaza and expressway green parks"
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover"
                />
                <span className="absolute bottom-2 left-2 rounded-full bg-[#101C16]/85 px-2.5 py-1 text-[10px] font-medium text-[#E2C188]">
                  Conceptual 3D Aerial Render · Expressway Context
                </span>
              </div>
              <div className="p-6">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C5A373]">
                  Adjacent Documented Holding (Not in Sec 150 Proper)
                </p>
                {sector144Commercial ? (
                  <>
                    <h3 className="font-display mt-2 text-2xl font-semibold text-[#FCFAF6]">
                      {sector144Commercial.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-[#F7F3EA]/75">
                      {sector144Commercial.microMarket} · Checked {sector144Commercial.checkedDate || "2026-12-19"}
                    </p>
                    <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#F7F3EA]/12 pt-4">
                      <div>
                        <p className="text-[11px] text-[#F7F3EA]/65">Entry Tranche</p>
                        <p className="num-tabular text-base font-semibold text-[#FCFAF6]">
                          {formatInrFull(sector144Commercial.minInvestmentInr)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] text-[#F7F3EA]/65">Sector 150 Retail / Office</p>
                        <p className="text-xs font-medium text-[#C5A373]">
                          Request verified brief
                        </p>
                      </div>
                    </div>
                  </>
                ) : (
                  <p className="mt-2 text-xs text-[#F7F3EA]/80">
                    Inspect documented Expressway commercial corridors and register for Sector 150 specific shop or office releases.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: ROI Lab Preview ("What would you need to sell for?") */}
      <section aria-labelledby="roi-preview-heading" className="py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid items-center gap-8 rounded-2xl border border-[#172820]/14 bg-[#FCFAF6] p-6 sm:p-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#745834]">
                ROI Lab · Credibility Before Commitment
              </p>
              <h2
                id="roi-preview-heading"
                className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#172820] sm:text-4xl"
              >
                What would you need to sell for?
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#36453D]">
                Our calculator starts with real cash needed today (price plus stamp duty, registration, and legal fees), adds your holding cost, and solves the exact sale price needed just to get your money back—including a flat-price test.
              </p>
              <p className="mt-2 text-[11px] text-[#4C5851]">
                Example below is an editable illustration at ₹50,00,000 purchase with ₹4,00,000 entry costs and ₹2,00,000 exit/holding costs over 3 years—never a promised return.
              </p>
              <div className="mt-6">
                <Link
                  href="/roi"
                  className="lr-ink-btn inline-flex min-h-[46px] items-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold"
                >
                  Check my numbers
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:col-span-6">
              <div className="rounded-xl border border-[#172820]/12 bg-[#F7F3EA] p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4C5851]">
                  Cash needed to buy
                </p>
                <p className="num-tabular font-display mt-1 text-2xl font-semibold text-[#172820]">
                  {formatInrFull(samplePreview.cashNeededToBuyInr || 0)}
                </p>
                <p className="mt-1 text-[11px] text-[#4C5851]">₹50L price + ₹4L stamp &amp; entry</p>
              </div>

              <div className="rounded-xl border border-[#172820]/12 bg-[#F7F3EA] p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4C5851]">
                  Cost to hold (3 years)
                </p>
                <p className="num-tabular font-display mt-1 text-2xl font-semibold text-[#172820]">
                  {formatInrFull(samplePreview.costToHoldSelectedPeriodInr || 0)}
                </p>
                <p className="mt-1 text-[11px] text-[#4C5851]">Explicit dues &amp; upkeep</p>
              </div>

              <div className="rounded-xl border border-[#947347]/45 bg-[#F7F3EA] p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#745834]">
                  Sale price to break even
                </p>
                <p className="num-tabular font-display mt-1 text-2xl font-semibold text-[#172820]">
                  {formatInrFull(samplePreview.breakEvenGrossSalePriceInr || 0)}
                </p>
                <p className="mt-1 text-[11px] text-[#4C5851]">
                  {samplePreview.cagrPct}% p.a. over 3 years required to avoid loss
                </p>
              </div>

              <div className="rounded-xl border border-[#9B2C2C]/30 bg-[#F7F3EA] p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9B2C2C]">
                  If sale price stays flat (₹50L)
                </p>
                <p className="num-tabular font-display mt-1 text-2xl font-semibold text-[#9B2C2C]">
                  {samplePreview.flatStressTest?.verdictText}
                </p>
                <p className="mt-1 text-[11px] text-[#4C5851]">Always shown before booking</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5B: 7-Stage Transparent Ownership Journey */}
      <section aria-labelledby="ownership-journey-heading" className="border-t border-[#172820]/10 bg-[#FCFAF6] py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-2 pb-6">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#745834]">
                Ownership Journey
              </p>
              <h2 id="ownership-journey-heading" className="font-display mt-1 text-2xl font-semibold text-[#172820] sm:text-3xl">
                Seven disciplined steps from discovery to exit
              </h2>
            </div>
            <Link href="/legal" className="text-xs font-semibold text-[#745834] underline underline-offset-4">
              Verification Tiers &amp; FEMA Rules &rarr;
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-4 lg:grid-cols-7">
            {[
              { step: "01", name: "Discover", note: "Purpose, city & budget fit" },
              { step: "02", name: "Evaluate", note: "All-in cash & break-even" },
              { step: "03", name: "Verify", note: "RERA, mutation & approach" },
              { step: "04", name: "Visit", note: "Live walk-through & 3D" },
              { step: "05", name: "Acquire", note: "Clean deed & stamp flow" },
              { step: "06", name: "Manage", note: "Yield, dues & boundary" },
              { step: "07", name: "Exit", note: "Buyer depth & net proceeds" },
            ].map((s) => (
              <div key={s.step} className="rounded-xl border border-[#172820]/12 bg-[#F7F3EA] p-3.5">
                <span className="num-tabular text-[10px] font-bold uppercase tracking-widest text-[#947347]">
                  Step {s.step}
                </span>
                <div className="font-display mt-1 text-lg font-semibold text-[#172820]">{s.name}</div>
                <p className="mt-0.5 text-[11px] text-[#4C5851]">{s.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 6: One Advisor Action (Clean Inquiry / Interest Form) */}
      <section aria-labelledby="advisor-action-heading" className="border-t border-[#172820]/12 bg-[#EFE8DA] py-14 sm:py-16">
        <div className="mx-auto grid max-w-7xl items-start gap-8 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#745834]">
              Plan a Live Visit
            </p>
            <h2
              id="advisor-action-heading"
              className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#172820] sm:text-4xl"
            >
              Ask an advisor to inspect a parcel with you
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#36453D]">
              Tell us which region or parcel you are evaluating. We confirm current availability, send unedited site record notes, and arrange a site walk-through or live video session—with no unwanted marketing subscription.
            </p>
          </div>

          <div className="lg:col-span-7">
            <VisitOrInterestForm
              intentType="visit_request"
              sourcePage="homepage-advisor"
              heading="Request a private briefing or visit"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
