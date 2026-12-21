import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, AlertTriangle, ArrowRight, MapPin } from "lucide-react";
import { getDb, mapPropertyRow } from "@/lib/db";
import { formatInrCompact, formatInrFull } from "@/lib/format";
import { resolveMediaCaption } from "@/lib/mediaManifest";
import { evaluateStrictRoiContract } from "@/lib/roiLabStrict";
import { VisitOrInterestForm } from "@/components/VisitOrInterestForm";
import { PrintBriefButton } from "@/components/PrintBriefButton";
import { PropertyDetailVisuals } from "@/components/PropertyDetailVisuals";

export const dynamic = "force-dynamic";

export default async function PropertyOfferPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM properties WHERE slug = ? OR id = ?")
    .get(slug, Number(slug) || -1) as Record<string, unknown> | undefined;

  if (!row) {
    notFound();
  }

  const prop = mapPropertyRow(row);

  if (prop.publishStatus && prop.publishStatus !== "published" && prop.publishStatus !== "stale") {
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
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-1 h-6 w-6 shrink-0 text-[#9B2C2C]" />
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9B2C2C]">
                Status: {prop.publishStatus.toUpperCase()}
              </p>
              <h1 className="font-display mt-1 text-3xl font-semibold text-[#172820]">
                {prop.title} is currently unavailable
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#36453D]">
                This parcel has been marked <strong>{prop.publishStatus}</strong> and is no longer open for booking or live site visits. We preserve the reference link honestly without routing you to an unrelated unit.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  href="/land"
                  className="lr-ink-btn inline-flex min-h-[42px] items-center rounded-lg px-4 text-xs font-semibold"
                >
                  Browse active verified parcels
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const media = resolveMediaCaption(prop.imageUrl, prop.title);
  const entryEst = Math.round(prop.minInvestmentInr * 0.08);
  const isIncomeAsset = prop.assetClass === "Commercial" || prop.assetClass === "Residential";
  const roiQuick = evaluateStrictRoiContract({
    purchasePriceInr: prop.minInvestmentInr,
    entryCostsInr: entryEst,
    holdingCostsAnnualInr: prop.assetClass === "Plot" || prop.assetClass === "Agriculture Land" ? 24_000 : 60_000,
    holdingCostsAtExitInr: 150_000,
    fixedSellingCostsInr: 0,
    sellingFeePct: 1,
    holdingYears: 3,
    targetExitPriceInr: prop.minInvestmentInr,
    annualRentNetInr: isIncomeAsset
      ? Math.round((prop.minInvestmentInr * prop.rentalYieldPct) / 100)
      : 0,
    assumptionDate: prop.checkedDate || "2026-12-19",
    assetCategory:
      prop.assetClass === "Commercial" || prop.assetClass === "Warehouse"
        ? "Commercial"
        : prop.assetClass === "Residential"
        ? "Residential"
        : "Land",
  });

  const uncertaintyItems = [
    prop.uncertaintyNote ||
      "Exact plot demarcation, final mutation extract, and buyer-specific stamp duty bracket require on-site & registrar check prior to token payment.",
    prop.assetClass === "Plot" || prop.assetClass === "Agriculture Land"
      ? "Land does not earn passive rent or qualify automatically for residential home loans."
      : "Maintenance sinking fund, fit-out, and lease commencement dates must be confirmed against builder/authority schedule.",
    media.scopeLabel !== "Site Evidence Photo"
      ? `Current lead image is ${media.scopeLabel}; original on-site boundary photograph audit is tracked separately.`
      : "",
  ].filter(Boolean);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 pb-20 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/land"
          className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-semibold text-[#4C5851] hover:text-[#172820]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Land Catalog
        </Link>
        <div className="no-print flex flex-wrap gap-2">
          <PrintBriefButton label="Print / Redacted Brief" />
          <Link
            href={`/roi?slug=${encodeURIComponent(prop.slug)}`}
            className="lr-ink-btn inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-4 text-xs font-semibold"
          >
            Check exact break-even in ROI Lab
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Hero Split */}
      <div className="mt-5 grid gap-8 rounded-2xl border border-[#172820]/14 bg-[#FCFAF6] p-6 sm:p-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#745834]">
            <span>{prop.assetClass}</span>
            <span>·</span>
            <span>Checked {prop.checkedDate || "2026-12-19"}</span>
            {prop.publishStatus === "stale" && (
              <span className="rounded-full bg-[#8C5A10]/15 px-2.5 py-0.5 text-[#8C5A10]">
                Quote Refresh Pending
              </span>
            )}
          </div>
          <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#172820] sm:text-5xl">
            {prop.title}
          </h1>
          <p className="mt-2 flex items-center gap-1.5 text-sm text-[#4C5851]">
            <MapPin className="h-4 w-4 text-[#947347]" />
            {prop.microMarket} · {prop.city}, {prop.state} ({prop.latitude.toFixed(4)}° N, {prop.longitude.toFixed(4)}° E)
          </p>
          <p className="mt-4 text-sm leading-relaxed text-[#36453D]">{prop.summary}</p>

          {/* 4 Essential Answers in 60 Seconds */}
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-[#172820]/12 bg-[#F7F3EA] p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4C5851]">
                1. Where is it?
              </p>
              <p className="mt-1 text-xs font-medium text-[#172820]">
                {prop.microMarket}, {prop.city}, {prop.state}
              </p>
            </div>
            <div className="rounded-xl border border-[#172820]/12 bg-[#F7F3EA] p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4C5851]">
                2. What is being sold?
              </p>
              <p className="mt-1 text-xs font-medium text-[#172820]">
                {prop.areaDisplay} · {prop.reraOrApprovalId}
              </p>
            </div>
            <div className="rounded-xl border border-[#172820]/12 bg-[#F7F3EA] p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4C5851]">
                3. What is the asking price?
              </p>
              <p className="num-tabular mt-1 text-base font-semibold text-[#172820]">
                {formatInrFull(prop.minInvestmentInr)}{" "}
                <span className="text-xs font-normal text-[#4C5851]">
                  (Est. rate {formatInrFull(prop.entryRateInr)}/{prop.unitLabel})
                </span>
              </p>
            </div>
            <div className="rounded-xl border border-[#9B2C2C]/25 bg-[#F7F3EA] p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9B2C2C]">
                4. If exit price stays flat (3 yrs)
              </p>
              <p className="num-tabular mt-1 text-sm font-semibold text-[#9B2C2C]">
                {roiQuick.flatStressTest?.verdictText || "Verify in ROI Lab"}
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <figure className="overflow-hidden rounded-xl border border-[#172820]/14 bg-[#EFE8DA]">
            <div className="relative h-64 w-full sm:h-72">
              <Image
                src={prop.imageUrl}
                alt={media.caption}
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
              />
            </div>
            <figcaption className="border-t border-[#172820]/10 bg-[#F7F3EA] px-4 py-2.5 text-[11px] text-[#4C5851]">
              <strong>{media.scopeLabel}:</strong> {media.caption}
            </figcaption>
          </figure>

          <div className="mt-4 rounded-xl border border-[#172820]/14 bg-[#F7F3EA] p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#745834]">
              3-Year Break-Even Check (Editable in ROI Lab)
            </p>
            <div className="mt-2 grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-[#4C5851]">Est. Cash to Buy (with 8% stamp/entry)</span>
                <p className="num-tabular font-semibold text-[#172820]">
                  {formatInrCompact(roiQuick.cashNeededToBuyInr || 0)}
                </p>
              </div>
              <div>
                <span className="text-[#4C5851]">Break-Even Sale Price</span>
                <p className="num-tabular font-semibold text-[#172820]">
                  {formatInrCompact(roiQuick.breakEvenGrossSalePriceInr || 0)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Approach, Records & What Remains Uncertain */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-2xl border border-[#172820]/14 bg-[#FCFAF6] p-6 lg:col-span-6">
          <h2 className="font-display text-2xl font-semibold text-[#172820]">
            Approach, approvals &amp; recorded charges
          </h2>
          <p className="text-xs leading-relaxed text-[#36453D]">
            <strong>Developer / Custodian:</strong> {prop.developerName} ({prop.projectStatus})
          </p>
          <p className="text-xs leading-relaxed text-[#36453D]">
            <strong>Title &amp; Approval Reference:</strong> {prop.titleStatus} · {prop.reraOrApprovalId}
          </p>
          {prop.allInChargesNote && (
            <p className="text-xs leading-relaxed text-[#36453D]">
              <strong>All-in Cost Note:</strong> {prop.allInChargesNote}
            </p>
          )}
          {prop.connectivity.length > 0 && (
            <div className="border-t border-[#172820]/10 pt-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4C5851]">
                Connectivity &amp; Distance Notes
              </p>
              <ul className="mt-2 space-y-1.5 text-xs text-[#36453D]">
                {prop.connectivity.map((c, idx) => (
                  <li key={idx}>
                    <strong>{c.label}</strong> — {c.distance}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[#9B2C2C]/25 bg-[#FCFAF6] p-6 lg:col-span-6">
          <h2 className="font-display text-2xl font-semibold text-[#172820]">
            What is still uncertain (Review before booking)
          </h2>
          <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-[#36453D]">
            {uncertaintyItems.map((item, idx) => (
              <li key={idx} className="border-l-2 border-[#9B2C2C]/55 pl-3">
                {item}
              </li>
            ))}
          </ul>
          <div className="mt-5 border-t border-[#172820]/10 pt-4 text-[11px] text-[#4C5851]">
            Source benchmark: {prop.sourceBenchmark} · Checked date: {prop.checkedDate || "2026-12-19"}
          </div>
        </div>
      </div>

      {/* 3D Aerial View, Live Satellite Map, Historical Price Trend & How to Invest */}
      <div className="mt-8">
        <PropertyDetailVisuals property={prop} />
      </div>

      {/* Live Visit Form */}
      <div className="mt-8 no-print">
        <VisitOrInterestForm
          intentType="visit_request"
          sourcePage={`property-${prop.slug}`}
          propertyId={prop.id}
          propertyTitle={prop.title}
          destinationLabel={`${prop.city}, ${prop.state}`}
        />
      </div>
    </div>
  );
}
