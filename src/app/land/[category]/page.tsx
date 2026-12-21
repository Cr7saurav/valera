import { notFound } from "next/navigation";
import { listPublishedDestinations, listPublishedProperties } from "@/lib/db";
import { LandCatalogClient } from "@/components/LandCatalogClient";
import { BRAND } from "@/lib/brand";

export const dynamic = "force-dynamic";

const CATEGORY_MAP = {
  residential: {
    tab: "Plot" as const,
    heading: "Live & Evolve — Residential & Villa Plots",
    eyebrow: "Category A · Freehold & Gated Residential Land",
    desc: "Verified plotted developments and gated villa avenues inspected for authority/RERA approvals, approach road width, and 5-year cashflow clarity.",
  },
  agricultural: {
    tab: "Agriculture Land" as const,
    heading: "Farm & Grow — Agricultural Land, Orchards & Estates",
    eyebrow: "Category B · Agrarian Land & Managed Bagicha",
    desc: "Fertile agro-estates and orchard parcels with explicit agricultural zoning disclosures. Never assumes residential villa rights or NRI/OCI eligibility without statutory verification.",
  },
  commercial: {
    tab: "Commercial" as const,
    heading: "Build a Business — Commercial & Expressway Holdings",
    eyebrow: "Category C · Sector 150 Commercial & High-Street Land",
    desc: "Expressway retail, SEZ office floors, and hospitality business holdings evaluated strictly on net effective yield, lease depth, and exit liquidity.",
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const meta = CATEGORY_MAP[category as keyof typeof CATEGORY_MAP];
  if (!meta) return {};
  return {
    title: `${meta.heading} | ${BRAND.brandName}`,
    description: meta.desc,
  };
}

export default async function LandCategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const meta = CATEGORY_MAP[category as keyof typeof CATEGORY_MAP];
  if (!meta) notFound();

  const properties = listPublishedProperties();
  const destinations = listPublishedDestinations();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 pb-20 sm:px-6">
      <div className="mb-8 border-b border-[#172820]/12 pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#745834]">
          {meta.eyebrow}
        </p>
        <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#172820] sm:text-5xl">
          {meta.heading}
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#36453D]">{meta.desc}</p>
      </div>

      <LandCatalogClient
        properties={properties}
        destinations={destinations}
        initialAssetClass={meta.tab}
      />
    </div>
  );
}
