"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronDown,
  ShieldCheck,
  TrendingUp,
  Landmark,
  FileCheck2,
  Crown,
  CheckCircle2,
  Compass,
  Calculator,
  PhoneCall,
  Sparkles,
  Loader2,
} from "lucide-react";
import { BRAND } from "@/lib/brand";
import type { Property } from "@/lib/types";

/**
 * Brand Mission, Vision, Munger Yoga Origin, and the 3 Pillars: LUXMI, RAADHA, SONS.
 */
export function HouseFoundationsSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="valera-surface rounded-3xl p-6 sm:p-10">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#8B7350]/20 pb-6">
          <div className="max-w-3xl">
            <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#8B7350]">
              {BRAND.originTitle} • {BRAND.philosophy}
            </span>
            <h2 className="font-display mt-2 text-3xl font-semibold text-white sm:text-4xl">
              &ldquo;{BRAND.quote}&rdquo;
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-zinc-300 sm:text-sm">
              {BRAND.yogaEthos}
            </p>
          </div>
          <Link
            href="/about"
            className="inline-flex items-center gap-2 rounded-full border border-[#B99A61]/50 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#211D1A] transition hover:bg-[#310D19] hover:!text-[#E2C188] [[data-theme=dark]_&]:text-[#E2C188]"
          >
            Mission, Vision &amp; Munger Roots
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Mission & Vision Aligned With Yoga & Brand Meaning */}
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="lr-burgundy-band rounded-2xl p-5 sm:p-6">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E2C188]">
              Our Mission • Yogic Clarity &amp; Financial Rigor
            </span>
            <p className="mt-2 text-xs leading-relaxed text-[#FCFAF6]/90 sm:text-sm">
              {BRAND.mission}
            </p>
          </div>
          <div className="lr-burgundy-band rounded-2xl p-5 sm:p-6">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E2C188]">
              Our Vision • From Munger Across Generations
            </span>
            <p className="mt-2 text-xs leading-relaxed text-[#FCFAF6]/90 sm:text-sm">
              {BRAND.vision}
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {BRAND.pillars.map((pillar) => (
            <div
              key={pillar.name}
              className="rounded-2xl border border-[#8B7350]/20 bg-[#F7F3EA] p-6 [[data-theme=dark]_&]:bg-[#230811]"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8B7350]">
                  Pillar {pillar.code}
                </span>
                <span className="rounded-full bg-[#310D19] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#E2C188]">
                  {pillar.subtitle}
                </span>
              </div>
              <h3 className="font-display mt-3 text-2xl font-bold text-[#310D19] [[data-theme=dark]_&]:text-[#FCFAF6]">
                {pillar.name}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#6C625B] [[data-theme=dark]_&]:text-[#D8CFC3]">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/**
 * 4-step quantified acquisition journey delivering 60-second investment clarity.
 */
export function WealthAcquisitionTimeline() {
  const steps = [
    {
      step: "STEP 1",
      time: "60 sec",
      title: "Assess Underwritten Brief",
      desc: "Inspect entry ticket (from ₹45 Lakhs across plots, residences & commercial), 2021–2031 rate history, and title clarity immediately.",
      icon: Compass,
    },
    {
      step: "STEP 2",
      time: "5 mins",
      title: "Model Entry, Exit & Payment Plan",
      desc: "Test All-Cash DP, CLP, 30:70 Deferred, or 7.25%+ Bank EMI to keep your family cashflow protected.",
      icon: Calculator,
    },
    {
      step: "STEP 3",
      time: "15 mins",
      title: "Verify Live Map & Private Walkthrough",
      desc: "Inspect exact parcel coordinates, floor plans, and builder track record with a Luxmi Raadha advisor.",
      icon: PhoneCall,
    },
    {
      step: "STEP 4",
      time: "Generational",
      title: "Acquire Clear-Title Asset & Steward",
      desc: "Execute verified deed transfer and monitor multi-year appreciation + rental cashflow in your Client Portfolio.",
      icon: Crown,
    },
  ];

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="valera-surface overflow-hidden rounded-3xl p-6 sm:p-10">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#8B7350]/20 pb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.22em] text-[#8B7350]">
              <Sparkles className="h-3.5 w-3.5" />
              Wealth Acquisition, Simplified
            </span>
            <h2 className="font-display mt-2 text-3xl font-semibold text-white sm:text-4xl">
              From First Brief to Verified Stewardship
            </h2>
            <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-zinc-300 sm:text-sm">
              Designed for busy business owners, NRIs, and family offices—clarity within 60 seconds, with full RERA &amp; deed evidence on demand.
            </p>
          </div>
          <Link
            href="/roi"
            className="valera-gold-pill inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-bold uppercase tracking-wider transition"
          >
            Open ROI &amp; Cashflow Lab
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.step}
                className="relative rounded-2xl border border-[#8B7350]/20 bg-[#F7F3EA] p-5 transition hover:border-[#B99A61] [[data-theme=dark]_&]:bg-[#230811]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#8B7350]">
                    {s.step}
                  </span>
                  <span className="rounded-full bg-[#310D19] px-2.5 py-0.5 text-[10px] font-bold text-[#E2C188]">
                    {s.time}
                  </span>
                </div>
                <div className="mt-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[#310D19] text-[#E2C188]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-[#211D1A] [[data-theme=dark]_&]:text-[#FCFAF6]">
                  {s.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#6C625B] [[data-theme=dark]_&]:text-[#D8CFC3]">
                  {s.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/**
 * 5-pillar institutional legacy grid with Imperial Burgundy pedestals.
 */
export function WhyBrandedRealEstateLegacy() {
  const pillars = [
    {
      title: "Appreciates with Evidence",
      desc: "Calibrated to 2021–2026 observed CAGRs across Noida 150/144, Jewar, Gurugram & Ganga Expressway.",
      icon: TrendingUp,
    },
    {
      title: "100% Clear RERA & Titles",
      desc: "Every estate, plot, commercial tower & warehouse is audited for UP-RERA, HARERA, MDDA or freehold registry.",
      icon: FileCheck2,
    },
    {
      title: "Dual Wealth Engine",
      desc: "Combine 3%–8.5% rental income with multi-year infrastructure compounding in one transparent ledger.",
      icon: Landmark,
    },
    {
      title: "Structured Bank Financing",
      desc: "Compare SBI, PNB, Kotak, HDFC & ICICI financing from 7.25% p.a. across Residential, Plots & Commercial.",
      icon: ShieldCheck,
    },
    {
      title: "Multi-Generational Continuity",
      desc: "Tier-1 builders & master-planned communities selected for exit liquidity, privacy, and family legacy.",
      icon: Crown,
    },
  ];

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8 text-center">
        <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#8B7350]">
          The Fiduciary Standard
        </span>
        <h2 className="font-display mt-2 text-3xl font-semibold text-white sm:text-4xl">
          Why Private Institutional Real Estate Is Enduring Wealth
        </h2>
        <p className="mx-auto mt-2 max-w-2xl text-xs text-zinc-400 sm:text-sm">
          Five institutional commitments separating {BRAND.brandName} from transactional brokerage.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {pillars.map((p) => {
          const Icon = p.icon;
          return (
            <div
              key={p.title}
              className="valera-surface flex flex-col items-center rounded-2xl p-5 text-center transition hover:-translate-y-0.5 hover:border-[#B99A61]"
            >
              <div className="relative mb-4 flex flex-col items-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#B99A61]/55 bg-[#310D19] text-[#E2C188] shadow-md">
                  <Icon className="h-6 w-6" />
                </div>
                <div className="mt-1.5 h-1 w-14 rounded-full bg-gradient-to-r from-transparent via-[#B99A61] to-transparent" />
              </div>
              <h3 className="text-sm font-bold text-white">{p.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                {p.desc}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

const FAQS = [
  {
    q: "What property segments & regions does The House of Luxmi & Raadha cover?",
    a: "Originating in Munger, Bihar (India's Yoga Capital), Luxmi Raadha & Sons Infra Private Limited advises on data-verified Residential homes, 100+ sq.yd Plots, Commercial spaces, Warehouses, and wellness estates across Munger (priority launch), Noida, Gurugram, Jewar, Garhmukteshwar, and Uttarakhand starting from ₹45 Lakhs.",
  },
  {
    q: "How does Luxmi Raadha forecast 2021–2031 price growth without guesswork?",
    a: "Every asset links its 2026 entry price to observed 2021–2025 regional benchmarks (UP-RERA, HARERA, ANAROCK, 99acres, MagicBricks) and models Conservative, Base, and Catalyst scenarios alongside 7% UP stamp duty and 0.6% CAM reserves.",
  },
  {
    q: "Which payment plan protects cashflow for my entry and exit timeline?",
    a: "If you target a 2–3 year milestone exit on an under-construction asset, 30:70 Deferred or CLP plans keep early monthly outflows low. For ready income or long-term compounding, 100% Down Payment (with 4% builder rebate) or Bank EMI @ 7.25%–8.6% optimizes net take-home profit.",
  },
  {
    q: "How do you protect buyer privacy and verify legal titles?",
    a: "Investors can explore complete financial schedules and RERA records anonymously with zero phone gate. Discreet contact details are collected only when scheduling a private advisory walkthrough with Luxmi Raadha & Sons Infra Private Limited.",
  },
];

/**
 * Interactive FAQ Accordion + Imperial Burgundy (#310D19) Private Advisory Inquiry Band.
 */
export function DecodingWealthFaqAndInquiry({
  properties,
}: {
  properties: Property[];
}) {
  const [openIdx, setOpenIdx] = useState<number>(0);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("Noida / Delhi-NCR");
  const [selectedPropId, setSelectedPropId] = useState<string>(
    properties[0] ? String(properties[0].id) : ""
  );
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          email,
          city,
          propertyId: selectedPropId ? Number(selectedPropId) : null,
          investmentBudget: "₹45L – ₹5Cr+",
          message: `Submitted from ${BRAND.brandName} Private Advisory Band.`,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          ok: false,
          text: data.error || "Please enter valid name, phone, and email.",
        });
      } else {
        setFeedback({
          ok: true,
          text: `Thank you. Your confidential dossier request with ${BRAND.legalName} has been logged.`,
        });
        setName("");
        setPhone("");
        setEmail("");
      }
    } catch {
      setFeedback({
        ok: false,
        text: "Network error while submitting interest.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      {/* Imperial Burgundy (#310D19) Private Advisory Band */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="lr-burgundy-band overflow-hidden rounded-3xl border border-[#B99A61]/40 p-6 shadow-2xl sm:p-10">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#E2C188]">
                {BRAND.shortName} Private Desk • {BRAND.hqShort}
              </span>
              <h2 className="font-display mt-2 text-3xl font-semibold text-white sm:text-4xl">
                Begin Your Legacy With Discretion
              </h2>
              <p className="mt-2.5 text-xs leading-relaxed text-[#F7F3EA]/85 sm:text-sm">
                Request an underwritten property brief, Munger Yoga Heritage priority registration, RERA diligence dossier, or guided site walkthrough with {BRAND.legalName}.
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              className="grid gap-4 sm:grid-cols-2 lg:col-span-7"
            >
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#E2C188]">
                  Select Estate / Project
                </label>
                <select
                  value={selectedPropId}
                  onChange={(e) => setSelectedPropId(e.target.value)}
                  className="mt-1 w-full border-b border-white/30 bg-transparent py-2 text-xs font-medium text-white outline-none focus:border-[#E2C188]"
                >
                  {properties.slice(0, 18).map((p) => (
                    <option
                      key={p.id}
                      value={p.id}
                      className="bg-[#230811] text-[#FCFAF6]"
                    >
                      {p.title} ({p.microMarket})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#E2C188]">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className="mt-1 w-full border-b border-white/30 bg-transparent py-2 text-xs text-white placeholder:text-zinc-300/70 outline-none focus:border-[#E2C188]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#E2C188]">
                  +91 Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="mt-1 w-full border-b border-white/30 bg-transparent py-2 text-xs text-white placeholder:text-zinc-300/70 outline-none focus:border-[#E2C188]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#E2C188]">
                  Email ID *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@domain.com"
                  className="mt-1 w-full border-b border-white/30 bg-transparent py-2 text-xs text-white placeholder:text-zinc-300/70 outline-none focus:border-[#E2C188]"
                />
              </div>

              <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-4 pt-2">
                <div className="flex-1">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[#E2C188]">
                    City
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="mt-1 w-full border-b border-white/30 bg-transparent py-1.5 text-xs text-white outline-none focus:border-[#E2C188]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="valera-gold-pill inline-flex items-center gap-2 rounded-full px-7 py-3 text-xs font-bold uppercase tracking-wider transition disabled:opacity-60"
                >
                  {submitting ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : null}
                  Request Private Brief
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              {feedback && (
                <div
                  className={`sm:col-span-2 flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${
                    feedback.ok
                      ? "border-[#E2C188]/60 bg-[#17634B]/40 text-[#FCFAF6]"
                      : "border-[#A63838]/70 bg-[#A63838]/35 text-[#FCFAF6]"
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{feedback.text}</span>
                </div>
              )}
            </form>
          </div>
        </div>
      </section>

      {/* Split Editorial Frequently Asked Questions Accordion */}
      <section className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#8B7350]">
              Advisory Clarity
            </span>
            <h2 className="font-display mt-2 text-3xl font-semibold text-white sm:text-4xl">
              Frequently Asked Questions
            </h2>
            <p className="mt-2.5 text-xs leading-relaxed text-zinc-400">
              Transparent answers on Munger origin, RERA due diligence, bank LTVs, and exit liquidity.
            </p>
            <Link
              href="/contact"
              className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#8B7350]/45 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-zinc-200 transition hover:border-[#310D19] hover:bg-[#310D19] hover:!text-[#E2C188]"
            >
              Speak To An Advisor
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="space-y-3 lg:col-span-8">
            {FAQS.map((item, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div
                  key={item.q}
                  className="valera-surface overflow-hidden rounded-2xl transition"
                >
                  <button
                    type="button"
                    onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                  >
                    <span className="text-sm font-bold text-white">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#B99A61] transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-white/10 px-5 pb-4 pt-3 text-xs leading-relaxed text-zinc-300">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
