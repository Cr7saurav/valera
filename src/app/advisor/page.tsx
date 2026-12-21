import { ShieldCheck, FileCheck2, MapPinned, TrendingUp } from "lucide-react";
import { AdvisorInquiryForm } from "@/components/AdvisorInquiryForm";

export default function AdvisorPage() {
  const pillars = [
    {
      icon: ShieldCheck,
      title: "100% Title & Legal Diligence",
      desc: "Every Residential, Plot, Agriculture Land, Commercial, and Warehouse deal undergoes RERA / 7-12 / NA / MIDC verification by Tier-1 legal counsel.",
    },
    {
      icon: MapPinned,
      title: "Geospatial & Satellite Underwriting",
      desc: "Corridor valuations are anchored to metro expansions, expressways, airport proximity, and industrial logistics demand.",
    },
    {
      icon: TrendingUp,
      title: "Yield + Appreciation Structuring",
      desc: "Balance monthly rental cashflows from Commercial & Warehouses with asymmetric capital upside from Plots & Agro-Estates.",
    },
    {
      icon: FileCheck2,
      title: "Dedicated Secondary Exit Desk",
      desc: "Structured holding horizons with transparent quarterly reporting and exit liquidity pathways.",
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#8B7350]">
            Luxmi Raadha Desk — Sector 144, Noida Expressway
          </span>
          <h1 className="font-display mt-2 text-3xl font-semibold text-white sm:text-4xl">
            Build Your Real Estate Wealth Blueprint
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-zinc-300">
            Visit our operating desk in Sector 144 Noida or schedule a guided site
            inspection across Noida SEZ (Sec 145), Sector 150 Sports City, Jewar
            (Jattari), Rishikesh, Dehradun, and Jim Corbett.
          </p>

          <div className="mt-7 grid gap-4 sm:grid-cols-2">
            {pillars.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-white/10 bg-[#0D1714] p-4"
                >
                  <Icon className="h-5 w-5 text-emerald-400" />
                  <h3 className="mt-2.5 text-sm font-bold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-6">
          <AdvisorInquiryForm />
        </div>
      </div>
    </div>
  );
}
