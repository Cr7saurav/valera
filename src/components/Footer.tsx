import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { ValeraLogo } from "./ValeraLogo";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#050A08] pb-20 md:pb-10">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <ValeraLogo size={38} subtitle="Real Estate Wealth Management" />
            <p className="mt-4 max-w-sm text-xs leading-relaxed text-zinc-400">
              Institutional-grade real estate asset curation across Residential,
              Plots, Agriculture Land, Commercial Towers, and Logistics Warehouses—backed
              by geospatial verification and transparent ROI modeling.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#0A1411] px-3 py-1 text-[11px] text-zinc-300">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              SPV Title Verified • RERA / NA / MIDC Diligence
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 md:col-span-7">
            <div>
              <h4 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D9B664]">
                Platform
              </h4>
              <ul className="mt-3 space-y-2 text-xs text-zinc-400">
                <li>
                  <Link href="/sector-150" className="hover:text-white">
                    Sector 150 Sports City
                  </Link>
                </li>
                <li>
                  <Link href="/explore" className="hover:text-white">
                    Live Map Explorer
                  </Link>
                </li>
                <li>
                  <Link href="/roi" className="hover:text-white">
                    ROI Compounding Lab
                  </Link>
                </li>
                <li>
                  <Link href="/portfolio" className="hover:text-white">
                    Investor Portfolio App
                  </Link>
                </li>
                <li>
                  <Link href="/advisor" className="hover:text-white">
                    Private Wealth Desk
                  </Link>
                </li>
                <li>
                  <Link href="/admin" className="text-[#E6CA82] hover:underline">
                    Director CRM Portal
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D9B664]">
                Asset Classes
              </h4>
              <ul className="mt-3 space-y-2 text-xs text-zinc-400">
                <li>
                  <Link href="/explore?assetClass=Residential" className="hover:text-white">
                    Residential
                  </Link>
                </li>
                <li>
                  <Link href="/explore?assetClass=Plot" className="hover:text-white">
                    Growth Plots
                  </Link>
                </li>
                <li>
                  <Link
                    href="/explore?assetClass=Agriculture%20Land"
                    className="hover:text-white"
                  >
                    Agriculture Land
                  </Link>
                </li>
                <li>
                  <Link href="/explore?assetClass=Commercial" className="hover:text-white">
                    Grade-A Commercial
                  </Link>
                </li>
                <li>
                  <Link href="/explore?assetClass=Warehouse" className="hover:text-white">
                    Industrial Warehouses
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D9B664]">
                Operating Desk
              </h4>
              <p className="mt-3 text-[11px] leading-relaxed text-zinc-500">
                HQ: Sector 144, Noida Expressway. Active corridors: Noida SEZ (Sec
                145), Sports City (Sec 150), Jattari (Jewar), Garhmukteshwar,
                Rishikesh, Dehradun &amp; Jim Corbett.
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
