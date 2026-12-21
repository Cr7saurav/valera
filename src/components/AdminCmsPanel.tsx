"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, MapPin, PlusCircle } from "lucide-react";
import { formatInrCompact } from "@/lib/format";
import type { Property, PublishStatus } from "@/lib/types";

interface AdminDestinationRow {
  slug: string;
  name: string;
  state: string;
  collections: string[];
  headline: string;
  publishStatus: string;
  interestCount: number;
}

interface FunnelSummary {
  counts: { event_name: string; total: number }[];
  topDestinations: { destination_slug: string; total: number }[];
}

export function AdminCmsPanel() {
  const [destinations, setDestinations] = useState<AdminDestinationRow[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [funnel, setFunnel] = useState<FunnelSummary | null>(null);
  const [savingMsg, setSavingMsg] = useState<string | null>(null);

  // New Destination CMS state
  const [destName, setDestName] = useState("");
  const [destState, setDestState] = useState("");
  const [destCollection, setDestCollection] = useState("spiritual-wealth");
  const [destHeadline, setDestHeadline] = useState("");
  const [destStory, setDestStory] = useState("");
  const [destApproach, setDestApproach] = useState("");
  const [destPlanning, setDestPlanning] = useState("");

  // Inline property price draft
  const [priceDrafts, setPriceDrafts] = useState<Record<number, string>>({});

  const loadAll = useCallback(async () => {
    const [dRes, pRes, eRes] = await Promise.all([
      fetch("/api/admin/destinations"),
      fetch("/api/admin/properties"),
      fetch("/api/events"),
    ]);
    if (dRes.ok) {
      const d = await dRes.json();
      setDestinations(d.destinations || []);
    }
    if (pRes.ok) {
      const p = await pRes.json();
      const props = (p.properties || []) as Property[];
      setProperties(props);
      const map: Record<number, string> = {};
      for (const item of props) map[item.id] = String(item.minInvestmentInr);
      setPriceDrafts(map);
    }
    if (eRes.ok) {
      setFunnel(await eRes.json());
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function handleAddDestination(e: React.FormEvent) {
    e.preventDefault();
    if (!destName.trim() || !destState.trim()) return;
    setSavingMsg(null);
    const res = await fetch("/api/admin/destinations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: destName.trim(),
        state: destState.trim(),
        collections: [destCollection],
        headline: destHeadline.trim() || `${destName.trim()}, ${destState.trim()}`,
        storyLead:
          destStory.trim() ||
          `Destination added via editorial CMS. On-site road and record checks run before any parcel is published here.`,
        approachAndAccessNote: destApproach.trim(),
        planningAndRestrictionsNote: destPlanning.trim(),
      }),
    });
    if (res.ok) {
      setDestName("");
      setDestState("");
      setDestHeadline("");
      setDestStory("");
      setDestApproach("");
      setDestPlanning("");
      setSavingMsg("Destination saved and immediately live across collections & land filters.");
      loadAll();
    }
  }

  async function updateProperty(id: number, payload: { publishStatus?: PublishStatus; minInvestmentInr?: number }) {
    setSavingMsg(null);
    const res = await fetch("/api/admin/properties", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...payload }),
    });
    if (res.ok) {
      setSavingMsg("Parcel status/price updated cleanly.");
      loadAll();
    }
  }

  return (
    <div className="mt-10 space-y-8 border-t border-[#172820]/15 pt-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#745834]">
            Content &amp; Inventory Control
          </p>
          <h2 className="font-display text-3xl font-semibold text-[#172820]">
            Destinations CMS, Offer Status &amp; Funnel Telemetry
          </h2>
        </div>
        {savingMsg && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#17634B]/12 px-3 py-1.5 text-xs font-semibold text-[#17634B]">
            <Check className="h-3.5 w-3.5" />
            {savingMsg}
          </span>
        )}
      </div>

      {/* Funnel Events */}
      {funnel && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {funnel.counts.map((c) => (
            <div key={c.event_name} className="rounded-xl border border-[#172820]/14 bg-[#FCFAF6] p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4C5851]">
                {c.event_name.replace(/_/g, " ")}
              </p>
              <p className="num-tabular font-display mt-1 text-2xl font-semibold text-[#172820]">
                {c.total}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Add Destination without code change */}
      <form
        onSubmit={handleAddDestination}
        className="rounded-2xl border border-[#172820]/14 bg-[#FCFAF6] p-6"
      >
        <h3 className="font-display flex items-center gap-2 text-2xl font-semibold text-[#172820]">
          <PlusCircle className="h-5 w-5 text-[#947347]" />
          Add or Update Destination (Live Immediately)
        </h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <input
            type="text"
            required
            placeholder="Destination name (e.g., Ayodhya)"
            value={destName}
            onChange={(e) => setDestName(e.target.value)}
            className="min-h-[42px] rounded-lg border border-[#172820]/20 bg-[#FFFFFF] px-3 text-sm text-[#172820]"
          />
          <input
            type="text"
            required
            placeholder="State (e.g., Uttar Pradesh)"
            value={destState}
            onChange={(e) => setDestState(e.target.value)}
            className="min-h-[42px] rounded-lg border border-[#172820]/20 bg-[#FFFFFF] px-3 text-sm text-[#172820]"
          />
          <select
            value={destCollection}
            onChange={(e) => setDestCollection(e.target.value)}
            className="min-h-[42px] rounded-lg border border-[#172820]/20 bg-[#FFFFFF] px-3 text-sm text-[#172820]"
          >
            <option value="spiritual-wealth">Spiritual Wealth</option>
            <option value="land-and-nature">Land &amp; Nature</option>
            <option value="connected-land">Connected Land</option>
            <option value="commercial">Commercial</option>
          </select>
          <input
            type="text"
            placeholder="Headline"
            value={destHeadline}
            onChange={(e) => setDestHeadline(e.target.value)}
            className="min-h-[42px] rounded-lg border border-[#172820]/20 bg-[#FFFFFF] px-3 text-sm text-[#172820] sm:col-span-3"
          />
          <textarea
            rows={2}
            placeholder="Story lead..."
            value={destStory}
            onChange={(e) => setDestStory(e.target.value)}
            className="rounded-lg border border-[#172820]/20 bg-[#FFFFFF] px-3 py-2 text-sm text-[#172820] sm:col-span-3"
          />
          <input
            type="text"
            placeholder="Approach road & access check note"
            value={destApproach}
            onChange={(e) => setDestApproach(e.target.value)}
            className="min-h-[42px] rounded-lg border border-[#172820]/20 bg-[#FFFFFF] px-3 text-sm text-[#172820] sm:col-span-3"
          />
          <input
            type="text"
            placeholder="Planning & restrictions note"
            value={destPlanning}
            onChange={(e) => setDestPlanning(e.target.value)}
            className="min-h-[42px] rounded-lg border border-[#172820]/20 bg-[#FFFFFF] px-3 text-sm text-[#172820] sm:col-span-3"
          />
        </div>
        <button
          type="submit"
          className="lr-ink-btn mt-4 min-h-[42px] rounded-lg px-5 text-xs font-semibold"
        >
          Publish Destination
        </button>

        <div className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {destinations.map((d) => (
            <div key={d.slug} className="rounded-lg border border-[#172820]/12 bg-[#F7F3EA] px-3 py-2 text-xs">
              <div className="flex items-center justify-between font-semibold text-[#172820]">
                <span className="flex items-center gap-1">
                  <MapPin className="h-3 w-3 text-[#947347]" />
                  {d.name}
                </span>
                <span className="text-[10px] text-[#4C5851]">{d.interestCount} inquiries</span>
              </div>
              <p className="text-[11px] text-[#4C5851]">{d.state} · /destinations/{d.slug}</p>
            </div>
          ))}
        </div>
      </form>

      {/* Inventory Status & Price Editor */}
      <div className="rounded-2xl border border-[#172820]/14 bg-[#FCFAF6] p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-2xl font-semibold text-[#172820]">
            Parcel Publish Status &amp; Partner Review Queue ({properties.length})
          </h3>
          <span className="rounded-full bg-[#EFE8DA] px-3 py-1 text-[11px] font-semibold text-[#745834]">
            Pending Review: {properties.filter((x) => x.publishStatus === "review").length}
          </span>
        </div>
        <div className="mt-4 max-h-[440px] space-y-2.5 overflow-y-auto pr-1">
          {properties.map((p) => (
            <div
              key={p.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#172820]/12 bg-[#F7F3EA] p-3 text-xs"
            >
              <div className="min-w-[220px] flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold text-[#172820]">{p.title}</p>
                  {p.publishStatus === "review" && (
                    <span className="rounded-full bg-[#8C5A10]/15 px-2 py-0.5 text-[10px] font-semibold text-[#8C5A10]">
                      Partner Submission
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-[#4C5851]">
                  {p.assetClass} · {p.city} · Current: {formatInrCompact(p.minInvestmentInr)}
                  {p.ownerOrBrokerOrg ? ` · By ${p.ownerOrBrokerOrg}` : ""}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {p.publishStatus === "review" && (
                  <button
                    type="button"
                    onClick={() => updateProperty(p.id, { publishStatus: "published" })}
                    className="min-h-[36px] rounded bg-[#17634B] px-3 text-[11px] font-semibold text-[#FCFAF6]"
                  >
                    Approve &amp; Publish
                  </button>
                )}
                <input
                  type="number"
                  aria-label={`Price in INR for ${p.title}`}
                  value={priceDrafts[p.id] ?? String(p.minInvestmentInr)}
                  onChange={(e) =>
                    setPriceDrafts((prev) => ({ ...prev, [p.id]: e.target.value }))
                  }
                  className="num-tabular min-h-[36px] w-32 rounded border border-[#172820]/20 bg-[#FFFFFF] px-2 text-xs text-[#172820]"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateProperty(p.id, {
                      minInvestmentInr: Number(priceDrafts[p.id] || p.minInvestmentInr),
                    })
                  }
                  className="min-h-[36px] rounded border border-[#172820]/25 bg-[#FCFAF6] px-2.5 text-[11px] font-semibold text-[#172820]"
                >
                  Save Price
                </button>
                <select
                  aria-label={`Publish status for ${p.title}`}
                  value={p.publishStatus || "published"}
                  onChange={(e) =>
                    updateProperty(p.id, {
                      publishStatus: e.target.value as PublishStatus,
                    })
                  }
                  className="min-h-[36px] rounded border border-[#172820]/20 bg-[#FFFFFF] px-2 text-xs font-semibold text-[#172820]"
                >
                  <option value="published">published</option>
                  <option value="stale">stale</option>
                  <option value="review">review</option>
                  <option value="draft">draft</option>
                  <option value="sold">sold</option>
                  <option value="withdrawn">withdrawn</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
