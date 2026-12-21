import Link from "next/link";
import { AlertTriangle, FileCheck2, Lock, Scale, ShieldCheck } from "lucide-react";
import { BRAND } from "@/lib/brand";

export const metadata = {
  title: `Legal, RERA, FEMA & Privacy Disclosures | ${BRAND.brandName}`,
  description:
    "Verification tiers, UP-RERA & state registry standards, NRI/OCI FEMA rules on agricultural vs urban property, and customer data privacy.",
};

export default function LegalCompliancePage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 pb-20 sm:px-6">
      <div className="border-b border-[#172820]/12 pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#745834]">
          {BRAND.legalName} · Governance &amp; Disclosures
        </p>
        <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#172820] sm:text-5xl">
          Legal, Regulatory &amp; Compliance Charter
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#36453D]">
          Clear distinctions between developer marketing claims, statutory authority approvals, agricultural land-use law, and overseas buyer rules under FEMA.
        </p>
      </div>

      <div className="mt-8 space-y-6">
        {/* 4 Verification Tiers */}
        <section className="rounded-2xl border border-[#172820]/15 bg-[#FCFAF6] p-6">
          <div className="flex items-center gap-2">
            <FileCheck2 className="h-5 w-5 text-[#947347]" />
            <h2 className="font-display text-2xl font-semibold text-[#172820]">
              Our Four Verification Statuses
            </h2>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {[
              {
                tier: "1. Documents Received",
                desc: "Allotment letters, brochure schedules, or owner-submitted mutation extracts uploaded for preliminary inspection. Does not constitute title clearance.",
              },
              {
                tier: "2. Information Reviewed",
                desc: "Internal analysts cross-checked stated RERA registration ID, Authority sector zoning, or circle-rate range against public portals.",
              },
              {
                tier: "3. Verification Pending",
                desc: "Field survey, certified encumbrance certificate, or latest revenue khatauni verification is still underway; never labeled 'Verified Clear'.",
              },
              {
                tier: "4. Professionally Verified",
                desc: "Independent empanelled legal counsel has examined title chain, non-encumbrance, and approach road rights for the specific parcel batch.",
              },
            ].map((item) => (
              <div key={item.tier} className="rounded-xl border border-[#172820]/10 bg-[#F7F3EA] p-4">
                <h3 className="text-sm font-semibold text-[#172820]">{item.tier}</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#4C5851]">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* NRI / OCI / FEMA Rules */}
        <section className="rounded-2xl border border-[#8C5A10]/35 bg-[#EFE8DA] p-6">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-[#8C5A10]" />
            <h2 className="font-display text-2xl font-semibold text-[#172820]">
              FEMA &amp; Overseas Buyer Eligibility (NRI / OCI / Foreign Nationals)
            </h2>
          </div>
          <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#36453D]">
            <li>
              <strong>• Residential &amp; Commercial Property:</strong> NRIs and OCIs are generally permitted under FEMA (Non-Debt Instruments) Rules, 2019 to acquire residential and commercial properties through NRE/NRO/FCNR banking channels.
            </li>
            <li>
              <strong>• Agricultural Land, Plantations &amp; Farmhouses:</strong> NRIs, OCIs, and foreign nationals are strictly prohibited from directly purchasing agricultural land, plantations, or farmhouse plots without special RBI exemption. Our <Link href="/find-my-match" className="underline">Find My Match</Link> engine enforces this filter automatically.
            </li>
            <li>
              <strong>• Land Conversion (CLU / Section 143 UP):</strong> Buying agricultural land never automatically entitles a resident buyer to build a villa, resort, or commercial unit without statutory Change of Land Use and local authority/panchayat building sanction.
            </li>
          </ul>
        </section>

        {/* RERA & Financial Transparency */}
        <section className="rounded-2xl border border-[#172820]/15 bg-[#FCFAF6] p-6">
          <div className="flex items-center gap-2">
            <Scale className="h-5 w-5 text-[#947347]" />
            <h2 className="font-display text-2xl font-semibold text-[#172820]">
              RERA, Financial Calculations &amp; Conflicts Disclosure
            </h2>
          </div>
          <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#36453D]">
            <li>
              <strong>• Registered Broker / Project IDs:</strong> Project registrations (e.g., UP-RERA IDs) belong strictly to their named phase and promoter; they never transfer automatically to future phases or adjacent land parcels.
            </li>
            <li>
              <strong>• No Guaranteed Appreciation:</strong> All multi-year projections in ROI Lab represent deterministic sensitivity scenarios based on dated historical references or user-edited growth assumptions. Land and real estate carry liquidity, timeline, and capital-loss risks.
            </li>
            <li>
              <strong>• Advisory Fees &amp; Trademark Notice:</strong> {BRAND.legalName} earns transparent advisory/transaction facilitation commissions where applicable and discloses referrals prior to formal booking. The name <em>{BRAND.brandName}</em> is a working identity pending formal trademark clearance.
            </li>
          </ul>
        </section>

        {/* Privacy */}
        <section className="rounded-2xl border border-[#172820]/15 bg-[#FCFAF6] p-6">
          <div className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-[#17634B]" />
            <h2 className="font-display text-2xl font-semibold text-[#172820]">
              Data Protection &amp; Anonymous Exploration
            </h2>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[#36453D]">
            Visitors may explore public property briefs, ROI Lab, and maps without creating an account or entering a phone number. Onboarding preferences are stored locally unless explicitly submitted with an enquiry for an advisory callback or site visit. We never infer wealth, religion, or citizenship from browsing behaviour.
          </p>
        </section>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Link href="/find-my-match" className="lr-ink-btn rounded-lg px-5 py-2.5 text-xs font-semibold">
            Run Eligible Land Match
          </Link>
          <Link href="/contact" className="rounded-lg border border-[#172820]/20 px-5 py-2.5 text-xs font-semibold text-[#172820]">
            Contact Legal &amp; Advisory Desk
          </Link>
        </div>
      </div>
    </div>
  );
}
