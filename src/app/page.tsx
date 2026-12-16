import Link from "next/link";
import {
  ArrowRight,
  Compass,
  TrendingUp,
  ShieldCheck,
  MapPinned,
  Building2,
  Landmark,
  Sprout,
  Warehouse,
  LayoutGrid,
  CheckCircle2,
  Calculator,
  Sparkles,
  Database,
} from "lucide-react";
import { getDb, mapPropertyRow } from "@/lib/db";
import { ASSET_CLASS_META, formatInrCompact } from "@/lib/format";
import { ASSET_CLASSES, type AssetClass } from "@/lib/types";
import { PropertyCard } from "@/components/PropertyCard";
import { RoiSimulator } from "@/components/RoiSimulator";
import { EmiBankComparison } from "@/components/EmiBankComparison";

export const dynamic = "force-dynamic";

const ASSET_ICONS: Record<AssetClass, typeof Building2> = {
  Residential: Building2,
  Plot: LayoutGrid,
  "Agriculture Land": Sprout,
  Commercial: Landmark,
  Warehouse: Warehouse,
};

const ASSET_IMAGES: Record<AssetClass, string> = {
  Residential: "/images/residential.jpg",
  Plot: "/images/plot.jpg",
  "Agriculture Land": "/images/agriculture.jpg",
  Commercial: "/images/commercial.jpg",
  Warehouse: "/images/warehouse.jpg",
};

export default function HomePage() {
  const db = getDb();
  const allProperties = db
    .prepare("SELECT * FROM properties ORDER BY target_irr DESC")
    .all()
    .map(mapPropertyRow);

  const featured = allProperties.filter((p) => p.isFeatured).slice(0, 3);
  const totalAum = allProperties.reduce((sum, p) => sum + p.totalValuationInr, 0);
  const avgIrr =
    allProperties.length > 0
      ? (
          allProperties.reduce((sum, p) => sum + p.targetIrr, 0) /
          allProperties.length
        ).toFixed(1)
      : "0";

  const corridorSpotlights = [
    {
      name: "Sector 150 Noida",
      subtitle: "Sports City • 80% Green Belt",
      query: "Sector 150",
      match: (p: (typeof allProperties)[number]) =>
        p.microMarket.toLowerCase().includes("150"),
    },
    {
      name: "Noida 144–145 SEZ",
      subtitle: "Expressway Grade-A Commercial",
      query: "144",
      match: (p: (typeof allProperties)[number]) =>
        p.microMarket.toLowerCase().includes("144") ||
        p.microMarket.toLowerCase().includes("145"),
    },
    {
      name: "Jewar / Jattari",
      subtitle: "Noida International Airport Belt",
      query: "Jattari",
      match: (p: (typeof allProperties)[number]) =>
        p.city.toLowerCase().includes("jattari") ||
        p.microMarket.toLowerCase().includes("jewar"),
    },
    {
      name: "Garhmukteshwar",
      subtitle: "Ganga Expressway Agro & Plots",
      query: "Garhmukteshwar",
      match: (p: (typeof allProperties)[number]) =>
        p.city.toLowerCase().includes("garhmukteshwar"),
    },
    {
      name: "Uttarakhand Belt",
      subtitle: "Rishikesh, Dehradun & Corbett",
      query: "Uttarakhand",
      match: (p: (typeof allProperties)[number]) =>
        p.state.toLowerCase().includes("uttarakhand"),
    },
  ].map((cor) => {
    const deals = allProperties.filter(cor.match);
    const corIrr =
      deals.length > 0
        ? (deals.reduce((s, d) => s + d.targetIrr, 0) / deals.length).toFixed(1)
        : "0";
    const minTicket =
      deals.length > 0 ? Math.min(...deals.map((d) => d.minInvestmentInr)) : 0;
    return { ...cor, count: deals.length, avgIrr: corIrr, minTicket };
  });

  return (
    <div className="pb-20">
      {/* Cinematic Full-Bleed Architectural Hero with Vivid Visible Background */}
      <section className="relative flex min-h-[640px] items-center overflow-hidden border-b border-white/[0.08]">
        <img
          src="/images/hero-bg.jpg"
          alt="Valera Luxury Waterfront & Urban Real Estate"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
        />
        {/* Subtle bottom edge blend so architecture remains vividly visible */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(5,10,8,0.22)_0%,transparent_35%,rgba(5,10,8,0.88)_100%)] [[data-theme=light]_&]:bg-[linear-gradient(180deg,rgba(245,248,246,0.18)_0%,transparent_35%,rgba(245,248,246,0.90)_100%)]"
        />

        <div className="relative mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
          {/* Frosted Glass Venture Card on Left keeping Right Architecture 100% Clear */}
          <div className="max-w-xl rounded-3xl border border-white/15 bg-[#050A08]/72 p-6 shadow-2xl backdrop-blur-xl sm:p-9 [[data-theme=light]_&]:border-black/10 [[data-theme=light]_&]:bg-white/85">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D9B664]/45 bg-[#D9B664]/10 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E6CA82]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Valera Asset Intelligence • Sec 144 Noida
            </div>

            <h1 className="font-display mt-5 text-4xl leading-[1.06] font-semibold tracking-tight text-white sm:text-5xl">
              Real Estate Wealth,{" "}
              <span className="inline-block bg-gradient-to-r from-[#E6CA82] via-[#F4E3B2] to-emerald-400 bg-clip-text pr-2 text-transparent italic [[data-theme=light]_&]:from-emerald-700 [[data-theme=light]_&]:via-emerald-600 [[data-theme=light]_&]:to-amber-700">
                Engineered on Data.
              </span>
            </h1>

            <p className="mt-4 text-sm leading-relaxed text-zinc-200 sm:text-base">
              Institutional underwriting across{" "}
              <strong className="text-white">
                Residential, Plots (100+ sq.yd), Agriculture Land, Commercial &amp;
                Warehouses
              </strong>{" "}
              starting at <strong className="text-[#E6CA82]">₹45 Lakhs</strong>—with
              satellite maps, verified RERA/portal sources &amp; live bank EMI tools.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/explore"
                className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-6 py-3 text-sm font-bold text-zinc-950 shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-400"
              >
                <Compass className="h-4 w-4" />
                Explore Live Map
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/roi"
                className="inline-flex items-center gap-2 rounded-full border border-[#D9B664]/55 bg-[#D9B664]/10 px-5 py-3 text-sm font-semibold text-[#E6CA82] transition hover:bg-[#D9B664]/20"
              >
                <TrendingUp className="h-4 w-4" />
                ROI &amp; Bank EMI Lab
              </Link>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/10 pt-4 text-[11px] text-zinc-300">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                Min Plot 100 sq.yd • Min Ticket ₹45 L
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                SBI / HDFC / ICICI / PNB EMI Ready
              </span>
            </div>
          </div>

          {/* Glassmorphic Sovereign Metric Strip */}
          <div className="num-tabular mt-10 grid grid-cols-2 gap-3 rounded-2xl border border-white/15 bg-[#050A08]/80 p-4 backdrop-blur-xl sm:grid-cols-4 sm:gap-6 sm:p-5 [[data-theme=light]_&]:bg-white/90">
            <div>
              <span className="text-[11px] uppercase tracking-wider text-zinc-400">
                Curated Asset Pool
              </span>
              <div className="mt-1 text-2xl font-bold text-white">
                {formatInrCompact(totalAum)}
              </div>
              <span className="text-[10px] text-zinc-400">
                Source: Valera Underwriting Ledger
              </span>
            </div>
            <div>
              <span className="text-[11px] uppercase tracking-wider text-zinc-400">
                Avg. Target IRR
              </span>
              <div className="mt-1 text-2xl font-bold text-emerald-400">
                {avgIrr}% p.a.
              </div>
              <span className="text-[10px] text-zinc-400">
                Source: ANAROCK &amp; 99acres Bands
              </span>
            </div>
            <div>
              <span className="text-[11px] uppercase tracking-wider text-zinc-400">
                Minimum Entry
              </span>
              <div className="mt-1 text-2xl font-bold text-[#E6CA82]">
                ₹45 Lakhs
              </div>
              <span className="text-[10px] text-zinc-400">
                100 sq.yd min plot • Bank loan eligible
              </span>
            </div>
            <div>
              <span className="text-[11px] uppercase tracking-wider text-zinc-400">
                Verified Deals Open
              </span>
              <div className="mt-1 text-2xl font-bold text-white">
                {allProperties.length} Live Tranches
              </div>
              <span className="text-[10px] text-zinc-400">
                Noida • Jewar • Garhmukteshwar • UK
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Google-Ventures Style Primary Data Source Bar */}
      <section className="border-b border-white/[0.08] bg-[#070F0C]/90">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 text-[11px] text-zinc-400 sm:px-6">
          <span className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-wider text-emerald-400">
            <Database className="h-3.5 w-3.5" />
            Verified Primary Data Sources:
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {[
              "UP-RERA & Noida Authority",
              "ANAROCK India Reports",
              "Cushman & Wakefield",
              "99acres & MagicBricks Q4",
              "SBI / HDFC / ICICI / PNB Rate Sheets",
            ].map((src) => (
              <span
                key={src}
                className="rounded-full border border-white/10 bg-[#050A08] px-3 py-1 font-medium text-zinc-300"
              >
                {src}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Clean 3-Step Decision Flow */}
      <section className="border-b border-white/[0.06] bg-[#070F0C]/90">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-9 sm:grid-cols-3 sm:px-6">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D9B664]/40 bg-[#D9B664]/10 text-[#E6CA82]">
              <MapPinned className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">
                1. Inspect Location &amp; Catalysts
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                Verify expressways, metros &amp; airport distance on Satellite maps
                across Noida, Jattari, Garhmukteshwar &amp; Uttarakhand.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-500/35 bg-emerald-500/10 text-emerald-300">
              <Calculator className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">
                2. Compare Net ROI &amp; Bank EMIs
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                Model 7% UP stamp duty, net rental yield, and compare Plot vs
                Residential EMIs across SBI, HDFC, ICICI &amp; PNB.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white">
              <Sparkles className="h-5 w-5 text-[#E6CA82]" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">
                3. Allocate &amp; Track Portfolio
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                Reserve allocations starting ₹45 Lakhs or schedule a Sector 144
                Noida briefing and track blended IRR live.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Sector 150 Sports City Flagship Hub Banner */}
      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6">
        <div className="valera-surface overflow-hidden rounded-3xl border border-emerald-500/30">
          <div className="grid items-center lg:grid-cols-12">
            <div className="p-6 sm:p-8 lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D9B664]/45 bg-[#D9B664]/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#E6CA82]">
                Sector 150 Sports City Spotlight • 16 Verified RERA Projects
              </span>
              <h2 className="font-display mt-3 text-3xl font-semibold text-white sm:text-4xl">
                Why Sector 150 Noida Is NCR&apos;s #1 Wealth Compounder
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-zinc-300">
                80% open green zoning, 42-acre Shaheed Bhagat Singh Park, underground
                cabling, and 16 Tier-1 projects by <strong className="text-white">Tata, Godrej, ATS, ACE, Prateek, Eldeco, Samridhi, Mahagun &amp; Max</strong>.
                Compare 2D/3D floor layouts, 2019–2026 appreciation history (+139%), and 2030 forecasts in one hub.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  href="/sector-150"
                  className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-5 py-2.5 text-xs font-bold text-zinc-950 transition hover:bg-emerald-400"
                >
                  Compare All Sector 150 Projects
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/advisor"
                  className="inline-flex items-center gap-2 rounded-full border border-[#D9B664]/50 bg-[#D9B664]/10 px-5 py-2.5 text-xs font-semibold text-[#E6CA82] transition hover:bg-[#D9B664]/20"
                >
                  Request 3D Layouts &amp; Visit
                </Link>
              </div>
            </div>
            <div className="media-overlay relative h-64 lg:col-span-5 lg:h-full min-h-[260px]">
              <img
                src="/images/sector150-skyline.jpg"
                alt="Sector 150 Sports City Noida Skyline"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
              <div className="absolute right-4 bottom-4 left-4 flex items-center justify-between text-xs text-white">
                <span className="font-semibold">80:20 Low-Density Masterplan</span>
                <span className="rounded-full bg-emerald-500 px-2.5 py-0.5 text-[10px] font-bold text-zinc-950">
                  +139% ANAROCK Growth
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5 Real Estate Asset Classes */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D9B664]">
              Five Sovereign Verticals
            </span>
            <h2 className="font-display mt-1 text-3xl font-semibold text-white sm:text-4xl">
              Diversify Across Every Real Estate Asset Class
            </h2>
          </div>
          <Link
            href="/explore"
            className="text-xs font-semibold uppercase tracking-wider text-emerald-400 hover:underline"
          >
            Open Full Map Explorer →
          </Link>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {ASSET_CLASSES.map((cls) => {
            const meta = ASSET_CLASS_META[cls];
            const Icon = ASSET_ICONS[cls];
            const matching = allProperties.filter((p) => p.assetClass === cls);
            const topIrr =
              matching.length > 0
                ? Math.max(...matching.map((m) => m.targetIrr))
                : 0;

            return (
              <Link
                key={cls}
                href={`/explore?assetClass=${encodeURIComponent(cls)}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-white/[0.09] bg-[#0A1411] transition duration-300 hover:-translate-y-1 hover:border-[#D9B664]/55 hover:shadow-2xl"
              >
                <div className="media-overlay relative h-32 w-full overflow-hidden">
                  <img
                    src={ASSET_IMAGES[cls]}
                    alt={cls}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0A1411] via-black/20 to-transparent" />
                  <div
                    className="absolute bottom-2.5 left-3 inline-flex h-8 w-8 items-center justify-center rounded-lg border backdrop-blur-md"
                    style={{
                      backgroundColor: "rgba(5,10,8,0.82)",
                      borderColor: meta.borderTint,
                      color: meta.badgeText,
                    }}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <h3 className="text-base font-bold text-white group-hover:text-[#E6CA82]">
                      {cls}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                      {meta.shortDesc}
                    </p>
                  </div>

                  <div className="num-tabular mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3 text-xs">
                    <span className="text-zinc-400">
                      {matching.length} {matching.length === 1 ? "Deal" : "Deals"}
                    </span>
                    <span className="font-bold text-emerald-400">
                      Up to {topIrr}% IRR
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Opportunities */}
      <section className="mx-auto max-w-7xl px-4 py-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-emerald-400">
              Flagship Offerings
            </span>
            <h2 className="font-display mt-1 text-3xl font-semibold text-white sm:text-4xl">
              Curated High-Conviction Deals
            </h2>
          </div>
          <Link
            href="/explore"
            className="rounded-full border border-white/15 bg-[#0A1411] px-5 py-2 text-xs font-semibold text-zinc-200 transition hover:border-[#D9B664]/50 hover:text-[#E6CA82]"
          >
            View All {allProperties.length} Assets
          </Link>
        </div>

        <div className="mt-7 grid gap-5 md:grid-cols-3">
          {featured.map((prop) => (
            <PropertyCard key={prop.id} property={prop} />
          ))}
        </div>
      </section>

      {/* Active Growth Corridors Quick-Jump */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D9B664]">
              Geospatial Coverage
            </span>
            <h2 className="font-display mt-1 text-3xl font-semibold text-white">
              Active Infrastructure Corridors
            </h2>
          </div>
          <Link
            href="/explore"
            className="text-xs font-semibold text-emerald-400 hover:underline"
          >
            Inspect All on Map →
          </Link>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {corridorSpotlights.map((cor) => (
            <Link
              key={cor.name}
              href={`/explore?q=${encodeURIComponent(cor.query)}`}
              className="group rounded-2xl border border-white/[0.09] bg-[#0A1411] p-4 transition hover:-translate-y-0.5 hover:border-[#D9B664]/55"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-white group-hover:text-[#E6CA82]">
                  {cor.name}
                </span>
                <span className="num-tabular rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                  {cor.count} {cor.count === 1 ? "Deal" : "Deals"}
                </span>
              </div>
              <p className="mt-1 text-[11px] text-zinc-400">{cor.subtitle}</p>
              <div className="num-tabular mt-3 flex items-center justify-between border-t border-white/[0.06] pt-2.5 text-[11px]">
                <span className="text-zinc-400">
                  Min {cor.minTicket > 0 ? formatInrCompact(cor.minTicket) : "₹45 L"}
                </span>
                <span className="font-bold text-[#E6CA82]">{cor.avgIrr}% IRR</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Interactive ROI Lab */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <RoiSimulator allowRateEditing />
      </section>

      {/* Multi-Bank Plot & Residential EMI Comparison */}
      <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6">
        <EmiBankComparison />
      </section>

      {/* Why Partner & Co-Invest With Valera */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="valera-surface rounded-3xl border border-[#D9B664]/30 p-6 sm:p-10">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D9B664]">
                Invest With Valera • Co-Investment &amp; Research Desk
              </span>
              <h2 className="font-display mt-2 text-3xl font-semibold text-white sm:text-4xl">
                Built on Institutional Research, Not Guesswork.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-zinc-300">
                Every asset is calibrated against{" "}
                <strong className="text-white">
                  ANAROCK, Knight Frank, Cushman &amp; Wakefield, 99acres &amp;
                  MagicBricks
                </strong>{" "}
                market benchmarks—factoring in 7% UP stamp duty, management reserves,
                and real inflation-adjusted IRR.
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-white/10 bg-[#050A08] p-4">
                  <span className="num-tabular text-xl font-bold text-emerald-400">
                    125%
                  </span>
                  <span className="mt-1 block text-xs text-zinc-400">
                    Noida price growth since 2019 (Source: ANAROCK)
                  </span>
                </div>
                <div className="rounded-2xl border border-white/10 bg-[#050A08] p-4">
                  <span className="num-tabular text-xl font-bold text-[#E6CA82]">
                    ₹75–₹192
                  </span>
                  <span className="mt-1 block text-xs text-zinc-400">
                    Expressway commercial rent/sq.ft/mo (Source: Cushman)
                  </span>
                </div>
                <div className="rounded-2xl border border-white/10 bg-[#050A08] p-4">
                  <span className="num-tabular text-xl font-bold text-white">
                    7.25%+
                  </span>
                  <span className="mt-1 block text-xs text-zinc-400">
                    Bank home &amp; plot loan rates (Source: SBI / PNB / Kotak)
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#050A08] p-6 lg:col-span-5">
              <h3 className="text-base font-bold text-white">
                Partner or Co-Invest With Valera
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                Join HNIs and family offices co-investing alongside Valera&apos;s Sector
                144 Noida desk in curated 100+ sq.yd land-banking SPVs, pre-leased
                commercial floors, and Uttarakhand hospitality estates.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  href="/advisor"
                  className="inline-flex items-center gap-2 rounded-full bg-[#D9B664] px-5 py-2.5 text-xs font-bold text-zinc-950 transition hover:brightness-110"
                >
                  Request Co-Investment Deck
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/explore"
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/5"
                >
                  Explore Inventory
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
