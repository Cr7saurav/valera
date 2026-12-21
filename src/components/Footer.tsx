import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { BrandLogo } from "./ValeraLogo";

export function Footer() {
  return (
    <footer className="lr-ink-band border-t border-[#947347]/30">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="mb-8 border-b border-[#F7F3EA]/15 pb-7 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#C5A373]">
            The House of Luxmi &amp; Raadha · {BRAND.tagline}
          </p>
          <p className="font-display mt-2 text-2xl font-semibold text-[#FCFAF6] sm:text-3xl">
            &ldquo;{BRAND.quote}&rdquo;
          </p>
          <p className="mx-auto mt-2 max-w-2xl text-xs text-[#F7F3EA]/75">
            {BRAND.narrative}
          </p>
        </div>
        <div className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <BrandLogo size={40} subtitle={BRAND.descriptor} onDark />
            <p className="mt-4 max-w-sm text-xs leading-relaxed text-[#F7F3EA]/80">
              {BRAND.brandName} begins from {BRAND.originCity}. We inspect titles, approach roads, and holding costs before inviting families to visit residential plots, farmland, and commercial land.
            </p>
            <p className="mt-3 text-xs text-[#C5A373]">
              &ldquo;{BRAND.quote}&rdquo;
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 md:col-span-7">
            <div>
              <h4 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C5A373]">
                Explore
              </h4>
              <ul className="mt-3 space-y-2 text-xs text-[#F7F3EA]/85">
                <li>
                  <Link href="/land" className="hover:text-[#C5A373]">
                    Explore Land
                  </Link>
                </li>
                <li>
                  <Link href="/destinations/munger" className="hover:text-[#C5A373]">
                    Our Munger Story
                  </Link>
                </li>
                <li>
                  <Link href="/collections/spiritual-wealth" className="hover:text-[#C5A373]">
                    Destinations &amp; Collections
                  </Link>
                </li>
                <li>
                  <Link href="/commercial/noida-sector-150" className="hover:text-[#C5A373]">
                    Sector 150 Commercial
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C5A373]">
                Tools &amp; Advisory
              </h4>
              <ul className="mt-3 space-y-2 text-xs text-[#F7F3EA]/85">
                <li>
                  <Link href="/roi" className="hover:text-[#C5A373]">
                    ROI &amp; Break-Even Lab
                  </Link>
                </li>
                <li>
                  <Link href="/find-my-match" className="hover:text-[#C5A373]">
                    Find My Match (8-Step)
                  </Link>
                </li>
                <li>
                  <Link href="/compare" className="hover:text-[#C5A373]">
                    Compare Properties (3x)
                  </Link>
                </li>
                <li>
                  <Link href="/cities/noida" className="hover:text-[#C5A373]">
                    Explore Cities &amp; Builders
                  </Link>
                </li>
                <li>
                  <Link href="/legal" className="hover:text-[#C5A373]">
                    Legal, RERA, FEMA &amp; Privacy
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-[#C5A373]">
                    Plan a Live Visit
                  </Link>
                </li>
                <li>
                  <Link href="/developers" className="hover:text-[#C5A373]">
                    Builder Verification Hub
                  </Link>
                </li>
                <li>
                  <Link href="/portals" className="hover:text-[#C5A373]">
                    4 Portals (Admin / CRM / Partner)
                  </Link>
                </li>
                <li>
                  <Link href="/partner" className="hover:text-[#C5A373]">
                    Broker &amp; Owner Listing Desk
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C5A373]">
                Advisory Office
              </h4>
              <p className="mt-3 text-[11px] leading-relaxed text-[#F7F3EA]/80">
                Origin: Munger, Bihar
                <br />
                NCR Desk: Sector 144, Noida–Greater Noida Expressway, UP 201306
              </p>
              <p className="mt-2 text-[11px] text-[#F7F3EA]/70">
                {BRAND.advisoryEmail}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-2 border-t border-[#F7F3EA]/15 pt-5 text-[11px] text-[#F7F3EA]/75">
          <span>
            © {new Date().getFullYear()} {BRAND.legalName}. {BRAND.descriptor}.
          </span>
          <span>
            Working brand identity pending trademark clearance • Calculations depend on dated user inputs and verified records; never a guaranteed return.
          </span>
        </div>
      </div>
    </footer>
  );
}
