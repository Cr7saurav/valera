"use client";

import { useEffect, useState } from "react";
import {
  Heart,
  Share2,
  Check,
  Printer,
  Calculator,
  Landmark,
} from "lucide-react";

interface PropertyActionBarProps {
  propertyId: number;
  propertyTitle: string;
}

export function PropertyActionBar({
  propertyId,
  propertyTitle,
}: PropertyActionBarProps) {
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadWatchlist() {
      try {
        const res = await fetch("/api/watchlist");
        if (!res.ok) return;
        const data = await res.json();
        if (active && Array.isArray(data.propertyIds)) {
          setSaved(data.propertyIds.includes(propertyId));
        }
      } catch {
        // ignore
      }
    }
    loadWatchlist();
    const handler = () => loadWatchlist();
    window.addEventListener("valera:auth-changed", handler);
    return () => {
      active = false;
      window.removeEventListener("valera:auth-changed", handler);
    };
  }, [propertyId]);

  async function handleToggleWatchlist() {
    const res = await fetch("/api/watchlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ propertyId }),
    });
    if (res.status === 401) {
      window.dispatchEvent(new Event("valera:open-auth"));
      return;
    }
    if (res.ok) {
      const data = await res.json();
      setSaved(Boolean(data.saved));
      window.dispatchEvent(new Event("valera:watchlist-changed"));
    }
  }

  async function handleShare() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: propertyTitle, url });
        return;
      }
    } catch {
      // fall through to clipboard
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  }

  return (
    <div className="no-print flex flex-wrap items-center gap-2">
      <a
        href="#roi-engine"
        className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-3.5 py-1.5 text-xs font-bold text-zinc-950 transition hover:bg-emerald-400"
      >
        <Calculator className="h-3.5 w-3.5" />
        Simulate &amp; Invest
      </a>
      <a
        href="#emi-engine"
        className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0A1411] px-3 py-1.5 text-xs font-semibold text-zinc-200 transition hover:border-[#D9B664]/50 hover:text-[#E6CA82]"
      >
        <Landmark className="h-3.5 w-3.5" />
        Bank EMI
      </a>
      <button
        type="button"
        onClick={handleToggleWatchlist}
        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
          saved
            ? "border-[#D9B664] bg-[#D9B664]/15 text-[#E6CA82]"
            : "border-white/15 bg-[#0A1411] text-zinc-200 hover:border-[#D9B664]/50"
        }`}
      >
        <Heart className={`h-3.5 w-3.5 ${saved ? "fill-[#E6CA82]" : ""}`} />
        {saved ? "Saved" : "Watchlist"}
      </button>
      <button
        type="button"
        onClick={handleShare}
        className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0A1411] px-3 py-1.5 text-xs font-semibold text-zinc-200 transition hover:border-emerald-500/45"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-emerald-400" />
            Copied Link
          </>
        ) : (
          <>
            <Share2 className="h-3.5 w-3.5" />
            Share
          </>
        )}
      </button>
      <button
        type="button"
        onClick={() => window.print()}
        className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0A1411] px-3 py-1.5 text-xs font-semibold text-zinc-200 transition hover:border-white/35"
      >
        <Printer className="h-3.5 w-3.5" />
        Print Memo
      </button>
    </div>
  );
}
