"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Briefcase, Building2, ShieldCheck, Users } from "lucide-react";

const PORTAL_DEFS = [
  {
    id: "admin",
    title: "1. Admin Governance Portal",
    roleLabel: "ADMIN",
    href: "/admin",
    demoEmail: "admin@theholr.in",
    demoPass: "HolrAdmin@2026",
    icon: ShieldCheck,
    description:
      "Approve partner-listed properties (`review` -> `published`), publish destinations via CMS, adjust pricing, and oversee platform analytics.",
  },
  {
    id: "investor",
    title: "2. Customer Portfolio Portal",
    roleLabel: "CUSTOMER",
    href: "/portfolio",
    demoEmail: "investor@theholr.in",
    demoPass: "HolrInvestor@2026",
    icon: Briefcase,
    description:
      "Access saved ROI break-even links, shortlisted land & commercial briefs, walk-through schedules, and holdings.",
  },
  {
    id: "crm",
    title: "3. CRM Advisory Desk Portal",
    roleLabel: "CRM TEAM",
    href: "/crm",
    demoEmail: "crm@theholr.in",
    demoPass: "CrmDesk@2026",
    icon: Users,
    description:
      "Manage inbound buyer visits, destination interest alerts, intent scores, advisor notes, and pipeline stage transitions.",
  },
  {
    id: "broker",
    title: "4. Broker & Property Owner Portal",
    roleLabel: "BROKER / OWNER",
    href: "/partner",
    demoEmail: "partner@theholr.in",
    demoPass: "Partner@2026",
    icon: Building2,
    description:
      "List plots, farmland, residential towers, or commercial assets with multi-angle photos, floor/site maps, GPS pins & track Admin approval.",
  },
] as const;

export default function PortalsPage() {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function quickSignIn(portal: (typeof PORTAL_DEFS)[number]) {
    setBusyId(portal.id);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: portal.demoEmail, password: portal.demoPass }),
      });
      if (!res.ok) {
        const d = await res.json();
        setError(d.error || "Sign in failed");
        return;
      }
      window.dispatchEvent(new Event("valera:auth-changed"));
      router.push(portal.href);
    } catch {
      setError("Network error signing into portal.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 pb-20 sm:px-6">
      <div className="mb-8 border-b border-[#172820]/12 pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#745834]">
          The House of Luxmi &amp; Raadha · Access Hub
        </p>
        <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#172820] sm:text-5xl">
          4 Dedicated Login Portals
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#36453D]">
          Role-isolated workspaces for Platform Administrators, Customers, CRM Advisors, and Brokers / Property Owners. Sign in with verified credentials or test any demo portal in one click.
        </p>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-[#9B2C2C]/35 bg-[#9B2C2C]/10 px-4 py-3 text-xs font-medium text-[#9B2C2C]">
          {error}
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        {PORTAL_DEFS.map((p) => {
          const Icon = p.icon;
          return (
            <article
              key={p.id}
              className="flex flex-col justify-between rounded-2xl border border-[#172820]/15 bg-[#FCFAF6] p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#947347]/45 bg-[#F7F3EA] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#745834]">
                    <Icon className="h-3.5 w-3.5" />
                    {p.roleLabel}
                  </span>
                  <span className="text-[11px] text-[#4C5851]">{p.demoEmail}</span>
                </div>
                <h2 className="font-display mt-3 text-2xl font-semibold text-[#172820]">
                  {p.title}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[#36453D]">{p.description}</p>
              </div>

              <div className="mt-6 flex flex-wrap gap-2.5 border-t border-[#172820]/10 pt-4">
                <button
                  type="button"
                  disabled={busyId === p.id}
                  onClick={() => quickSignIn(p)}
                  className="lr-ink-btn inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-lg px-4 text-xs font-semibold disabled:opacity-60"
                >
                  {busyId === p.id ? "Signing in..." : `1-Click Enter ${p.roleLabel}`}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <Link
                  href={p.href}
                  className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-[#172820]/20 bg-[#F7F3EA] px-4 text-xs font-semibold text-[#172820] hover:border-[#947347]"
                >
                  Open Login Form
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
