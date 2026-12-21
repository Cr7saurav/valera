"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Compass,
  EyeOff,
  FileCheck2,
  FileText,
  HelpCircle,
  Lock,
  Printer,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Upload,
} from "lucide-react";
import type {
  BriefGoal,
  CoverageRegisterRecord,
  EvidenceClaimRecord,
  PersonaMode,
  PrivateBuyerConstraints,
} from "@/lib/privateTypes";
import type { EvaluatedPrivateCandidate } from "@/lib/privateRanking";
import { PrivateCharts } from "./PrivateCharts";
import { PrivateParcelModal } from "./PrivateParcelModal";

interface WalkthroughSlot {
  id: number;
  rep_name: string;
  rep_role: string;
  affiliation: string;
  languages: string;
  city: string;
  slot_iso: string;
  timezone: string;
  capacity: number;
  booked_count: number;
  status: string;
}

interface QuestionLogItem {
  id: number;
  property_slug: string;
  question_text: string;
  answer_text: string;
  citations_json: string;
  resolution_status: string;
  owner: string;
  due_date: string;
}

function fmtCr(paise: number): string {
  const cr = paise / 1e9;
  const sign = cr < 0 ? "-" : "";
  return `${sign}₹${Math.abs(cr).toFixed(2)} Cr`;
}

function fmtRs(paise: number): string {
  const r = Math.round(paise / 100);
  const sign = r < 0 ? "-" : "";
  return `${sign}₹${Math.abs(r).toLocaleString("en-IN")}`;
}

export function PrivateBriefWorkspace({
  initialBriefId,
  initialToken,
  initialData,
  embedded = false,
}: {
  initialBriefId?: string;
  initialToken?: string;
  embedded?: boolean;
  initialData: {
    constraints: PrivateBuyerConstraints;
    coverageSummary?: { total: number; reviewed: number; pending: number; blocked: number };
    coverageRegister?: CoverageRegisterRecord[];
    claims: EvidenceClaimRecord[];
    shortlist: EvaluatedPrivateCandidate[];
    strongestAlternative: EvaluatedPrivateCandidate | null;
    passed: EvaluatedPrivateCandidate[];
    ranked: EvaluatedPrivateCandidate[];
    questions?: QuestionLogItem[];
  };
}) {
  const [lang, setLang] = useState<"en" | "hi">("en");
  const [redactedMode, setRedactedMode] = useState<boolean>(false);

  // Editable constraints & financing
  const [personaMode, setPersonaMode] = useState<PersonaMode>(
    initialData.constraints.personaMode
  );
  const [goal, setGoal] = useState<BriefGoal>(initialData.constraints.goal);
  const [budgetCr, setBudgetCr] = useState<number>(
    Number((initialData.constraints.allInBudgetPaise / 1e9).toFixed(2))
  );
  const [cashCr, setCashCr] = useState<number>(
    Number((initialData.constraints.cashAvailablePaise / 1e9).toFixed(2))
  );
  const [emiCeilingLakh, setEmiCeilingLakh] = useState<number>(
    Number((initialData.constraints.emiCeilingPaise / 1e7).toFixed(2))
  );
  const [holdingMonths, setHoldingMonths] = useState<number>(
    initialData.constraints.holdingMonths
  );
  const [location, setLocation] = useState<string>(
    initialData.constraints.preferredLocation
  );
  const [possessionDeadline, setPossessionDeadline] = useState<string>(
    initialData.constraints.possessionDeadline
  );
  const [exitFlexibility, setExitFlexibility] = useState<
    PrivateBuyerConstraints["exitFlexibility"]
  >(initialData.constraints.exitFlexibility);

  const [financingMode, setFinancingMode] = useState<
    "buyer_loan" | "all_cash" | "staged_plan"
  >("buyer_loan");
  const [loanLtvPct, setLoanLtvPct] = useState<number>(60);
  const [annualInterestPct, setAnnualInterestPct] = useState<number>(8.5);
  const [tenureMonths, setTenureMonths] = useState<number>(240);
  const [assumedGrowthPct, setAssumedGrowthPct] = useState<number>(6.0);
  const [weights, setWeights] = useState(initialData.constraints.weights);

  const [data, setData] = useState(initialData);
  const [recomputing, setRecomputing] = useState(false);
  const [activeCandidateSlug, setActiveCandidateSlug] = useState<string>(
    initialData.shortlist[0]?.property.slug || initialData.ranked[0]?.property.slug || ""
  );
  const [openDrawer, setOpenDrawer] = useState<
    null | "financing" | "evidence" | "walkthrough" | "parcel" | "qa"
  >(null);
  const [whySlug, setWhySlug] = useState<string | null>(null);
  const [limitsOpen, setLimitsOpen] = useState<boolean>(false);

  // Shareable revocable link state
  const [shareLinkInfo, setShareLinkInfo] = useState<{
    id: string;
    token: string;
    shareUrl: string;
  } | null>(
    initialBriefId && initialToken
      ? {
          id: initialBriefId,
          token: initialToken,
          shareUrl: `/private/brief/${initialBriefId}?token=${initialToken}`,
        }
      : null
  );
  const [revokedNotice, setRevokedNotice] = useState<string>("");

  // Walkthrough calendar & CRM booking state
  const [slots, setSlots] = useState<WalkthroughSlot[]>([]);
  const [selectedSlotId, setSelectedSlotId] = useState<number | null>(null);
  const [visitorName, setVisitorName] = useState("");
  const [visitorPhone, setVisitorPhone] = useState("");
  const [visitorEmail, setVisitorEmail] = useState("");
  const [channelConsent, setChannelConsent] = useState(false);
  const [briefPreviewShared, setBriefPreviewShared] = useState(true);
  const [bookingMsg, setBookingMsg] = useState<string>("");
  const [bookingErr, setBookingErr] = useState<string>("");
  const [submittingBooking, setSubmittingBooking] = useState(false);

  // Manual evidence upload & Q&A state
  const [questionText, setQuestionText] = useState("");
  const [questions, setQuestions] = useState<QuestionLogItem[]>(
    initialData.questions || []
  );
  const [qaLoading, setQaLoading] = useState(false);

  const [evField, setEvField] = useState("seller_all_in_quote");
  const [evVal, setEvVal] = useState("");
  const [evDocId, setEvDocId] = useState("");
  const [evStatusMsg, setEvStatusMsg] = useState("");

  const [maxOfferMsg, setMaxOfferMsg] = useState<string>("");

  const loadSlots = useCallback(async () => {
    try {
      const res = await fetch(
        `/api/private/walkthrough${shareLinkInfo ? `?briefId=${shareLinkInfo.id}` : ""}`
      );
      if (res.ok) {
        const j = await res.json();
        setSlots(j.slots || []);
        const firstOpen = (j.slots || []).find(
          (s: WalkthroughSlot) => s.status === "open" && s.booked_count < s.capacity
        );
        if (firstOpen) setSelectedSlotId(firstOpen.id);
      }
    } catch {
      // ignore offline
    }
  }, [shareLinkInfo]);

  useEffect(() => {
    loadSlots();
  }, [loadSlots]);

  const recompute = async (opts?: { saveBrief?: boolean; solveMaxOffer?: boolean; logEvent?: string }) => {
    setRecomputing(true);
    try {
      const res = await fetch("/api/private/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          personaMode,
          goal,
          allInBudgetPaise: Math.round(budgetCr * 1e9),
          cashAvailablePaise: Math.round(cashCr * 1e9),
          emiCeilingPaise: Math.round(emiCeilingLakh * 1e7),
          holdingMonths,
          possessionDeadline,
          preferredLocation: location,
          nonNegotiables: initialData.constraints.nonNegotiables,
          exitFlexibility,
          targetXirrPct: 12.0,
          opportunityCostPct: 7.5,
          weights,
          financingMode,
          loanLtvPct,
          annualInterestPct,
          tenureMonths,
          assumedGrowthPct,
          saveBrief: opts?.saveBrief,
          solveMaxOffer: opts?.solveMaxOffer,
          logEvent: opts?.logEvent,
        }),
      });
      if (res.ok) {
        const j = await res.json();
        setData(j);
        if (j.shortlist?.[0]) {
          setActiveCandidateSlug(j.shortlist[0].property.slug);
        }
        if (j.savedBrief) {
          setShareLinkInfo(j.savedBrief);
          setRevokedNotice("");
        }
        if (j.maxOfferResult) {
          setMaxOfferMsg(
            j.maxOfferResult.maxFeasibleOfferPaise
              ? `Max Feasible Offer: ${fmtCr(j.maxOfferResult.maxFeasibleOfferPaise)} — ${j.maxOfferResult.explanation}`
              : j.maxOfferResult.explanation
          );
        }
      }
    } finally {
      setRecomputing(false);
    }
  };

  const handleBookWalkthrough = async (e: React.FormEvent, simulateOutage = false) => {
    e.preventDefault();
    setBookingErr("");
    setBookingMsg("");
    if (!channelConsent) {
      setBookingErr(
        lang === "hi"
          ? "Contact details bhejne ke liye explicit consent checkbox tick karna zaroori hai."
          : "Explicit channel consent is required before sending contact details."
      );
      return;
    }
    setSubmittingBooking(true);
    try {
      const top = primaryMatch || data.ranked[0];
      const idemKey = `wt-${shareLinkInfo?.id || "anon"}-${top?.property.slug}-${selectedSlotId || "manual"}-${visitorPhone.replace(/\D/g, "")}`;
      const res = await fetch("/api/private/walkthrough", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idempotencyKey: idemKey,
          briefId: shareLinkInfo?.id || "noida-4cr-pilot",
          slotId: simulateOutage ? null : selectedSlotId,
          propertySlug: top?.property.slug || "prateek-canary-sector-150-noida",
          unitLabel: top?.unitLabel || "4 BHK Unit",
          visitorName,
          visitorPhone,
          visitorEmail,
          channelConsent,
          briefPreviewShared,
          simulateProviderOutage: simulateOutage,
        }),
      });
      const j = await res.json();
      if (!res.ok) {
        setBookingErr(j.error || "Unable to request walkthrough.");
      } else {
        setBookingMsg(
          j.deduplicated
            ? "Existing booking reused (idempotency check prevented duplicate slot reservation)."
            : `${j.statusMessage} (CRM Ref #${j.booking?.crm_inquiry_id})`
        );
        await loadSlots();
      }
    } finally {
      setSubmittingBooking(false);
    }
  };

  const handleAskQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionText.trim()) return;
    setQaLoading(true);
    try {
      const targetId = shareLinkInfo?.id || "noida-4cr-pilot";
      const targetToken = shareLinkInfo?.token || "valera-pilot-token";
      const res = await fetch(`/api/private/brief/${targetId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "ask_question",
          token: targetToken,
          questionText,
          propertySlug: activeCandidate?.property.slug || "prateek-canary-sector-150-noida",
        }),
      });
      if (res.ok) {
        const j = await res.json();
        setQuestions((prev) => [
          {
            id: j.id,
            property_slug: activeCandidate?.property.slug || "prateek-canary-sector-150-noida",
            question_text: j.questionText,
            answer_text: j.answerText,
            citations_json: JSON.stringify(j.citations || []),
            resolution_status: j.resolutionStatus,
            owner: j.owner,
            due_date: j.dueDate,
          },
          ...prev,
        ]);
        setQuestionText("");
      }
    } finally {
      setQaLoading(false);
    }
  };

  const handleManualEvidenceUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!evVal.trim() || !activeCandidate) return;
    const targetId = shareLinkInfo?.id || "noida-4cr-pilot";
    const targetToken = shareLinkInfo?.token || "valera-pilot-token";
    const res = await fetch(`/api/private/brief/${targetId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "add_evidence",
        token: targetToken,
        entityId: activeCandidate.coverage.entityId,
        fieldName: evField,
        valueText: evVal,
        docId: evDocId || "MANUAL-DESK-DOC",
      }),
    });
    if (res.ok) {
      setEvStatusMsg("Evidence record attached & versioned for review.");
      setEvVal("");
      setEvDocId("");
    }
  };

  const handleRevokeBrief = async () => {
    if (!shareLinkInfo) return;
    const res = await fetch(`/api/private/brief/${shareLinkInfo.id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "revoke", token: shareLinkInfo.token }),
    });
    if (res.ok) {
      setRevokedNotice("Share link revoked — previous URL will now return HTTP 410.");
      setShareLinkInfo(null);
    }
  };

  const matches = data.shortlist.slice(0, 3);
  const primaryMatch = matches[0] || null;
  const activeCandidate =
    matches.find((m) => m.property.slug === activeCandidateSlug) ||
    primaryMatch ||
    data.ranked[0];

  const t = {
    eyebrow:
      lang === "hi"
        ? "LUXMI RAADHA PRIVATE BRIEF • ₹4 CR+ DECISION ENGINE (NO LOGIN GATE)"
        : "LUXMI RAADHA PRIVATE BRIEF • ₹4 CRORE+ DECISION EXPERIENCE (NO LOGIN GATE)",
    title:
      lang === "hi"
        ? "60 Second Me Sahi ₹4 Cr+ Deal Chunein — Bina Guesswork Ke"
        : "Decide a ₹4 Cr+ Property in 60 Seconds — Auditable, Downside-First",
    sub:
      lang === "hi"
        ? "Noida se shuru (sabhi anya markets explore me surakshit). Cash today, sabse bada mahine ka outflow, Month 24 break-even aur asli nuksaan ke risk ek nazar me dekhein."
        : "Starting with Noida (all other markets preserved in public Explorer). Inspect Cash Today, Peak Monthly Outflow, Month-N Break-Even Sale, and Verified vs Unresolved Risks.",
  };

  return (
    <div
      className={
        embedded
          ? "overflow-x-hidden rounded-3xl border border-[#D9B664]/35 bg-[#F6F5F1] text-[#111815] shadow-2xl"
          : "min-h-screen overflow-x-hidden bg-[#F6F5F1] text-[#111815]"
      }
    >
      <div
        className={
          embedded
            ? "mx-auto max-w-6xl px-3 py-5 sm:px-6 md:py-7"
            : "mx-auto max-w-6xl px-3 py-4 pb-24 sm:px-6 md:py-8"
        }
      >
        {/* Top Utility Bar: Language, Persona Hypothesis, Redacted Mode, Print, Link Sharing */}
        <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#111815]/12 bg-white px-3 py-2 shadow-sm">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {embedded ? (
              <Link
                href="/private"
                className="text-xs font-semibold text-[#047857] hover:underline"
              >
                Open Full Brief View →
              </Link>
            ) : (
              <Link
                href="/explore"
                className="text-xs font-semibold text-[#047857] hover:underline"
              >
                ← Public Map
              </Link>
            )}
            <span className="text-[#111815]/25">|</span>
            <div className="inline-flex rounded-lg border border-[#111815]/15 bg-[#F6F5F1] p-0.5 text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => setLang("en")}
                className={`rounded-md px-2 py-1 ${
                  lang === "en" ? "private-solid-dark bg-[#111815] text-white" : "text-[#4A5A53]"
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLang("hi")}
                className={`rounded-md px-2 py-1 ${
                  lang === "hi" ? "private-solid-dark bg-[#111815] text-white" : "text-[#4A5A53]"
                }`}
              >
                Hinglish
              </button>
            </div>
            <div className="inline-flex rounded-lg border border-[#111815]/15 bg-[#F6F5F1] p-0.5 text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => setPersonaMode("investor")}
                className={`rounded-md px-2 py-1 ${
                  personaMode === "investor"
                    ? "private-solid-dark bg-[#047857] text-white"
                    : "text-[#4A5A53]"
                }`}
              >
                Investor Test
              </button>
              <button
                type="button"
                onClick={() => setPersonaMode("owner_occupier")}
                className={`rounded-md px-2 py-1 ${
                  personaMode === "owner_occupier"
                    ? "private-solid-dark bg-[#8C6211] text-white"
                    : "text-[#4A5A53]"
                }`}
              >
                Owner Test
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <button
              type="button"
              onClick={() => setRedactedMode((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 font-semibold ${
                redactedMode
                  ? "private-solid-dark border-[#8C6211] bg-[#8C6211] text-white"
                  : "border-[#111815]/15 bg-white text-[#111815]"
              }`}
            >
              <EyeOff className="h-3.5 w-3.5" />
              {redactedMode ? "Redacted ON" : "Redact Share"}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1 rounded-lg border border-[#111815]/15 bg-white px-2 py-1 font-semibold text-[#111815] hover:bg-[#F6F5F1]"
            >
              <Printer className="h-3.5 w-3.5" />
              Print
            </button>
            <button
              type="button"
              onClick={() => recompute({ saveBrief: true, logEvent: "create_revocable_brief" })}
              className="private-solid-dark inline-flex items-center gap-1 rounded-lg bg-[#111815] px-2.5 py-1 font-semibold text-white hover:bg-[#047857]"
            >
              <Share2 className="h-3.5 w-3.5" />
              Create Link
            </button>
          </div>
        </div>

        {shareLinkInfo && !redactedMode && (
          <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#047857]/30 bg-emerald-50 px-3.5 py-2 text-xs text-emerald-950">
            <span className="truncate">
              <Lock className="mr-1 inline h-3.5 w-3.5" />
              <strong>Revocable Private Link:</strong>{" "}
              <Link href={shareLinkInfo.shareUrl} className="underline">
                {shareLinkInfo.shareUrl}
              </Link>
            </span>
            <button
              type="button"
              onClick={handleRevokeBrief}
              className="rounded-md border border-rose-700/30 bg-white px-2.5 py-1 text-[11px] font-semibold text-rose-800 hover:bg-rose-50"
            >
              Revoke Link
            </button>
          </div>
        )}
        {revokedNotice && (
          <div className="mb-4 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs text-amber-900">
            {revokedNotice}
          </div>
        )}

        {/* Compact Brief Header */}
        <header className="mb-3">
          <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#8C6211]">
            {t.eyebrow}
          </span>
          <h1 className="font-display mt-0.5 text-xl font-bold tracking-tight text-[#111815] sm:text-3xl">
            {t.title}
          </h1>
          <p className="mt-1 hidden max-w-3xl text-xs leading-relaxed text-[#4A5A53] sm:block sm:text-sm">
            {t.sub}
          </p>
        </header>

        {/* Compact Collapsible Goal & Limits Strip so 60s Match Card fits in 360px First Screen */}
        <section className="no-print mb-4 rounded-2xl border border-[#111815]/12 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="num-tabular text-xs text-[#2D3A34]">
              <strong className="text-[#111815]">Limits:</strong>{" "}
              {location} • {redactedMode ? "Redacted" : `₹${budgetCr} Cr Budget`} •{" "}
              {redactedMode ? "Redacted" : `₹${cashCr} Cr Cash`} • {holdingMonths}m
            </div>
            <button
              type="button"
              onClick={() => setLimitsOpen((o) => !o)}
              className="rounded-lg border border-[#111815]/20 bg-[#F6F5F1] px-2.5 py-1 text-[11px] font-bold text-[#111815]"
            >
              {limitsOpen
                ? "Hide Goal & Limits"
                : lang === "hi"
                  ? "Goal & Limits Badlein"
                  : "Edit Goal & Limits"}
            </button>
          </div>

          {limitsOpen && (
            <div className="mt-3 border-t border-[#111815]/10 pt-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#52625B]">
                    {lang === "hi"
                      ? "Step 1: Apna Goal aur Editable Limits Chunein"
                      : "Step 1: Choose Priority & Edit Your Constraints (Pre-Tax Assumptions Transparent)"}
                  </span>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {(
                      [
                        ["growth", "Growth"],
                        ["income", "Income"],
                        ["luxury_living", "Luxury Living"],
                        ["combination", "Combination"],
                      ] as const
                    ).map(([gKey, gLabel]) => (
                      <button
                        key={gKey}
                        type="button"
                        onClick={() => setGoal(gKey)}
                        className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                          goal === gKey
                            ? "private-solid-dark bg-[#111815] text-white"
                            : "border border-[#111815]/15 bg-[#F6F5F1] text-[#3A4741]"
                        }`}
                      >
                        {gLabel}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={recomputing}
                  onClick={() => recompute({ logEvent: "recompute_constraints" })}
                  className="private-solid-dark rounded-xl bg-[#047857] px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#036045] disabled:opacity-60"
                >
                  {recomputing
                    ? "Calculating Paise Ledger..."
                    : lang === "hi"
                      ? "Constraints Update Karein"
                      : "Update Brief & Ledger"}
                </button>
              </div>

              <div className="num-tabular mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
                <label className="text-[11px]">
                  <span className="block font-semibold text-[#52625B]">All-in Budget (Cr)</span>
                  <input
                    type="number"
                    step="0.25"
                    min={1}
                    value={redactedMode ? 0 : budgetCr}
                    disabled={redactedMode}
                    onChange={(e) => setBudgetCr(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-[#111815]/15 bg-[#F9F8F5] px-2.5 py-1.5 font-semibold text-[#111815]"
                  />
                </label>
                <label className="text-[11px]">
                  <span className="block font-semibold text-[#52625B]">Cash Available (Cr)</span>
                  <input
                    type="number"
                    step="0.1"
                    min={0.5}
                    value={redactedMode ? 0 : cashCr}
                    disabled={redactedMode}
                    onChange={(e) => setCashCr(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-[#111815]/15 bg-[#F9F8F5] px-2.5 py-1.5 font-semibold text-[#111815]"
                  />
                </label>
                <label className="text-[11px]">
                  <span className="block font-semibold text-[#52625B]">EMI Ceiling (₹ Lakh)</span>
                  <input
                    type="number"
                    step="0.1"
                    min={0}
                    value={redactedMode ? 0 : emiCeilingLakh}
                    disabled={redactedMode}
                    onChange={(e) => setEmiCeilingLakh(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-[#111815]/15 bg-[#F9F8F5] px-2.5 py-1.5 font-semibold text-[#111815]"
                  />
                </label>
                <label className="text-[11px]">
                  <span className="block font-semibold text-[#52625B]">Holding Period</span>
                  <select
                    value={holdingMonths}
                    onChange={(e) => setHoldingMonths(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-[#111815]/15 bg-[#F9F8F5] px-2 py-1.5 font-semibold text-[#111815]"
                  >
                    <option value={24}>24 Months (2Y)</option>
                    <option value={36}>36 Months (3Y)</option>
                    <option value={60}>60 Months (5Y)</option>
                  </select>
                </label>
                <label className="text-[11px]">
                  <span className="block font-semibold text-[#52625B]">Location / Corridor</span>
                  <select
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#111815]/15 bg-[#F9F8F5] px-2 py-1.5 font-semibold text-[#111815]"
                  >
                    <option value="Noida">Noida (Sec 150/128/145)</option>
                    <option value="Gurugram">Gurugram (GCE/Dwarka)</option>
                    <option value="All">All Corridors</option>
                  </select>
                </label>
                <label className="text-[11px]">
                  <span className="block font-semibold text-[#52625B]">Possession Limit</span>
                  <select
                    value={possessionDeadline}
                    onChange={(e) => setPossessionDeadline(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#111815]/15 bg-[#F9F8F5] px-2 py-1.5 font-semibold text-[#111815]"
                  >
                    <option value="2027-12-31">By Dec 2027</option>
                    <option value="2028-12-31">By Dec 2028</option>
                    <option value="2030-12-31">By Dec 2030</option>
                    <option value="flexible">Flexible</option>
                  </select>
                </label>
                <label className="text-[11px]">
                  <span className="block font-semibold text-[#52625B]">Exit Flexibility</span>
                  <select
                    value={exitFlexibility}
                    onChange={(e) =>
                      setExitFlexibility(
                        e.target.value as PrivateBuyerConstraints["exitFlexibility"]
                      )
                    }
                    className="mt-1 w-full rounded-lg border border-[#111815]/15 bg-[#F9F8F5] px-2 py-1.5 font-semibold text-[#111815]"
                  >
                    <option value="liquid_resale_needed">Liquid Resale Needed</option>
                    <option value="can_hold_5y_plus">Can Hold 5Y+</option>
                    <option value="end_use_primary">Primary End-Use</option>
                  </select>
                </label>
              </div>
            </div>
          )}
        </section>

        {/* FIRST SCREEN: 0 to 3 Matches matching exact 60-second Phone-First Wireframe */}
        <section aria-label="60-second decision matches" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#111815] sm:text-lg">
              {matches.length === 0
                ? "0 Matches Fit Your Hard Constraints"
                : `${matches.length} Qualified ${matches.length === 1 ? "Match" : "Matches"} (0–3 Shortlist)`}
            </h2>
            <div className="flex items-center gap-3 text-xs">
              <Link
                href="/private/compare"
                className="font-semibold text-[#047857] hover:underline"
              >
                Compare Side-by-Side →
              </Link>
            </div>
          </div>

          {matches.length === 0 ? (
            <div className="rounded-2xl border border-rose-300 bg-white p-6 text-sm">
              <p className="font-bold text-rose-900">
                No match meets all hard constraints simultaneously.
              </p>
              <p className="mt-1 text-xs text-[#4A5A53]">
                {data.passed.length} candidates were disqualified below. Relax your cash today, EMI ceiling, or possession deadline—or run the Max Feasible Offer solver.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {matches.map((cand) => {
                const isSelected = activeCandidate?.property.slug === cand.property.slug;
                const verdictColor =
                  cand.verdict === "Shortlist"
                    ? "private-solid-dark bg-[#047857] text-white"
                    : cand.verdict === "Investigate"
                      ? "private-solid-dark bg-[#8C6211] text-white"
                      : "private-solid-dark bg-rose-700 text-white";

                return (
                  <article
                    key={cand.property.slug}
                    onClick={() => setActiveCandidateSlug(cand.property.slug)}
                    className={`cursor-pointer rounded-2xl border bg-white p-4 shadow-sm transition sm:p-6 ${
                      isSelected
                        ? "border-[#047857] ring-2 ring-[#047857]/20"
                        : "border-[#111815]/12 hover:border-[#111815]/30"
                    }`}
                  >
                    {/* Line 1: [Project • phase • exact unit] [Checked date] */}
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-bold text-[#111815] sm:text-base">
                          {cand.property.title.split("—")[0].trim()} •{" "}
                          <span className="font-medium text-[#4A5A53]">
                            {cand.coverage.phaseLabel}
                          </span>{" "}
                          • <span className="text-[#047857]">{cand.unitLabel}</span>
                        </h3>
                        <p className="text-[11px] text-[#52625B]">
                          {cand.coverage.legalDeveloper} • {cand.coverage.registrationId.split("•")[0].trim()}
                        </p>
                      </div>
                      <span className="num-tabular shrink-0 rounded-md border border-[#111815]/12 bg-[#F6F5F1] px-2 py-0.5 text-[10px] font-semibold text-[#4A5A53]">
                        Checked {cand.coverage.sourceDate}
                      </span>
                    </div>

                    {/* Line 2: [Shortlist / Investigate / Pass] [Why] */}
                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      <span className={`rounded-full px-3 py-0.5 text-xs font-bold ${verdictColor}`}>
                        {cand.verdict}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setWhySlug(whySlug === cand.property.slug ? null : cand.property.slug);
                        }}
                        className="rounded-full border border-[#111815]/20 px-2.5 py-0.5 text-[11px] font-semibold text-[#111815] hover:bg-[#F6F5F1]"
                      >
                        Why?
                      </button>
                      <span className="num-tabular text-[11px] text-[#52625B]">
                        EMI: <strong>{fmtRs(cand.finance.firstMonthEmiPaise)}/mo</strong> • Score{" "}
                        <strong>{cand.weightedScore}/100</strong>
                      </span>
                    </div>

                    {whySlug === cand.property.slug && (
                      <ul className="mt-2.5 space-y-1 rounded-xl border border-[#111815]/10 bg-[#F9F8F5] p-3 text-xs text-[#2D3A34]">
                        {(lang === "hi" ? cand.verdictReasonsHi : cand.verdictReasonsEn).map(
                          (reason) => (
                            <li key={reason}>• {reason}</li>
                          )
                        )}
                      </ul>
                    )}

                    {/* Lines 3 & 4: Core 60-Second Quantitative Grid */}
                    <div className="num-tabular mt-3.5 grid grid-cols-2 gap-3 rounded-xl border border-[#111815]/10 bg-[#F9F8F5] p-3 sm:grid-cols-4">
                      <div>
                        <span className="block text-[10px] font-semibold uppercase text-[#52625B]">
                          Cash today
                        </span>
                        <span className="text-base font-bold text-[#111815]">
                          {fmtCr(cand.finance.exitSummary.cashTodayPaise)}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] font-semibold uppercase text-[#52625B]">
                          Peak monthly outflow
                        </span>
                        <span className="text-base font-bold text-[#111815]">
                          {fmtRs(cand.finance.exitSummary.peakMonthlyOutflowPaise)}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] font-semibold uppercase text-[#52625B]">
                          Month {holdingMonths} break-even sale
                        </span>
                        <span className="text-base font-bold text-[#047857]">
                          {fmtCr(cand.finance.breakEven.leveredBreakEvenSalePaise)}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] font-semibold uppercase text-[#52625B]">
                          Required annual growth
                        </span>
                        <span className="text-base font-bold text-[#8C6211]">
                          {cand.finance.breakEven.requiredAnnualPriceGrowthPct}%
                        </span>
                      </div>
                    </div>

                    {/* Line 5: Main downside */}
                    <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-700/20 bg-amber-50/70 px-3 py-2 text-xs text-amber-950">
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-800" />
                      <div>
                        <strong>Main downside:</strong>{" "}
                        {lang === "hi" ? cand.mainDownsideHi : cand.mainDownsideEn}
                      </div>
                    </div>

                    {/* Line 6: 3 Core Actions */}
                    <div className="no-print mt-3.5 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveCandidateSlug(cand.property.slug);
                          setOpenDrawer("financing");
                        }}
                        className="rounded-lg border border-[#111815]/20 bg-white px-3 py-1.5 text-xs font-semibold text-[#111815] hover:bg-[#F6F5F1]"
                      >
                        Change financing
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveCandidateSlug(cand.property.slug);
                          setOpenDrawer("evidence");
                        }}
                        className="rounded-lg border border-[#111815]/20 bg-white px-3 py-1.5 text-xs font-semibold text-[#111815] hover:bg-[#F6F5F1]"
                      >
                        See evidence
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveCandidateSlug(cand.property.slug);
                          setOpenDrawer("walkthrough");
                        }}
                        className="private-solid-dark rounded-lg bg-[#047857] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#036045]"
                      >
                        Request live walkthrough
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveCandidateSlug(cand.property.slug);
                          setOpenDrawer("parcel");
                        }}
                        className="rounded-lg border border-[#047857]/30 bg-[#047857]/8 px-3 py-1.5 text-xs font-semibold text-[#047857]"
                      >
                        Parcel &amp; Lazy 3D
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveCandidateSlug(cand.property.slug);
                          setOpenDrawer("qa");
                        }}
                        className="rounded-lg border border-[#8C6211]/35 bg-[#8C6211]/8 px-3 py-1.5 text-xs font-semibold text-[#8C6211]"
                      >
                        Ask Q&amp;A / Log
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Action Drawer Panel (Financing / Evidence / Walkthrough / Parcel / Q&A) */}
        {openDrawer && activeCandidate && (
          <section className="no-print mt-6 rounded-2xl border border-[#047857]/40 bg-white p-4 shadow-md sm:p-6">
            <div className="mb-4 flex items-center justify-between border-b border-[#111815]/10 pb-3">
              <h3 className="text-sm font-bold text-[#111815] sm:text-base">
                {openDrawer === "financing" && "Financing & Sensitivity Workbench"}
                {openDrawer === "evidence" &&
                  `Evidence Audit, Line Items & Coverage Register (${data.coverageSummary?.total || 40} Projects)`}
                {openDrawer === "walkthrough" &&
                  "Request Live Walkthrough (Exact Unit & Rep Availability)"}
                {openDrawer === "parcel" && "Geospatial Parcel Verification & Lazy 3D"}
                {openDrawer === "qa" && "Evidence-Grounded Q&A & Unresolved Question Log"}
              </h3>
              <button
                type="button"
                onClick={() => setOpenDrawer(null)}
                className="rounded-lg border border-[#111815]/15 px-2.5 py-1 text-xs font-semibold"
              >
                Close
              </button>
            </div>

            {openDrawer === "financing" && (
              <div className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-5">
                  <label className="text-xs">
                    <span className="block font-semibold text-[#52625B]">Plan Mode</span>
                    <select
                      value={financingMode}
                      onChange={(e) =>
                        setFinancingMode(
                          e.target.value as "buyer_loan" | "all_cash" | "staged_plan"
                        )
                      }
                      className="mt-1 w-full rounded-lg border border-[#111815]/15 bg-[#F9F8F5] px-2.5 py-2"
                    >
                      <option value="buyer_loan">Buyer Bank Loan</option>
                      <option value="all_cash">All Cash (Zero Debt)</option>
                      <option value="staged_plan">Staged Construction Plan</option>
                    </select>
                  </label>
                  <label className="text-xs">
                    <span className="block font-semibold text-[#52625B]">Loan LTV (%)</span>
                    <input
                      type="number"
                      min={0}
                      max={85}
                      value={financingMode === "all_cash" ? 0 : loanLtvPct}
                      disabled={financingMode === "all_cash"}
                      onChange={(e) => setLoanLtvPct(Number(e.target.value))}
                      className="mt-1 w-full rounded-lg border border-[#111815]/15 bg-[#F9F8F5] px-2.5 py-2"
                    />
                  </label>
                  <label className="text-xs">
                    <span className="block font-semibold text-[#52625B]">Interest Rate (% p.a.)</span>
                    <input
                      type="number"
                      step="0.1"
                      min={0}
                      max={18}
                      value={annualInterestPct}
                      onChange={(e) => setAnnualInterestPct(Number(e.target.value))}
                      className="mt-1 w-full rounded-lg border border-[#111815]/15 bg-[#F9F8F5] px-2.5 py-2"
                    />
                  </label>
                  <label className="text-xs">
                    <span className="block font-semibold text-[#52625B]">Tenure (Months)</span>
                    <input
                      type="number"
                      step={12}
                      min={12}
                      max={360}
                      value={tenureMonths}
                      onChange={(e) => setTenureMonths(Number(e.target.value))}
                      className="mt-1 w-full rounded-lg border border-[#111815]/15 bg-[#F9F8F5] px-2.5 py-2"
                    />
                  </label>
                  <label className="text-xs">
                    <span className="block font-semibold text-[#52625B]">
                      Exit Price Sensitivity (% p.a.)
                    </span>
                    <input
                      type="number"
                      step="1"
                      min={-15}
                      max={20}
                      value={assumedGrowthPct}
                      onChange={(e) => setAssumedGrowthPct(Number(e.target.value))}
                      className="mt-1 w-full rounded-lg border border-[#111815]/15 bg-[#F9F8F5] px-2.5 py-2"
                    />
                  </label>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => recompute({ logEvent: "change_financing" })}
                    className="rounded-xl bg-[#047857] px-4 py-2 text-xs font-bold text-white"
                  >
                    Recalculate Schedule &amp; XIRR
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      recompute({ solveMaxOffer: true, logEvent: "solve_max_offer" })
                    }
                    className="rounded-xl border border-[#8C6211]/40 bg-[#FEF9EC] px-4 py-2 text-xs font-bold text-[#8C6211]"
                  >
                    Solve Max Feasible Offer Under My Ceilings
                  </button>
                </div>

                {maxOfferMsg && (
                  <div className="rounded-xl border border-[#047857]/30 bg-emerald-50 p-3 text-xs text-emerald-950">
                    {maxOfferMsg}
                  </div>
                )}

                <p className="text-[11px] text-[#52625B]">
                  <strong>RBI Reset &amp; Lender Caveat:</strong> Quoted interest rates require dated bank sanction letter / Key Fact Statement (KFS). Floating resets allow EMI/tenure adjustment per RBI Jan 2025 FAQ &amp; Sep 2025 directions. Loan approval is never implied.
                </p>
              </div>
            )}

            {openDrawer === "evidence" && (
              <div className="space-y-4">
                {data.coverageSummary && (
                  <div className="num-tabular grid grid-cols-2 gap-3 rounded-xl border border-[#111815]/12 bg-[#F9F8F5] p-3 text-xs sm:grid-cols-4">
                    <div>
                      <span className="text-[#52625B]">Total Manifest:</span>{" "}
                      <strong>{data.coverageSummary.total}</strong>
                    </div>
                    <div className="text-[#047857]">
                      Reviewed: <strong>{data.coverageSummary.reviewed}</strong>
                    </div>
                    <div className="text-[#8C6211]">
                      Pending: <strong>{data.coverageSummary.pending}</strong>
                    </div>
                    <div className="text-rose-700">
                      Blocked: <strong>{data.coverageSummary.blocked}</strong>
                    </div>
                  </div>
                )}

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[11px]">
                    <thead>
                      <tr className="border-b border-[#111815]/10 text-[10px] uppercase text-[#52625B]">
                        <th className="py-2 pr-2">Claim Type</th>
                        <th className="py-2 pr-2">Field</th>
                        <th className="py-2 pr-2">Observed Value</th>
                        <th className="py-2 pr-2">Publisher &amp; Dates</th>
                        <th className="py-2">Status / Conflict</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#111815]/10">
                      {data.claims.map((cl) => (
                        <tr key={cl.id}>
                          <td className="py-2 pr-2 font-semibold">{cl.claimType}</td>
                          <td className="py-2 pr-2">{cl.fieldName}</td>
                          <td className="py-2 pr-2 max-w-sm">{cl.valueText}</td>
                          <td className="py-2 pr-2">
                            {cl.publisher} ({cl.observationDate})
                          </td>
                          <td className="py-2 font-semibold">
                            {cl.status} {cl.conflictsText ? `• ${cl.conflictsText}` : ""}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Manual Evidence Upload Fallback */}
                <form
                  onSubmit={handleManualEvidenceUpload}
                  className="grid gap-2 rounded-xl border border-[#111815]/12 bg-[#F9F8F5] p-3 sm:grid-cols-4"
                >
                  <div className="sm:col-span-4 flex items-center gap-1.5 text-xs font-bold text-[#111815]">
                    <Upload className="h-3.5 w-3.5 text-[#047857]" />
                    Manual Evidence Upload (for Builder Quotes, RERA Orders or CPCB CSVs)
                  </div>
                  <input
                    value={evField}
                    onChange={(e) => setEvField(e.target.value)}
                    placeholder="Field name (e.g. unit_quote)"
                    className="rounded-lg border border-[#111815]/15 bg-white px-2.5 py-1.5 text-xs"
                  />
                  <input
                    value={evDocId}
                    onChange={(e) => setEvDocId(e.target.value)}
                    placeholder="Document ID / Ref"
                    className="rounded-lg border border-[#111815]/15 bg-white px-2.5 py-1.5 text-xs"
                  />
                  <input
                    value={evVal}
                    onChange={(e) => setEvVal(e.target.value)}
                    placeholder="Observed quote / verified value"
                    className="rounded-lg border border-[#111815]/15 bg-white px-2.5 py-1.5 text-xs"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-[#111815] px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    Attach Evidence
                  </button>
                  {evStatusMsg && (
                    <p className="sm:col-span-4 text-xs font-semibold text-[#047857]">
                      {evStatusMsg}
                    </p>
                  )}
                </form>
              </div>
            )}

            {openDrawer === "walkthrough" && (
              <div className="grid gap-5 lg:grid-cols-12">
                <div className="space-y-3 lg:col-span-6">
                  <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#52625B]">
                    <CalendarClock className="h-3.5 w-3.5 text-[#047857]" />
                    Live Calendar Availability (Asia/Kolkata • Pending Until Confirmed)
                  </h4>
                  <div className="space-y-2">
                    {slots.map((s) => {
                      const available = s.status === "open" && s.booked_count < s.capacity;
                      return (
                        <label
                          key={s.id}
                          className={`flex cursor-pointer items-start justify-between gap-2 rounded-xl border p-3 text-xs ${
                            selectedSlotId === s.id
                              ? "border-[#047857] bg-emerald-50"
                              : "border-[#111815]/12 bg-[#F9F8F5]"
                          } ${!available ? "opacity-55" : ""}`}
                        >
                          <div className="flex items-start gap-2">
                            <input
                              type="radio"
                              name="wt-slot"
                              disabled={!available}
                              checked={selectedSlotId === s.id}
                              onChange={() => setSelectedSlotId(s.id)}
                              className="mt-1 accent-[#047857]"
                            />
                            <div>
                              <p className="font-bold text-[#111815]">
                                {s.rep_name} — {s.rep_role}
                              </p>
                              <p className="text-[11px] text-[#4A5A53]">
                                {s.affiliation} • Languages: {s.languages}
                              </p>
                              <p className="num-tabular mt-0.5 text-[11px] font-semibold text-[#047857]">
                                {new Date(s.slot_iso).toLocaleString("en-IN", {
                                  dateStyle: "medium",
                                  timeStyle: "short",
                                  timeZone: "Asia/Kolkata",
                                })}{" "}
                                IST ({s.city})
                              </p>
                            </div>
                          </div>
                          <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold">
                            {available ? `${s.capacity - s.booked_count} left` : "Full"}
                          </span>
                        </label>
                      );
                    })}
                  </div>

                  {/* Required Live Walkthrough Agenda */}
                  <div className="rounded-xl border border-[#111815]/10 bg-[#F9F8F5] p-3 text-[11px] text-[#3A4741]">
                    <strong>Live Walkthrough Agenda:</strong> Confirm exact unit ID &amp; inspection date; inspect entrance, lift ratio, actual view, road noise, finishes &amp; defects; review itemized developer quote (club/PLC/IFMS); verify RERA/title documents before token payment.
                  </div>

                  {/* VALERA Role, Fees, Referral Compensation & Conflicts */}
                  <div className="rounded-xl border border-[#8C6211]/30 bg-[#FEF9EC] p-3 text-[11px] text-[#5C410C]">
                    <strong>Luxmi Raadha Disclosure (Role, Fees &amp; Conflicts):</strong> Luxmi Raadha &amp; Sons Infra Private Limited operates as a private real estate advisory &amp; underwriting desk. Where Luxmi Raadha receives channel partner/developer brokerage (typically 1%–2% on primary allotments) or referral compensation, commissions are excluded from scoring and disclosed prior to booking. Verify independent title via your own advocate.
                  </div>
                </div>

                <form
                  onSubmit={(e) => handleBookWalkthrough(e, false)}
                  className="space-y-3 rounded-xl border border-[#111815]/12 bg-[#F9F8F5] p-4 lg:col-span-6"
                >
                  <p className="text-xs font-bold text-[#111815]">
                    Share Preview &amp; Request Walkthrough ({activeCandidate.unitLabel})
                  </p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <input
                      required
                      value={visitorName}
                      onChange={(e) => setVisitorName(e.target.value)}
                      placeholder="Full Name *"
                      className="rounded-lg border border-[#111815]/15 bg-white px-3 py-2 text-xs"
                    />
                    <input
                      required
                      value={visitorPhone}
                      onChange={(e) => setVisitorPhone(e.target.value)}
                      placeholder="Phone / WhatsApp *"
                      className="rounded-lg border border-[#111815]/15 bg-white px-3 py-2 text-xs"
                    />
                  </div>
                  <input
                    required
                    type="email"
                    value={visitorEmail}
                    onChange={(e) => setVisitorEmail(e.target.value)}
                    placeholder="Email Address *"
                    className="w-full rounded-lg border border-[#111815]/15 bg-white px-3 py-2 text-xs"
                  />

                  <label className="flex items-start gap-2 text-[11px] text-[#2D3A34]">
                    <input
                      type="checkbox"
                      checked={briefPreviewShared}
                      onChange={(e) => setBriefPreviewShared(e.target.checked)}
                      className="mt-0.5 accent-[#047857]"
                    />
                    <span>
                      Share preview of my selected unit ({activeCandidate.unitLabel}), financing assumptions ({financingMode}), and open questions with the assigned rep.
                    </span>
                  </label>

                  <label className="flex items-start gap-2 text-[11px] font-semibold text-[#111815]">
                    <input
                      type="checkbox"
                      checked={channelConsent}
                      onChange={(e) => setChannelConsent(e.target.checked)}
                      className="mt-0.5 accent-[#047857]"
                    />
                    <span>
                      Explicit Consent: I authorize Luxmi Raadha &amp; Sons Infra Private Limited (sandbox/staging CRM) to contact me via Phone/Email strictly for this walkthrough request.
                    </span>
                  </label>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="submit"
                      disabled={submittingBooking}
                      className="rounded-xl bg-[#047857] px-4 py-2 text-xs font-bold text-white disabled:opacity-60"
                    >
                      {submittingBooking ? "Submitting..." : "Confirm Walkthrough Request"}
                    </button>
                    <button
                      type="button"
                      onClick={(e) => handleBookWalkthrough(e, true)}
                      className="rounded-xl border border-[#111815]/20 bg-white px-3 py-2 text-xs font-semibold text-[#111815]"
                    >
                      Manual Fallback Request
                    </button>
                  </div>

                  {bookingErr && (
                    <div className="rounded-lg border border-rose-300 bg-rose-50 p-2.5 text-xs text-rose-800">
                      {bookingErr}
                    </div>
                  )}
                  {bookingMsg && (
                    <div className="rounded-lg border border-emerald-300 bg-emerald-50 p-2.5 text-xs text-emerald-900">
                      <CheckCircle2 className="mr-1 inline h-3.5 w-3.5" />
                      {bookingMsg}
                    </div>
                  )}
                </form>
              </div>
            )}

            {openDrawer === "parcel" && <PrivateParcelModal candidate={activeCandidate} />}

            {openDrawer === "qa" && (
              <div className="space-y-4">
                <form onSubmit={handleAskQuestion} className="flex flex-wrap gap-2">
                  <input
                    value={questionText}
                    onChange={(e) => setQuestionText(e.target.value)}
                    placeholder="Ask about RERA timeline, UP stamp duty, RBI rate reset, Sports City registry, or AQI..."
                    className="flex-1 rounded-xl border border-[#111815]/15 bg-[#F9F8F5] px-3 py-2 text-xs"
                  />
                  <button
                    type="submit"
                    disabled={qaLoading}
                    className="rounded-xl bg-[#111815] px-4 py-2 text-xs font-bold text-white"
                  >
                    {qaLoading ? "Checking Evidence..." : "Check Evidence"}
                  </button>
                </form>

                <div className="space-y-2">
                  {questions.length === 0 ? (
                    <p className="text-xs text-[#52625B]">
                      No questions logged yet. Unresolved unit questions are saved with an owner &amp; 48h due date.
                    </p>
                  ) : (
                    questions.map((q) => (
                      <div
                        key={q.id}
                        className="rounded-xl border border-[#111815]/12 bg-[#F9F8F5] p-3 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-[#111815]">
                            <HelpCircle className="mr-1 inline h-3.5 w-3.5 text-[#8C6211]" />
                            {q.question_text}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                              q.resolution_status === "answered"
                                ? "bg-emerald-100 text-emerald-900"
                                : "bg-amber-100 text-amber-900"
                            }`}
                          >
                            {q.resolution_status}
                          </span>
                        </div>
                        <p className="mt-1.5 text-[#3A4741]">{q.answer_text}</p>
                        <p className="mt-1 text-[10px] text-[#52625B]">
                          Owner: {q.owner} • Target Due: {q.due_date || "Walkthrough"}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </section>
        )}

        {/* BELOW FIRST FOLD: Net Proceeds, Profit, Strongest Alternative, Reasons to Pass, Outstanding Docs, Weight Sensitivity */}
        {activeCandidate && (
          <section className="mt-8 space-y-6">
            <div className="grid gap-5 lg:grid-cols-12">
              {/* Ledger Outcomes & Outstanding Docs */}
              <div className="min-w-0 rounded-2xl border border-[#111815]/12 bg-white p-5 lg:col-span-7">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#047857]">
                  Detailed Auditable Outcomes — {activeCandidate.property.title}
                </span>
                <div className="num-tabular mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-xl bg-[#F6F5F1] p-3">
                    <span className="block text-[10px] text-[#52625B]">Net Sale Proceeds</span>
                    <strong className="text-sm text-[#111815]">
                      {fmtCr(activeCandidate.finance.exitSummary.netSaleProceedsPaise)}
                    </strong>
                  </div>
                  <div className="rounded-xl bg-[#F6F5F1] p-3">
                    <span className="block text-[10px] text-[#52625B]">
                      Net Profit ({activeCandidate.finance.exitSummary.isPreTax ? "Pre-Tax" : "Post-Tax"})
                    </span>
                    <strong
                      className={`text-sm ${
                        activeCandidate.finance.exitSummary.netProfitPaise >= 0
                          ? "text-[#047857]"
                          : "text-rose-700"
                      }`}
                    >
                      {fmtRs(activeCandidate.finance.exitSummary.netProfitPaise)}
                    </strong>
                  </div>
                  <div className="rounded-xl bg-[#F6F5F1] p-3">
                    <span className="block text-[10px] text-[#52625B]">Dated XIRR</span>
                    <strong className="text-sm text-[#111815]">
                      {activeCandidate.finance.exitSummary.xirrPct !== null
                        ? `${activeCandidate.finance.exitSummary.xirrPct}% p.a.`
                        : "N/A (see note)"}
                    </strong>
                  </div>
                  <div className="rounded-xl bg-[#F6F5F1] p-3">
                    <span className="block text-[10px] text-[#52625B]">Equity Multiple</span>
                    <strong className="text-sm text-[#8C6211]">
                      {activeCandidate.finance.exitSummary.equityMultiple}x
                    </strong>
                  </div>
                </div>

                {/* All-Cash vs Levered & Line-Item Cost Separation */}
                <div className="mt-4 rounded-xl border border-[#111815]/10 bg-[#F9F8F5] p-3.5 text-xs">
                  <p className="font-bold text-[#111815]">
                    Unlevered vs Levered Check &amp; All-In Cost Breakdown
                  </p>
                  <p className="mt-1 text-[11px] text-[#4A5A53]">
                    Agreement: <strong>{fmtCr(activeCandidate.costs.agreementPricePaise)}</strong> • Club/Parking Placeholder: <strong>{fmtRs(activeCandidate.costs.parkingAndClubPaise)}</strong> • Stamp Duty ({activeCandidate.costs.stampDutyPct}%) + Reg ({activeCandidate.costs.registrationPct}%) + GST ({activeCandidate.costs.gstPct}%) • Refundable Deposit (not a cost): <strong>{fmtRs(activeCandidate.costs.maintenanceDepositPaise)}</strong> • All-Cash Break-Even: <strong>{fmtCr(activeCandidate.finance.breakEven.allCashBreakEvenSalePaise)}</strong>
                  </p>
                </div>

                {/* Outstanding Documents & What Flips Verdict */}
                <div className="mt-4 grid gap-3 sm:grid-cols-2 text-xs">
                  <div className="rounded-xl border border-[#111815]/10 p-3">
                    <h4 className="flex items-center gap-1.5 font-bold text-[#111815]">
                      <FileText className="h-3.5 w-3.5 text-[#8C6211]" />
                      Outstanding Documents
                    </h4>
                    <ul className="mt-2 space-y-1 text-[11px] text-[#4A5A53]">
                      {activeCandidate.missingEvidence.map((doc) => (
                        <li key={doc}>• {doc}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-xl border border-[#111815]/10 p-3">
                    <h4 className="flex items-center gap-1.5 font-bold text-[#111815]">
                      <FileCheck2 className="h-3.5 w-3.5 text-[#047857]" />
                      What Would Change Recommendation
                    </h4>
                    <ul className="mt-2 space-y-1 text-[11px] text-[#4A5A53]">
                      {activeCandidate.whatFlipsVerdict.map((fl) => (
                        <li key={fl}>• {fl}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Strongest Alternative, Reasons to Pass & Weight Sensitivity */}
              <div className="min-w-0 space-y-4 lg:col-span-5">
                {data.strongestAlternative && (
                  <div className="rounded-2xl border border-[#111815]/12 bg-white p-4 text-xs">
                    <span className="text-[10px] font-bold uppercase text-[#8C6211]">
                      Strongest Alternative
                    </span>
                    <p className="mt-1 font-bold text-[#111815]">
                      {data.strongestAlternative.property.title} ({data.strongestAlternative.verdict})
                    </p>
                    <p className="num-tabular mt-1 text-[#4A5A53]">
                      Cash Today: {fmtCr(data.strongestAlternative.finance.exitSummary.cashTodayPaise)} • Break-Even: {fmtCr(data.strongestAlternative.finance.breakEven.leveredBreakEvenSalePaise)}
                    </p>
                  </div>
                )}

                <div className="rounded-2xl border border-[#111815]/12 bg-white p-4 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 font-bold text-[#111815]">
                      <Sliders className="h-3.5 w-3.5 text-[#047857]" />
                      Weight Sensitivity (Auto-Normalized to 1.0)
                    </span>
                    <button
                      type="button"
                      onClick={() => recompute({ logEvent: "weight_sensitivity" })}
                      className="font-semibold text-[#047857] hover:underline"
                    >
                      Apply Weights
                    </button>
                  </div>
                  <div className="mt-2.5 grid grid-cols-2 gap-2 text-[11px]">
                    {(
                      [
                        ["downsideProtection", "Downside Safety"],
                        ["liquidity", "Exit Liquidity"],
                        ["income", "Rental Yield"],
                        ["entryValue", "Entry Discount"],
                        ["locationCommute", "Location Fit"],
                      ] as const
                    ).map(([k, lbl]) => (
                      <label key={k} className="flex items-center justify-between gap-2">
                        <span className="text-[#4A5A53]">{lbl}</span>
                        <input
                          type="number"
                          step="0.05"
                          min={0}
                          max={1}
                          value={weights[k]}
                          onChange={(e) =>
                            setWeights((w) => ({ ...w, [k]: Number(e.target.value) }))
                          }
                          className="num-tabular w-14 rounded border border-[#111815]/15 px-1.5 py-0.5 text-right font-semibold"
                        />
                      </label>
                    ))}
                  </div>
                </div>

                {/* Reasons to Pass */}
                <div className="rounded-2xl border border-[#111815]/12 bg-white p-4 text-xs">
                  <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-rose-800">
                    <ShieldAlert className="h-3.5 w-3.5" />
                    Disqualified / Pass Alternatives ({data.passed.length})
                  </span>
                  <div className="mt-2 max-h-44 space-y-2 overflow-y-auto pr-1">
                    {data.passed.slice(0, 8).map((p) => (
                      <div
                        key={p.property.slug}
                        className="rounded-lg border border-rose-200 bg-rose-50/60 p-2 text-[11px]"
                      >
                        <strong className="text-[#111815]">
                          {p.property.title.split("—")[0].trim()}
                        </strong>{" "}
                        <span className="text-rose-900">
                          — {p.disqualifyingReasons[0]}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* All 6 Auditable Responsive Charts */}
            <PrivateCharts
              candidate={activeCandidate}
              comparableCandidates={[...matches, ...data.passed.slice(0, 3)]}
              financingMode={financingMode}
              loanLtvPct={loanLtvPct}
              annualInterestPct={annualInterestPct}
              tenureMonths={tenureMonths}
              assumedGrowthPct={assumedGrowthPct}
              lang={lang}
            />
          </section>
        )}
      </div>
    </div>
  );
}
