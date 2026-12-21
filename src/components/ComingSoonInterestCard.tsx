"use client";

import { useState } from "react";
import { Sparkles, CheckCircle2, Loader2, BellRing } from "lucide-react";

interface ComingSoonInterestCardProps {
  assetClass: string;
  compact?: boolean;
  locationNote?: string;
}

export function ComingSoonInterestCard({
  assetClass,
  compact = false,
  locationNote,
}: ComingSoonInterestCardProps) {
  const isMunger = assetClass.toLowerCase().includes("munger");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [budget, setBudget] = useState("₹45 L – ₹1 Cr");
  const [notes, setNotes] = useState(
    `Priority early-access request for upcoming ${assetClass} tranches.`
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
          name,
          email,
          phone,
          investmentBudget: budget,
          message: `[${assetClass} Coming Soon Interest] ${notes}`,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit interest");
        return;
      }
      setSubmitted(true);
    } catch {
      setError("Network error submitting request.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className={`valera-surface rounded-3xl border border-[#D9B664]/35 ${
        compact ? "p-5" : "p-6 sm:p-8"
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B99A61]/55 bg-[#310D19] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#E2C188]">
            <Sparkles className="h-3.5 w-3.5" />
            {isMunger
              ? "Founding Origin • Munger (Yoga Capital) Priority Queue"
              : "Coming Soon • Priority Investor Queue"}
          </span>
          <h3 className="font-display mt-3 text-2xl font-semibold text-white sm:text-3xl">
            {isMunger
              ? "Munger Yoga Heritage Estates & Plots — Register Priority Interest"
              : `${assetClass} Tranches Launching Soon`}
          </h3>
          <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-zinc-300 sm:text-sm">
            {locationNote ||
              (isMunger
                ? "Rooted in Munger (India's Yoga Capital along the Ganga), Luxmi Raadha & Sons Infra Private Limited is curating clear-title residential plots, wellness retreats, and Ganga-belt heritage holdings. Register your priority interest for our founding Munger allocation."
                : `Luxmi Raadha is currently completing 27-point legal, authority & yield underwriting for upcoming ${assetClass.toLowerCase()} opportunities along Munger, Noida–Jewar & NCR corridors. Register your interest for first-look memorandums before public launch (min ₹45 Lakhs).`)}
          </p>
        </div>
      </div>

      {submitted ? (
        <div className="mt-5 flex items-start gap-3 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-xs text-emerald-200">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
          <div>
            <p className="font-bold text-white">
              Priority Interest Registered for {assetClass}
            </p>
            <p className="mt-1 text-zinc-300">
              Our Sector 144 Noida underwriting desk will notify{" "}
              <strong>{phone}</strong> and <strong>{email}</strong> as soon as the
              first {assetClass} allocation opens.
            </p>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5"
        >
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your Full Name"
            className="rounded-xl border border-white/15 bg-[#050A08] px-3.5 py-2.5 text-xs text-white outline-none focus:border-emerald-500"
          />
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Phone (+91...)"
            className="rounded-xl border border-white/15 bg-[#050A08] px-3.5 py-2.5 text-xs text-white outline-none focus:border-emerald-500"
          />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email Address"
            className="rounded-xl border border-white/15 bg-[#050A08] px-3.5 py-2.5 text-xs text-white outline-none focus:border-emerald-500"
          />
          <select
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            className="rounded-xl border border-white/15 bg-[#050A08] px-3.5 py-2.5 text-xs text-white outline-none focus:border-emerald-500"
          >
            <option value="₹45 L – ₹1 Cr">₹45 L – ₹1 Cr</option>
            <option value="₹1 Cr – ₹5 Cr">₹1 Cr – ₹5 Cr</option>
            <option value="₹5 Cr+ Institutional">₹5 Cr+ Institutional</option>
          </select>
          <button
            type="submit"
            disabled={loading}
            className="valera-gold-pill inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <BellRing className="h-4 w-4" />
            )}
            Notify Me First
          </button>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Preferred location or ticket notes (optional)"
            className="sm:col-span-2 lg:col-span-5 rounded-xl border border-white/10 bg-[#050A08] px-3.5 py-2 text-xs text-zinc-300 outline-none focus:border-emerald-500"
          />
          {error && (
            <p className="sm:col-span-2 lg:col-span-5 text-xs text-red-400">
              {error}
            </p>
          )}
        </form>
      )}
    </div>
  );
}
