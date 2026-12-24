import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  Maximize2,
  Building,
  Award,
  TrendingUp,
  TrainFront,
  Rocket,
  Coins,
  Lightbulb,
  FileBadge2,
} from "lucide-react";
import { getDb, mapPropertyRow } from "@/lib/db";
import { ASSET_CLASS_META, formatInrCompact } from "@/lib/format";
import {
  buildUnitRateTrajectory,
  computeValeraAlphaScore,
} from "@/lib/algorithm";
import { DynamicPropertyMap } from "@/components/DynamicPropertyMap";
import { RoiSimulator } from "@/components/RoiSimulator";
import { AdvisorInquiryForm } from "@/components/AdvisorInquiryForm";
import { EmiBankComparison } from "@/components/EmiBankComparison";
import { FloorPlanExplorer } from "@/components/FloorPlanExplorer";
import { PropertyActionBar } from "@/components/PropertyActionBar";
import { PropertyCard } from "@/components/PropertyCard";
import { BRAND } from "@/lib/brand";
import { absoluteUrl, inferTitleType } from "@/lib/seo";
import { Property3DExplorer } from "@/components/Property3DExplorer";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM properties WHERE slug = ?")
    .get(slug) as Record<string, unknown> | undefined;

  if (!row) {
    return { title: "Property Not Found | The HOLR" };
  }

  const property = mapPropertyRow(row);
  const titleType = inferTitleType(property);
  const canonicalUrl = absoluteUrl(`/property/${property.slug}`);
  const title = `${property.title} – Plots in ${property.microMarket}, ${property.city} (${property.areaDisplay}) | The HOLR`;
  const description = `Buy verified ${titleType} plots at ${property.title} in ${property.microMarket}, ${property.city}. Available sizes: ${property.areaDisplay}. Book a site visit with The HOLR.`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      url: canonicalUrl,
      title,
      description,
      siteName: BRAND.brandName,
      type: "website",
      locale: "en_IN",
      images: [{ url: property.imageUrl, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [property.imageUrl],
    },
  };
}

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM properties WHERE slug = ?")
    .get(slug);

  if (!row) {
    notFound();
  }

  const property = mapPropertyRow(row);
  if (property.publishStatus && property.publishStatus !== "published") {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 pb-20 sm:px-6">
        <Link
          href="/land"
          className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-semibold text-[#4C5851] hover:text-[#172820]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Land Catalog
        </Link>
        <div className="mt-6 rounded-2xl border-2 border-[#9B2C2C]/35 bg-[#FCFAF6] p-8">
          <h1 className="font-display text-3xl font-semibold text-[#172820]">
            {property.title} is currently {property.publishStatus}
          </h1>
          <p className="mt-2 text-sm text-[#36453D]">
            This parcel is no longer open for booking. Browse active verified parcels on the Land page.
          </p>
        </div>
      </div>
    );
  }
  const relatedRows = db
    .prepare(
      `SELECT * FROM properties
       WHERE id != ? AND publish_status = 'published' AND (city = ? OR asset_class = ?)
       ORDER BY CASE WHEN city = ? AND asset_class = ? THEN 0 WHEN city = ? THEN 1 ELSE 2 END, target_irr DESC
       LIMIT 3`
    )
    .all(property.id, property.city, property.assetClass, property.city, property.assetClass, property.city);
  const relatedProperties = relatedRows.map(mapPropertyRow);

  const meta = ASSET_CLASS_META[property.assetClass];
  const alpha = computeValeraAlphaScore(property);
  const rateSeries = buildUnitRateTrajectory(
    property.entryRateInr,
    property.appreciationPct
  );
  const allRates = rateSeries.flatMap((p) => [
    p.rate,
    p.bullRate,
    p.conservativeRate,
  ]);
  const minR = Math.min(...allRates);
  const maxR = Math.max(...allRates);
  const span = Math.max(1, maxR - minR);

  const chartCoords = rateSeries.map((pt, idx) => {
    const x = 22 + (idx / (rateSeries.length - 1)) * 356;
    const y = 96 - ((pt.rate - minR) / span) * 62;
    const bullY = 96 - ((pt.bullRate - minR) / span) * 62;
    return { ...pt, x, y, bullY };
  });

  const svgPoints = chartCoords
    .map((pt) => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`)
    .join(" ");
  const svgBullPoints = chartCoords
    .filter((pt) => pt.year >= 2026)
    .map((pt) => `${pt.x.toFixed(1)},${pt.bullY.toFixed(1)}`)
    .join(" ");
  const svgAreaPoints = `22,100 ${svgPoints} 378,100`;

  const rate2019 = rateSeries[0]?.rate || property.entryRateInr;
  const rate2030Base = rateSeries[rateSeries.length - 1]?.rate || property.entryRateInr;
  const rate2030Bull =
    rateSeries[rateSeries.length - 1]?.bullRate || property.entryRateInr;
  const histGrowthPct = Math.round(
    ((property.entryRateInr - rate2019) / Math.max(1, rate2019)) * 100
  );
  const isSector150 =
    property.microMarket.toLowerCase().includes("150") ||
    property.title.toLowerCase().includes("150");

  return (
    <div className="pb-24 md:pb-12">
      {/* Full-Viewport Interactive 3D MapLibre + Three.js Digital Twin Stage */}
      <section className="relative w-full border-b border-white/10">
        <Property3DExplorer
          key={property.slug}
          property={property}
          alphaScore={alpha.totalScore}
          alphaTier={alpha.tierLabel}
        />
      </section>

      <div id="dossier" className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/explore"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-emerald-300"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Map Explorer
        </Link>
        <PropertyActionBar propertyId={property.id} propertyTitle={property.title} />
      </div>

      {/* Top Property Header + Geospatial Panel */}
      <div className="mt-4 grid gap-6 lg:grid-cols-12">
        <div className="valera-surface overflow-hidden rounded-3xl lg:col-span-7">
          <div className="media-overlay relative h-64 w-full sm:h-80">
            <Image
              src={property.imageUrl}
              alt={`${property.title} — ${property.microMarket}, ${property.city}`}
              fill
              priority
              fetchPriority="high"
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A1411] via-black/15 to-black/30" />
            <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2">
              <span
                style={{
                  backgroundColor: "rgba(5, 10, 8, 0.8)",
                  borderColor: meta.borderTint,
                  color: meta.badgeText,
                }}
                className="rounded-full border px-3 py-1 text-xs font-bold backdrop-blur-md"
              >
                {property.assetClass}
              </span>
              <span className="rounded-full border border-[#D9B664]/45 bg-black/65 px-3 py-1 text-xs font-bold text-[#E6CA82] backdrop-blur-md">
                Alpha Score {alpha.totalScore}/100 • {alpha.tierLabel}
              </span>
            </div>
          </div>

          <div className="p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-300">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4" />
                <span>{property.titleStatus}</span>
              </span>
              <Link
                href={`/developers?builder=${encodeURIComponent(property.developerSlug)}`}
                className="rounded-full border border-[#D9B664]/45 bg-[#D9B664]/10 px-3 py-1 text-[11px] font-semibold text-[#E6CA82] transition hover:bg-[#D9B664] hover:text-zinc-950"
              >
                All {property.developerName} Projects →
              </Link>
            </div>
            <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px]">
              <span className="rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 font-semibold text-emerald-300">
                Status: {property.projectStatus}
              </span>
              <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 font-medium text-zinc-200">
                Theme: {property.projectTheme}
              </span>
            </div>
            <h1 className="font-display mt-2 text-3xl font-semibold text-white sm:text-4xl">
              {property.title}
            </h1>
            <p className="mt-1.5 flex items-center gap-1.5 text-sm text-zinc-400">
              <MapPin className="h-4 w-4 text-[#E6CA82]" />
              {property.microMarket}, {property.city}, {property.state}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-zinc-300">
              {property.summary}
            </p>

            {/* Key Quantitative KPIs */}
            <div className="num-tabular mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-white/10 bg-[#050A08] p-3">
                <span className="block text-[10px] uppercase text-zinc-500">
                  Target IRR
                </span>
                <span className="text-lg font-bold text-emerald-400">
                  {property.targetIrr}%
                </span>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#050A08] p-3">
                <span className="block text-[10px] uppercase text-zinc-500">
                  Entry Rate
                </span>
                <span className="text-lg font-bold text-white">
                  ₹{property.entryRateInr.toLocaleString("en-IN")}
                </span>
                <span className="block text-[10px] text-zinc-400">
                  per {property.unitLabel}
                </span>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#050A08] p-3">
                <span className="block text-[10px] uppercase text-zinc-500">
                  Portal Avg
                </span>
                <span className="text-lg font-bold text-[#E6CA82]">
                  ₹{property.marketBenchmarkInr.toLocaleString("en-IN")}
                </span>
                <span className="block text-[10px] text-emerald-400">
                  {alpha.valueDiscountPct}% spread
                </span>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#050A08] p-3">
                <span className="block text-[10px] uppercase text-zinc-500">
                  Min Ticket
                </span>
                <span className="text-lg font-bold text-white">
                  {formatInrCompact(property.minInvestmentInr)}
                </span>
              </div>
            </div>

            {/* Market Price Appreciation History & 2030 Forecast */}
            <div className="mt-6 rounded-2xl border border-white/10 bg-[#050A08] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-white">
                    <TrendingUp className="h-4 w-4 text-emerald-400" />
                    Appreciation History (2019–2026) &amp; Forecast (2026–2030)
                  </span>
                  <p className="text-[11px] text-zinc-400">
                    {property.sourceBenchmark}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="num-tabular rounded-lg bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-300">
                    2019→26: +{histGrowthPct}%
                  </span>
                  <span className="num-tabular rounded-lg bg-[#D9B664]/15 px-2.5 py-1 text-[11px] font-bold text-[#E6CA82]">
                    2030 Base: ₹{rate2030Base.toLocaleString("en-IN")} • Bull: ₹
                    {rate2030Bull.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>

              <div className="mt-3">
                <svg viewBox="0 0 400 128" className="h-40 w-full">
                  <defs>
                    <linearGradient id="rateAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10b981" stopOpacity="0.28" />
                      <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  {[34, 65, 96].map((gy) => (
                    <line
                      key={gy}
                      x1="22"
                      y1={gy}
                      x2="378"
                      y2={gy}
                      stroke="rgba(255,255,255,0.06)"
                      strokeDasharray="3 3"
                    />
                  ))}
                  <polygon fill="url(#rateAreaGrad)" points={svgAreaPoints} />
                  {svgBullPoints && (
                    <polyline
                      fill="none"
                      stroke="#D9B664"
                      strokeWidth="1.8"
                      strokeDasharray="4 3"
                      strokeLinecap="round"
                      points={svgBullPoints}
                    />
                  )}
                  <polyline
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={svgPoints}
                  />
                  {chartCoords.map((pt) => {
                    const showLabel =
                      pt.year === 2019 || pt.year === 2026 || pt.year === 2030;
                    return (
                      <g key={pt.year}>
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={pt.year === 2026 ? 4.5 : 2.8}
                          fill={pt.isProjected ? "#D9B664" : "#10b981"}
                        />
                        {showLabel && (
                          <text
                            x={pt.x}
                            y={Math.max(12, pt.y - 8)}
                            textAnchor={
                              pt.year === 2019
                                ? "start"
                                : pt.year === 2030
                                  ? "end"
                                  : "middle"
                            }
                            fill={pt.year === 2026 ? "#E6CA82" : "#d4d4d8"}
                            fontSize="8.5"
                            fontWeight="700"
                          >
                            ₹{pt.rate.toLocaleString("en-IN")}
                          </text>
                        )}
                        <text
                          x={pt.x}
                          y={118}
                          textAnchor="middle"
                          fill={pt.year === 2026 ? "#E6CA82" : "#71717a"}
                          fontSize="8.5"
                        >
                          {pt.year === 2026 ? "2026*" : pt.year}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
              <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-[10px] text-zinc-400">
                <span>
                  Solid Green: Historical (2019–26) &amp; Base Forecast • Dashed Gold:
                  Catalyst Bull Case
                </span>
                {isSector150 && (
                  <Link
                    href="/sector-150"
                    className="font-semibold text-[#E6CA82] hover:underline"
                  >
                    Compare All Sector 150 Projects →
                  </Link>
                )}
              </div>

              {property.nearbyProjects.length > 0 && (
                <div className="mt-2 flex flex-wrap items-center gap-1.5 border-t border-white/5 pt-2.5 text-[11px]">
                  <span className="text-zinc-500">Nearby Benchmarks:</span>
                  {property.nearbyProjects.map((np) => (
                    <span
                      key={np}
                      className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-0.5 text-zinc-300"
                    >
                      {np}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Valera Alpha Quantitative Breakdown */}
            <div className="mt-6 rounded-2xl border border-[#D9B664]/25 bg-[#050A08] p-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#E6CA82]">
                  <Award className="h-4 w-4" />
                  Luxmi Raadha Alpha Underwriting Score
                </span>
                <span className="num-tabular text-sm font-bold text-white">
                  {alpha.totalScore} / 100
                </span>
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {alpha.pillars.map((pillar) => (
                  <div key={pillar.label}>
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-zinc-200">{pillar.label}</span>
                      <span className="num-tabular text-emerald-400">
                        {pillar.score}/{pillar.max}
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 w-full rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-[#D9B664]"
                        style={{ width: `${(pillar.score / pillar.max) * 100}%` }}
                      />
                    </div>
                    <span className="mt-0.5 block text-[10px] text-zinc-500">
                      {pillar.detail}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Why This Project? — Project Uniqueness & Investor Sweet-Spot Verdict */}
            {(property.projectUniqueness || property.investorVerdict) && (
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {property.projectUniqueness && (
                  <div className="rounded-2xl border border-emerald-500/25 bg-[#050A08] p-4">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                      Why This Project? • Builder &amp; USP Edge
                    </span>
                    <p className="mt-1.5 text-xs leading-relaxed text-zinc-200">
                      {property.projectUniqueness}
                    </p>
                  </div>
                )}
                {property.investorVerdict && (
                  <div className="rounded-2xl border border-[#D9B664]/35 bg-[#D9B664]/10 p-4">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-[#E6CA82]">
                      Luxmi Raadha Investor Decision Verdict
                    </span>
                    <p className="mt-1.5 text-xs font-medium leading-relaxed text-white">
                      {property.investorVerdict}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Verified Developer & Authority Fact Sheet */}
            <div className="mt-6 rounded-2xl border border-white/10 bg-[#050A08] p-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#E6CA82]">
                <FileBadge2 className="h-4 w-4" />
                Verified Developer &amp; Authority Fact Sheet
              </div>
              <div className="mt-3 grid gap-3 text-xs sm:grid-cols-2">
                <div>
                  <span className="block text-[10px] uppercase text-zinc-500">
                    Developer / Authority
                  </span>
                  <span className="font-semibold text-white">
                    {property.developerName}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase text-zinc-500">
                    RERA / Statutory Approval
                  </span>
                  <span className="font-semibold text-emerald-300">
                    {property.reraOrApprovalId}
                  </span>
                </div>
                <div className="sm:col-span-2">
                  <span className="block text-[10px] uppercase text-zinc-500">
                    Verified Unit Configurations
                  </span>
                  <span className="text-zinc-300">{property.unitConfigurations}</span>
                </div>
                <div className="sm:col-span-2">
                  <span className="block text-[10px] uppercase text-zinc-500">
                    All-In Pricing &amp; Statutory Charges
                  </span>
                  <span className="text-zinc-300">{property.allInChargesNote}</span>
                </div>
              </div>
            </div>

            {/* Why Invest Here? — Research & Decision Dossier */}
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-emerald-500/25 bg-[#050A08] p-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-300">
                  <Coins className="h-4 w-4" />
                  Current Rental Yield Reality
                </div>
                <p className="mt-2 text-xs leading-relaxed text-zinc-300">
                  {property.currentRentalInfo}
                </p>
              </div>

              <div className="rounded-2xl border border-[#D9B664]/25 bg-[#050A08] p-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#E6CA82]">
                  <Lightbulb className="h-4 w-4" />
                  Why This Appreciation Is Valid
                </div>
                <p className="mt-2 text-xs leading-relaxed text-zinc-300">
                  {property.appreciationThesis}
                </p>
              </div>
            </div>

            {/* Connectivity & Upcoming Mega Projects */}
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-[#050A08] p-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white">
                  <TrainFront className="h-4 w-4 text-emerald-400" />
                  Corridor Connectivity
                </div>
                <ul className="mt-3 space-y-2 text-xs">
                  {property.connectivity.map((c) => (
                    <li
                      key={c.label}
                      className="flex items-center justify-between gap-2 border-b border-white/5 pb-1.5 last:border-none last:pb-0"
                    >
                      <span className="text-zinc-300">{c.label}</span>
                      <span className="num-tabular shrink-0 font-semibold text-emerald-400">
                        {c.distance}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#050A08] p-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white">
                  <Rocket className="h-4 w-4 text-[#E6CA82]" />
                  Upcoming Growth Catalysts
                </div>
                <ul className="mt-3 space-y-2.5 text-xs">
                  {property.upcomingProjects.map((u) => (
                    <li
                      key={u.name}
                      className="border-b border-white/5 pb-2 last:border-none last:pb-0"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-white">{u.name}</span>
                        <span className="shrink-0 rounded-full bg-[#D9B664]/15 px-2 py-0.5 text-[10px] font-semibold text-[#E6CA82]">
                          {u.timeline}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-zinc-400">{u.impact}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-6 border-t border-white/10 pt-5">
              <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-300">
                Investment Highlights
              </h2>
              <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {property.highlights.map((h) => (
                  <li
                    key={h}
                    className="flex items-start gap-2 rounded-xl border border-white/5 bg-[#050A08] p-3 text-xs text-zinc-300"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Satellite & Geospatial Location Card */}
        <div className="flex flex-col gap-5 lg:col-span-5">
          <div className="valera-surface rounded-3xl p-4">
            <div className="mb-3 flex items-center justify-between px-1">
              <div>
                <h2 className="text-sm font-bold text-white">
                  Geospatial &amp; Satellite Corridor View
                </h2>
                <p className="text-[11px] text-zinc-400">
                  Lat {property.latitude.toFixed(4)}, Lng{" "}
                  {property.longitude.toFixed(4)} • 1.2 km growth radius
                </p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
                <Maximize2 className="h-3 w-3" />
                {property.areaDisplay}
              </span>
            </div>

            <DynamicPropertyMap
              properties={[property]}
              selectedPropertyId={property.id}
              heightClass="h-[310px]"
              singlePropertyMode
            />

            <div className="num-tabular mt-3 grid grid-cols-3 gap-2 rounded-xl border border-white/5 bg-[#050A08] p-3 text-xs">
              <div>
                <span className="block text-[10px] text-zinc-500">Asset Value</span>
                <span className="font-bold text-white">
                  {formatInrCompact(property.totalValuationInr)}
                </span>
              </div>
              <div>
                <span className="block text-[10px] text-zinc-500">Occupancy</span>
                <span className="font-bold text-emerald-400">
                  {property.occupancyPct}%
                </span>
              </div>
              <div>
                <span className="block text-[10px] text-zinc-500">Tranche Funded</span>
                <span className="font-bold text-[#E6CA82]">
                  {property.fundedPct}%
                </span>
              </div>
            </div>
          </div>

          <AdvisorInquiryForm
            propertyId={property.id}
            propertyTitle={property.title}
            floorPlans={property.floorPlans}
          />
        </div>
      </div>

      {/* Interactive Floor Plans, 3D Layouts & Unit Mix Yield Guide */}
      {property.floorPlans.length > 0 && (
        <section className="mt-8">
          <FloorPlanExplorer
            projectTitle={property.title}
            assetClass={property.assetClass}
            floorPlans={property.floorPlans}
          />
        </section>
      )}

      {/* Dedicated ROI & Wealth Projection Engine */}
      <section id="roi-engine" className="mt-8 scroll-mt-20">
        <RoiSimulator property={property} />
      </section>

      {/* Multi-Bank Loan & EMI Comparison for this Asset */}
      <section id="emi-engine" className="mt-8 scroll-mt-20">
        <EmiBankComparison
          defaultPriceInr={property.minInvestmentInr}
          assetClass={property.assetClass}
          rentalYieldPct={property.rentalYieldPct}
        />
      </section>

      {relatedProperties.length > 0 && (
        <section className="no-print mt-10">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D9B664]">
                Comparable Opportunities
              </span>
              <h2 className="font-display text-2xl font-semibold text-white">
                More Deals in {property.city} &amp; {property.assetClass}
              </h2>
            </div>
            <Link
              href={`/explore?assetClass=${encodeURIComponent(property.assetClass)}`}
              className="text-xs font-semibold text-emerald-400 hover:underline"
            >
              Explore All →
            </Link>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {relatedProperties.map((rel) => (
              <PropertyCard key={rel.id} property={rel} />
            ))}
          </div>
        </section>
      )}

      <div className="mt-6 flex items-center gap-2 rounded-2xl border border-white/5 bg-[#0A1411] p-4 text-xs text-zinc-400">
        <Building className="h-4 w-4 shrink-0 text-[#E6CA82]" />
        <span>
          Market Benchmark Disclaimer: Entry rates and corridor benchmarks reflect
          public PropTech portal trends (MagicBricks, 99acres) and developer BSP
          sheets; final allotment pricing depends on plot facing, floor rise, and
          authority charges.
        </span>
      </div>
      </div>
    </div>
  );
}
