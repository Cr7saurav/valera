import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { BrandLogo } from "@/components/ValeraLogo";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-2xl flex-col items-center justify-center px-4 py-16 text-center">
      <BrandLogo size={50} subtitle={BRAND.tagline} />
      <span className="mt-6 text-[11px] font-bold uppercase tracking-[0.22em] text-[#8B7350]">
        404 • Record Not Located
      </span>
      <h1 className="font-display mt-2 text-3xl font-bold text-white sm:text-4xl">
        This Estate Dossier Could Not Be Found
      </h1>
      <p className="mt-3 text-xs leading-relaxed text-zinc-400 sm:text-sm">
        Return to {BRAND.brandName} ({BRAND.originCity}) to explore curated real-asset mandates, Munger priority tranches, or our quantitative ROI &amp; Cashflow Lab.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="valera-gold-pill inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-bold uppercase tracking-wider"
        >
          Return to Overview
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
        <Link
          href="/contact"
          className="inline-flex items-center gap-2 rounded-full border border-[#8B7350]/45 px-5 py-3 text-xs font-semibold text-zinc-200 hover:border-[#B99A61]"
        >
          Advisory Desk
        </Link>
      </div>
    </div>
  );
}
