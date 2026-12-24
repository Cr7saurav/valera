import Image from "next/image";
import Link from "next/link";
import { Award, Building2, Compass, ShieldCheck } from "lucide-react";
import { DeveloperShowcase } from "@/components/DeveloperShowcase";
import { getDb, mapPropertyRow } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function DevelopersPage({
  searchParams,
}: {
  searchParams: Promise<{ builder?: string; location?: string }>;
}) {
  const sp = await searchParams;
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM properties ORDER BY target_irr DESC, is_featured DESC")
    .all();
  const allProperties = rows.map(mapPropertyRow);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 pb-24 sm:px-6 md:pb-14">
      {/* Billion-Dollar Institutional Header */}
      <div className="media-overlay relative overflow-hidden rounded-3xl border border-[#D9B664]/35 bg-[#07110E] p-6 shadow-2xl sm:p-10">
        <Image
          src="/images/hero-bg.jpg"
          alt="The House of Luxmi & Raadha — Tier-1 Developers & Corridor Architecture"
          fill
          priority
          fetchPriority="high"
          sizes="(max-width: 1280px) 100vw, 1280px"
          className="pointer-events-none object-cover object-center opacity-28"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#050A08]/95 via-[#07110E]/88 to-[#050A08]/75"
        />
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-6">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D9B664]/45 bg-[#D9B664]/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#E6CA82]">
              <Award className="h-3.5 w-3.5" />
              Top 10 Tier-1 Developers &amp; Corridor Hub
            </span>
            <h1 className="font-display mt-3 text-3xl font-semibold text-white sm:text-5xl">
              NCR&apos;s Blue-Chip Builders, Track Records &amp; Live Inventory
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-zinc-200">
              Compare{" "}
              <strong className="text-white">
                DLF, Godrej Properties, Max Estates, Tata Housing, ATS, M3M, Emaar, ACE, Prateek &amp; Eldeco
              </strong>{" "}
              alongside curated plotted &amp; Himalayan partners across{" "}
              <strong className="text-emerald-300">
                Noida, Gurugram, Yamuna/Jewar &amp; Uttarakhand
              </strong>
              .
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:min-w-[275px]">
            <div className="rounded-2xl border border-white/15 bg-[#050A08]/85 p-3.5 backdrop-blur-md">
              <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-zinc-300">
                <Building2 className="h-3.5 w-3.5 text-[#E6CA82]" />
                Verified Projects
              </span>
              <span className="num-tabular mt-1 block text-2xl font-bold text-white">
                {allProperties.length}
              </span>
            </div>
            <div className="rounded-2xl border border-white/15 bg-[#050A08]/85 p-3.5 backdrop-blur-md">
              <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-zinc-300">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
                RERA Audited
              </span>
              <span className="num-tabular mt-1 block text-2xl font-bold text-emerald-300">
                100%
              </span>
            </div>
            <Link
              href="/explore"
              className="col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#D9B664]/45 bg-[#050A08]/90 py-2.5 text-xs font-semibold text-white transition hover:border-emerald-400 hover:text-emerald-300"
            >
              <Compass className="h-3.5 w-3.5" />
              Open Interactive Satellite Map Explorer →
            </Link>
          </div>
        </div>
      </div>

      <div className="mt-8">
        <DeveloperShowcase
          properties={allProperties}
          initialBuilderSlug={sp.builder || "dlf"}
          initialLocationSlug={sp.location || "all"}
          fullPage
        />
      </div>
    </div>
  );
}
