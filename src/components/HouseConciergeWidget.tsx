"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Loader2, MessageSquare, ShieldCheck, Sparkles, X } from "lucide-react";
import type { ConciergeResponse } from "@/lib/matchEngine";

const SAMPLE_PROMPTS = [
  "I have ₹50 lakh and want peaceful land near Delhi",
  "I want farmland suitable for an orchard",
  "I want property near Rishikesh for retirement",
  "Compare Jewar and Noida for 5-year holding",
  "Can an NRI buy farmland in India?",
];

export function HouseConciergeWidget() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [reply, setReply] = useState<ConciergeResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function askConcierge(text: string) {
    const q = text.trim();
    if (!q) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/concierge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: q }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to respond right now.");
      } else {
        setReply(data as ConciergeResponse);
      }
    } catch {
      setError("Network error connecting to The House Concierge.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="no-print fixed right-4 bottom-4 z-[950]">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open The House Concierge"
          className="inline-flex items-center gap-2 rounded-full border border-[#C5A373]/60 bg-[#172820] px-4 py-2.5 text-xs font-semibold text-[#FCFAF6] shadow-2xl transition hover:bg-[#21362c]"
        >
          <Sparkles className="h-4 w-4 text-[#E2C188]" />
          <span>The House Concierge</span>
        </button>
      ) : (
        <div
          role="dialog"
          aria-label="The House Concierge"
          className="flex max-h-[82vh] w-[calc(100vw-2rem)] max-w-md flex-col overflow-hidden rounded-2xl border border-[#C5A373]/45 bg-[#FCFAF6] shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between bg-[#172820] px-4 py-3 text-[#FCFAF6]">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C5A373]">
                Verified Inventory Advisor
              </p>
              <h2 className="font-display text-lg font-semibold">The House Concierge</h2>
            </div>
            <button
              type="button"
              aria-label="Close The House Concierge"
              onClick={() => setOpen(false)}
              className="rounded-full p-1 text-[#FCFAF6]/75 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 space-y-3 overflow-y-auto p-4 text-xs">
            <p className="flex items-start gap-1.5 rounded-lg bg-[#EFE8DA] px-3 py-2 text-[11px] text-[#36453D]">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#17634B]" />
              <span>
                Answers retrieve strictly from verified inventory, FEMA compliance rules, and deterministic break-even math. Zero invented approvals or returns.
              </span>
            </p>

            {!reply && (
              <div>
                <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#745834]">
                  Try asking:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {SAMPLE_PROMPTS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => {
                        setQuery(p);
                        askConcierge(p);
                      }}
                      className="rounded-full border border-[#172820]/18 bg-[#F7F3EA] px-3 py-1 text-left text-[11px] font-medium text-[#172820] hover:border-[#947347]"
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {error && (
              <div className="rounded-lg bg-[#9B2C2C]/10 px-3 py-2 text-xs text-[#9B2C2C]">
                {error}
              </div>
            )}

            {reply && (
              <div className="space-y-3">
                <div className="rounded-xl border border-[#172820]/12 bg-[#F7F3EA] p-3 text-xs leading-relaxed text-[#172820]">
                  {reply.answer}
                </div>

                {reply.recommendations.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#745834]">
                      Verified Matches
                    </p>
                    {reply.recommendations.map((rec) => (
                      <Link
                        key={rec.slug}
                        href={rec.link}
                        onClick={() => setOpen(false)}
                        className="block rounded-xl border border-[#172820]/14 bg-white p-3 transition hover:border-[#947347]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-[#172820]">{rec.title}</span>
                          <span className="num-tabular shrink-0 font-bold text-[#17634B]">
                            {rec.minInvestmentText}
                          </span>
                        </div>
                        <div className="mt-1 flex items-center justify-between text-[11px] text-[#4C5851]">
                          <span>
                            {rec.assetClass} · {rec.city}
                          </span>
                          <span>3Y Break-Even: {rec.breakEven3YrText}</span>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}

                {reply.citations.length > 0 && (
                  <div className="rounded-lg border border-[#172820]/10 bg-[#FCFAF6] p-2.5 text-[10.5px] text-[#4C5851]">
                    <p className="font-semibold text-[#172820]">Sources &amp; Citations:</p>
                    <ul className="mt-1 space-y-0.5">
                      {reply.citations.slice(0, 3).map((c) => (
                        <li key={c}>• {c}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {reply.limitations.length > 0 && (
                  <div className="text-[10.5px] text-[#8C5A10]">
                    Note: {reply.limitations.join(" ")}
                  </div>
                )}

                <div className="flex flex-wrap gap-2 pt-1">
                  {reply.suggestedActions.map((act) => (
                    <Link
                      key={act.href + act.label}
                      href={act.href}
                      onClick={() => setOpen(false)}
                      className="inline-flex items-center gap-1 rounded-full bg-[#172820] px-3 py-1.5 text-[11px] font-semibold !text-[#FCFAF6]"
                    >
                      {act.label}
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              askConcierge(query);
            }}
            className="flex items-center gap-2 border-t border-[#172820]/12 bg-white p-3"
          >
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask budget, farmland, Rishikesh, NRI rules..."
              className="min-h-[38px] flex-1 rounded-lg border border-[#172820]/20 bg-[#FCFAF6] px-3 text-xs text-[#172820] outline-none focus:border-[#947347]"
            />
            <button
              type="submit"
              disabled={loading}
              className="inline-flex min-h-[38px] items-center gap-1 rounded-lg bg-[#172820] px-3.5 text-xs font-semibold text-[#FCFAF6] disabled:opacity-50"
            >
              {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <MessageSquare className="h-3.5 w-3.5" />}
              <span>Ask</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
