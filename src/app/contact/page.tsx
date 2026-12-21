import { BRAND } from "@/lib/brand";
import { VisitOrInterestForm } from "@/components/VisitOrInterestForm";

export const metadata = {
  title: `Plan a Visit | ${BRAND.brandName}`,
  description: `Plan a live site visit or video walk-through with ${BRAND.legalName} — rooted in ${BRAND.originCity}.`,
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 pb-20 sm:px-6">
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#745834]">
              {BRAND.shortName} · Private Advisory
            </p>
            <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#172820] sm:text-5xl">
              Plan a live site walk-through or document review
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#36453D]">
              Speak directly with an advisor at <strong>{BRAND.legalName}</strong>. We review title records, approach road reality, and holding arithmetic with you before scheduling an on-site walk-through.
            </p>
          </div>

          <div className="lr-ink-band space-y-4 rounded-2xl p-6 text-xs leading-relaxed">
            <div>
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#C5A373]">
                Origin &amp; Philosophy
              </span>
              <p className="mt-1 text-[#F7F3EA]">
                Rooted in Munger, Bihar — bringing yogic discipline and clear financial verification to land buying.
              </p>
            </div>
            <div>
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#C5A373]">
                NCR Advisory Desk
              </span>
              <p className="mt-1 text-[#F7F3EA]">{BRAND.hqFull}</p>
            </div>
            <div>
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#C5A373]">
                Active Corridors
              </span>
              <p className="mt-1 text-[#F7F3EA]/85">{BRAND.primaryCorridors}</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <VisitOrInterestForm
            intentType="visit_request"
            sourcePage="contact-page"
            heading="Schedule a visit or request destination notification"
          />
        </div>
      </div>
    </div>
  );
}
