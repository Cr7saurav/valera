import { listPublishedProperties } from "@/lib/db";
import { BRAND } from "@/lib/brand";
import { PropertyComparisonClient } from "@/components/PropertyComparisonClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: `Compare Properties Side-by-Side | ${BRAND.brandName}`,
  description:
    "Compare up to three land, commercial, or residential properties across entry price, stamp duty, initial capital, monthly EMI, 5-year break-even, and principal risks.",
};

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<{ ids?: string }>;
}) {
  const params = await searchParams;
  const properties = listPublishedProperties();
  const initialSelectedIds = (params.ids || "")
    .split(",")
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isFinite(n) && n > 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 pb-20 sm:px-6">
      <div className="mb-8 border-b border-[#172820]/12 pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#745834]">
          The House of Luxmi &amp; Raadha · Property Comparison Engine
        </p>
        <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#172820] sm:text-5xl">
          Compare up to three opportunities side-by-side
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#36453D]">
          Evaluate normalized rates, acquisition stamp costs, financing cash outflows, 5-year break-even sale prices, permitted land uses, and principal risks without commission bias.
        </p>
      </div>

      <PropertyComparisonClient
        allProperties={properties}
        initialSelectedIds={initialSelectedIds}
      />
    </div>
  );
}
