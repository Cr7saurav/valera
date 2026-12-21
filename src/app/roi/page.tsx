import { listPublishedProperties } from "@/lib/db";
import { RoiLabStrict } from "@/components/RoiLabStrict";
import { EmiBankComparison } from "@/components/EmiBankComparison";

export const dynamic = "force-dynamic";

export default async function RoiLabPage({
  searchParams,
}: {
  searchParams: Promise<{ slug?: string; token?: string; asset?: string }>;
}) {
  const params = await searchParams;
  const properties = listPublishedProperties();

  const fallbackSlug =
    params.slug ||
    (params.asset === "commercial" ? "sector-144-noida-expressway-commercial" : "");

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 pb-20 sm:px-6">
      <div className="mb-8 border-b border-[#172820]/12 pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#745834]">
          The House of Luxmi &amp; Raadha · ROI Lab
        </p>
        <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#172820] sm:text-5xl">
          Cash needed, cost to hold &amp; break-even sale price
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#36453D]">
          All figures use deterministic integer-paise arithmetic and separate documented records from buyer assumptions. Land parcels do not fabricate rental yield or automatic residential loan eligibility.
        </p>
      </div>

      <RoiLabStrict
        properties={properties}
        initialSlug={fallbackSlug}
        initialToken={params.token || ""}
      />

      <details className="mt-10 rounded-2xl border border-[#172820]/14 bg-[#FCFAF6] p-5">
        <summary className="cursor-pointer font-display text-2xl font-semibold text-[#172820]">
          Bank Financing Reference Rates (Optional Comparison)
        </summary>
        <p className="mt-1 mb-4 text-xs text-[#4C5851]">
          Indicative public bank rate bands only. Actual sanction depends on borrower profile, property legal clearance, and lender valuation.
        </p>
        <EmiBankComparison />
      </details>
    </div>
  );
}
