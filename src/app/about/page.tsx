import Link from "next/link";
import { ArrowRight, ShieldCheck, Compass, Landmark, Scale } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { BrandLogo } from "@/components/ValeraLogo";

export const metadata = {
  title: `Our House, Mission & Vision | ${BRAND.brandName}`,
  description: `${BRAND.originTitle}. ${BRAND.mission} Operated by ${BRAND.legalName}.`,
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 pb-24 sm:px-6 md:pb-16">
      {/* Editorial Institution Header */}
      <div className="valera-surface rounded-3xl p-7 sm:p-12">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#8B7350]/20 pb-6">
          <BrandLogo size={46} subtitle={BRAND.descriptor} />
          <span className="rounded-full border border-[#B99A61]/50 bg-[#310D19] px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#E2C188]">
            {BRAND.originTitle} • {BRAND.tagline}
          </span>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8B7350]">
              {BRAND.philosophy}
            </span>
            <h1 className="font-display mt-2 text-3xl font-bold tracking-tight text-white sm:text-5xl">
              {BRAND.brandName}
            </h1>
            <p className="font-display mt-4 text-xl italic text-[#8B7350] [[data-theme=dark]_&]:text-[#E2C188]">
              &ldquo;{BRAND.quote}&rdquo;
            </p>
            <p className="mt-4 text-sm leading-relaxed text-zinc-300">
              {BRAND.narrative}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-zinc-300">
              {BRAND.yogaEthos}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-zinc-300">
              Operated by <strong>{BRAND.legalName}</strong>, our advisory desk pairs this heritage of mindful stewardship with rigorous financial, RERA, and geospatial research across Munger, NCR, Jewar, Garhmukteshwar, and Uttarakhand.
            </p>
          </div>

          <div className="lr-burgundy-band flex flex-col justify-between rounded-2xl p-6 lg:col-span-5">
            <div className="space-y-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E2C188]">
                  Our Mission
                </span>
                <p className="mt-1.5 text-xs leading-relaxed text-[#FCFAF6]/90">
                  {BRAND.mission}
                </p>
              </div>
              <div className="border-t border-white/15 pt-4">
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E2C188]">
                  Our Vision
                </span>
                <p className="mt-1.5 text-xs leading-relaxed text-[#FCFAF6]/90">
                  {BRAND.vision}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/roi"
                className="valera-gold-pill inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold uppercase tracking-wider"
              >
                Open ROI &amp; Cashflow Lab
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full border border-[#E2C188]/40 px-4 py-2.5 text-xs font-semibold text-[#FCFAF6] hover:border-[#E2C188]"
              >
                Munger &amp; NCR Desk
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Three Brand Pillars: LUXMI • RAADHA • SONS */}
      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {BRAND.pillars.map((pillar) => (
          <div key={pillar.name} className="valera-surface rounded-2xl p-6">
            <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#8B7350]">
              Pillar {pillar.code} • {pillar.subtitle}
            </span>
            <h3 className="font-display mt-2 text-2xl font-bold text-white">
              {pillar.name}
            </h3>
            <p className="mt-2.5 text-xs leading-relaxed text-zinc-300">
              {pillar.description}
            </p>
          </div>
        ))}
      </div>

      {/* Fiduciary Commitments */}
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            icon: ShieldCheck,
            title: "Yogic Clarity & Discretion",
            desc: "Explore verified financial schedules anonymously; share details only when scheduling a personal walkthrough.",
          },
          {
            icon: Scale,
            title: "Legal & Title Discipline",
            desc: "Clear RERA, Authority, and revenue titles separated transparently from developer marketing claims.",
          },
          {
            icon: Landmark,
            title: "Research-Led Cashflow",
            desc: "Compare Down Payment, CLP, 30:70 Deferred, and SBI/HDFC/PNB bank financing with 2021–2031 data.",
          },
          {
            icon: Compass,
            title: "Munger to NCR & Hills",
            desc: "Priority origin corridor in Munger (Yoga Capital) alongside Sector 150 Noida, Gurugram, Jewar & Uttarakhand.",
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="valera-surface rounded-2xl p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#310D19] text-[#E2C188]">
                <Icon className="h-5 w-5" />
              </div>
              <h4 className="mt-3 text-sm font-bold text-white">{item.title}</h4>
              <p className="mt-1 text-xs leading-relaxed text-zinc-400">{item.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Founding Origin & Stewardship Charter (Section 10 · Honest Missing Portrait Notice) */}
      <section className="mt-10 rounded-3xl border border-[#172820]/14 bg-[#FCFAF6] p-7 sm:p-10">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#745834]">
              Founders &amp; Institutional Stewardship
            </span>
            <h2 className="font-display mt-2 text-3xl font-semibold text-[#172820]">
              Rooted in Munger, Bihar · Operating Desk in Sector 144 Noida
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#36453D]">
              {BRAND.legalName} was founded to replace opaque property broking with verifiable records, clear agricultural vs residential rules, and honest multi-year break-even arithmetic. Every advisory mandate bridges Munger&rsquo;s tradition of clarity (<em>Viveka</em>) with disciplined real estate underwriting.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/legal" className="lr-ink-btn rounded-lg px-5 py-2.5 text-xs font-semibold">
                Read Legal, RERA &amp; FEMA Charter
              </Link>
              <Link href="/find-my-match" className="rounded-lg border border-[#172820]/20 px-4 py-2.5 text-xs font-semibold text-[#172820]">
                Start Guided Match
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-[#172820]/12 bg-[#EFE8DA] p-6 lg:col-span-5">
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#745834]">
              Founder Portrait &amp; Profile Status
            </p>
            <h3 className="font-display mt-2 text-xl font-semibold text-[#172820]">
              Authorized Leadership Portraits Pending Client Upload
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#4C5851]">
              Following strict verification rules, we never display stock executive portraits or fabricated biographies. Verified promoter names, RERA signatory IDs, and studio portraits will publish here directly upon management upload.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
