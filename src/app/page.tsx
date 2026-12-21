import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { HomeCollectionChapter } from "@/components/HomeCollectionChapter";
import { HomeLandFinder } from "@/components/HomeLandFinder";
import { VisitOrInterestForm } from "@/components/VisitOrInterestForm";
import { listPublishedDestinations, listPublishedProperties } from "@/lib/db";
import { formatInrFull } from "@/lib/format";
import { evaluateStrictRoiContract } from "@/lib/roiLabStrict";

export const dynamic = "force-dynamic";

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
        <Image
          src="/images/munger-ganga-yoga-hero.jpg"
          alt="Conceptual sunrise view overlooking the Ganga from a sandstone yoga terrace in Munger, Bihar"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#101C16] via-[#101C16]/60 to-[#101C16]/35"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#101C16]/85 via-[#101C16]/45 to-transparent"
        />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-10 pt-24 sm:px-6 sm:pb-14 sm:pt-28 lg:pb-16">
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
              <span>Conceptual Munger destination visual · Verified site photos pending</span>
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

      {/* SECTION 2A: Discover Your Purpose (Visual Photographic Cards) */}
      <section aria-labelledby="purpose-heading" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#745834]">
              Discover Your Purpose
            </p>
            <h2 id="purpose-heading" className="font-display mt-1 text-2xl font-semibold text-[#172820] sm:text-3xl">
              What would you like to create?
            </h2>
          </div>
          <Link href="/compare" className="text-xs font-semibold text-[#745834] underline underline-offset-4">
            Compare up to 3 holdings side-by-side &rarr;
          </Link>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {[
            {
              href: "/land/residential",
              category: "01 · Live & Evolve",
              title: "Residential & Villa Plots",
              desc: "Freehold plots, retirement sanctuaries, and low-density second homes checked for clear title and approach road.",
              image: "/images/luxmi-raadha-land-aerial.jpg",
              alt: "Conceptual aerial view of masterplanned residential villa plots and riverside greens",
              badge: "Conceptual Land Aerial",
            },
            {
              href: "/land/agricultural",
              category: "02 · Farm & Grow",
              title: "Orchards, Farmland & Estates",
              desc: "Productive bagicha & agricultural estates with explicit zoning disclosures (resident & CLU clarity first).",
              image: "/images/projects/jim-corbett-managed-agro-eco-estates.jpg",
              alt: "Conceptual foothill agricultural estate and orchard landscape",
              badge: "Conceptual Foothill Estate",
            },
            {
              href: "/land/commercial",
              category: "03 · Build a Business",
              title: "Commercial, Retail & Warehousing",
              desc: "Expressway retail, SEZ offices, and airport-corridor logistics evaluated on yield and exit depth.",
              image: "/images/sector150-commercial-aerial.jpg",
              alt: "Conceptual 3D aerial view of expressway commercial plaza and landscaped greens",
              badge: "Conceptual 3D Render",
            },
          ].map((card) => (
            <Link
              key={card.href}
              href={card.href}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[#172820]/14 bg-[#FCFAF6] transition hover:border-[#947347]"
            >
              <div className="relative h-56 w-full overflow-hidden border-b border-[#172820]/10 bg-[#101C16]">
                <Image
                  src={card.image}
                  alt={card.alt}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#101C16]/85 via-[#101C16]/15 to-transparent" />
                <span className="absolute left-3 top-3 rounded-full bg-[#101C16]/80 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#E2C188] backdrop-blur-sm">
                  {card.badge}
                </span>
                <p className="absolute bottom-3 left-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E2C188]">
                  {card.category}
                </p>
              </div>
              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <h3 className="font-display text-2xl font-semibold text-[#172820]">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#4C5851]">{card.desc}</p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#172820] group-hover:text-[#745834]">
                  Explore collection
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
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
              title: "Munger · Ganga & Yoga Heritage",
              subtitle: "Origin home of The House of Luxmi & Raadha · Bihar School of Yoga & Ganga Darshan",
              image: "/images/destinations/munger-yoga-heritage.jpg",
              caption: "Bihar School of Yoga, Munger (Wikimedia Commons) · 0 parcels live",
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
