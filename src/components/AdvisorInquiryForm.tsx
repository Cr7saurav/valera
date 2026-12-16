"use client";

import { useState } from "react";
import { CalendarCheck2, Loader2, PhoneCall, ShieldCheck } from "lucide-react";
import { formatInrCompact } from "@/lib/format";
import type { FloorPlanVariant } from "@/lib/types";

interface AdvisorInquiryFormProps {
  propertyId?: number;
  propertyTitle?: string;
  floorPlans?: FloorPlanVariant[];
}

export function AdvisorInquiryForm({
  propertyId,
  propertyTitle,
  floorPlans = [],
}: AdvisorInquiryFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [investmentBudget, setInvestmentBudget] = useState("₹1Cr – ₹2.5Cr");
  const [investmentGoal, setInvestmentGoal] = useState(
    "Rental Cashflow + Appreciation"
  );
  const [financingMode, setFinancingMode] = useState("Bank Loan + Down Payment");
  const [preferredConfig, setPreferredConfig] = useState(
    floorPlans[0]
      ? `${floorPlans[0].label} • ${formatInrCompact(floorPlans[0].priceInr)}`
      : ""
  );
  const [visitSlot, setVisitSlot] = useState("Weekend Site Visit (Sat/Sun)");
  const [message, setMessage] = useState(
    propertyTitle
      ? `Interested in 3D/2D floor layouts, RERA pack & site visit for ${propertyTitle}.`
      : "Looking for personalized Sector 150 / NCR real estate wealth allocation guidance."
  );
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId: propertyId ?? null,
          name,
          email,
          phone,
          city,
          investmentBudget,
          investmentGoal,
          financingMode,
          preferredConfig,
          visitSlot,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit request");
        return;
      }
      setSubmitted(true);
      window.dispatchEvent(new Event("valera:lead-created"));
    } catch {
      setError("Network error submitting request.");
    } finally {
      setLoading(false);
    }
  }

  if (submitted) {
    return (
      <div className="rounded-2xl border border-emerald-500/35 bg-emerald-500/10 p-6 text-center">
        <CalendarCheck2 className="mx-auto h-9 w-9 text-emerald-400" />
        <h3 className="mt-3 text-lg font-bold text-white">
          Private Wealth Briefing Scheduled
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-zinc-300">
          Thank you, <strong>{name}</strong>. Our Sector 144 Noida desk will reach
          out on <strong>{phone}</strong> within 2 business hours with the UP-RERA
          title dossier, 2D/3D floor layouts, and your{" "}
          <strong>{visitSlot}</strong> confirmation.
        </p>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="mt-4 rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-white hover:bg-white/5"
        >
          Submit Another Request
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-white/10 bg-[#0D1714] p-5 sm:p-6"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-400/15 text-amber-300">
            <PhoneCall className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">
              Request Floor Layouts, RERA Pack &amp; Site Visit
            </h3>
            <p className="text-xs text-zinc-400">
              Instant advisory from Sector 144 Noida Desk • Zero brokerage bias
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
            Full Name *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your Full Name"
            className="w-full rounded-xl border border-white/10 bg-[#070D0B] px-3.5 py-2.5 text-xs text-white outline-none focus:border-emerald-500"
          />
        </div>
        <div>
          <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
            Phone / WhatsApp *
          </label>
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98XXXXXXXX"
            className="w-full rounded-xl border border-white/10 bg-[#070D0B] px-3.5 py-2.5 text-xs text-white outline-none focus:border-emerald-500"
          />
        </div>
        <div>
          <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
            Email Address *
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@company.com"
            className="w-full rounded-xl border border-white/10 bg-[#070D0B] px-3.5 py-2.5 text-xs text-white outline-none focus:border-emerald-500"
          />
        </div>
        <div>
          <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
            Current City
          </label>
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Noida / Delhi / Gurugram / NRI"
            className="w-full rounded-xl border border-white/10 bg-[#070D0B] px-3.5 py-2.5 text-xs text-white outline-none focus:border-emerald-500"
          />
        </div>

        <div>
          <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
            Target Budget
          </label>
          <select
            value={investmentBudget}
            onChange={(e) => setInvestmentBudget(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#070D0B] px-3.5 py-2.5 text-xs text-white outline-none focus:border-emerald-500"
          >
            <option value="₹45L – ₹1Cr">₹45L – ₹1Cr</option>
            <option value="₹1Cr – ₹2.5Cr">₹1Cr – ₹2.5Cr</option>
            <option value="₹2.5Cr – ₹5Cr">₹2.5Cr – ₹5Cr</option>
            <option value="₹5Cr+ Family Office">₹5Cr+ Family Office</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
            Primary Goal
          </label>
          <select
            value={investmentGoal}
            onChange={(e) => setInvestmentGoal(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#070D0B] px-3.5 py-2.5 text-xs text-white outline-none focus:border-emerald-500"
          >
            <option value="Rental Cashflow + Appreciation">
              Rental Cashflow + Appreciation
            </option>
            <option value="Capital Appreciation">Capital Appreciation</option>
            <option value="Luxury Self-Use">Luxury Self-Use</option>
            <option value="Portfolio Diversification">
              Portfolio Diversification
            </option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
            Financing Plan
          </label>
          <select
            value={financingMode}
            onChange={(e) => setFinancingMode(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#070D0B] px-3.5 py-2.5 text-xs text-white outline-none focus:border-emerald-500"
          >
            <option value="Bank Loan + Down Payment">
              Bank Loan + Down Payment (SBI/HDFC/ICICI)
            </option>
            <option value="Self-Funded / Cash">Self-Funded / Cash</option>
            <option value="NRI / Portfolio Transfer">
              NRI / Portfolio Transfer
            </option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
            Preferred Visit / Call Slot
          </label>
          <select
            value={visitSlot}
            onChange={(e) => setVisitSlot(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#070D0B] px-3.5 py-2.5 text-xs text-white outline-none focus:border-emerald-500"
          >
            <option value="Weekend Site Visit (Sat/Sun)">
              Weekend Site Visit (Sat/Sun)
            </option>
            <option value="Weekday Site Visit">Weekday Site Visit</option>
            <option value="Sector 144 Desk Briefing">
              Sector 144 Desk Briefing
            </option>
            <option value="Video Call + Layout Walkthrough">
              Video Call + Layout Walkthrough
            </option>
          </select>
        </div>

        {floorPlans.length > 0 && (
          <div className="sm:col-span-2">
            <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
              Preferred Unit / Ticket Size
            </label>
            <select
              value={preferredConfig}
              onChange={(e) => setPreferredConfig(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#070D0B] px-3.5 py-2.5 text-xs text-white outline-none focus:border-emerald-500"
            >
              {floorPlans.map((fp) => {
                const val = `${fp.label} • ${formatInrCompact(fp.priceInr)}`;
                return (
                  <option key={fp.label} value={val}>
                    {val} ({fp.area})
                  </option>
                );
              })}
            </select>
          </div>
        )}

        <div className="sm:col-span-2">
          <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
            Requirements / Questions
          </label>
          <textarea
            rows={2}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#070D0B] px-3.5 py-2.5 text-xs text-white outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      {error && (
        <p className="mt-3 rounded-lg bg-red-500/10 px-3 py-2 text-xs text-red-300">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-amber-400/50 bg-amber-400/15 px-4 py-2.5 text-xs font-bold text-amber-200 transition hover:bg-amber-400 hover:text-zinc-950 disabled:opacity-60"
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        Request Private Callback, 3D Layouts &amp; Site Visit
      </button>

      <div className="mt-2.5 flex items-center justify-center gap-1.5 text-[10px] text-zinc-500">
        <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
        Encrypted CRM Capture • Direct Sector 144 Desk Advisory
      </div>
    </form>
  );
}
