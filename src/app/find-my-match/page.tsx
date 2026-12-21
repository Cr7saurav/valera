import { listPublishedDestinations, listPublishedProperties } from "@/lib/db";
import { BRAND } from "@/lib/brand";
import { FindMyMatchWizard } from "@/components/FindMyMatchWizard";

export const dynamic = "force-dynamic";

export const metadata = {
  title: `Find My Match — Intelligent Land Matching | ${BRAND.brandName}`,
  description:
    "Answer 8 simple questions covering goals, capital, EMI comfort, destinations, and FEMA eligibility to see your top 3 transparent land & real estate matches.",
};

export default function FindMyMatchPage() {
  const properties = listPublishedProperties();
  const destinations = listPublishedDestinations();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 pb-20 sm:px-6">
      <div className="mb-8 border-b border-[#172820]/12 pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#745834]">
          The House of Luxmi &amp; Raadha · Transparent Match Engine
        </p>
        <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#172820] sm:text-5xl">
          Find land aligned with your goals and cash flow
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#36453D]">
          Hard constraints (availability, FEMA eligibility, all-in acquisition budget, and EMI comfort) are checked first — with explicit trade-offs, principal risks, and zero commission bias.
        </p>
      </div>

      <FindMyMatchWizard properties={properties} destinations={destinations} />
    </div>
  );
}
