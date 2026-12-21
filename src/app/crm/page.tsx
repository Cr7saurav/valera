"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Check, Download, Phone, Mail, Search, ShieldCheck, Users } from "lucide-react";
import type { Inquiry, User } from "@/lib/types";

interface CrmLead extends Inquiry {
  propertySlug?: string | null;
  destinationSlug?: string;
  intentType?: string;
  marketingConsent?: boolean;
}

const LEAD_STATUSES = [
  "Scheduled",
  "Contacted",
  "Site Visit Done",
  "Negotiation",
  "Closed",
  "Archived",
] as const;

export default function CrmPortalPage() {
  const [user, setUser] = useState<User | null>(null);
  const [leads, setLeads] = useState<CrmLead[]>([]);
  const [loading, setLoading] = useState(true);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [viewMode, setViewMode] = useState<"list" | "kanban">("list");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [noteDraft, setNoteDraft] = useState("");

  const loadLeads = useCallback(async () => {
    setLoading(true);
    try {
      const meRes = await fetch("/api/auth/me");
      const meData = await meRes.json();
      const active: User | null = meData.user || null;
      setUser(active);
      if (!active || (active.role !== "crm" && active.role !== "admin")) {
        setLeads([]);
        return;
      }
      const res = await fetch("/api/admin/leads");
      if (res.ok) {
        const d = await res.json();
        setLeads(d.leads || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLeads();
  }, [loadLeads]);

  async function signIn(email: string, password: string) {
    setAuthError("");
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) {
      setAuthError(data.error || "Sign in failed");
      return;
    }
    if (data.user?.role !== "crm" && data.user?.role !== "admin") {
      setAuthError("This account does not have CRM Desk permissions.");
      return;
    }
    window.dispatchEvent(new Event("valera:auth-changed"));
    loadLeads();
  }

  async function updateLead(id: number, payload: { status?: string; adminNotes?: string }) {
    const res = await fetch("/api/admin/leads", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...payload }),
    });
    if (res.ok) {
      setEditingId(null);
      loadLeads();
    }
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter((l) => {
      if (statusFilter !== "All" && l.status !== statusFilter) return false;
      if (!q) return true;
      return `${l.name} ${l.email} ${l.phone} ${l.propertyTitle || ""} ${l.destinationSlug || ""}`
        .toLowerCase()
        .includes(q);
    });
  }, [leads, search, statusFilter]);

  const duplicateKeys = useMemo(() => {
    const seen = new Map<string, number>();
    for (const l of leads) {
      const k = (l.email || l.phone || "").trim().toLowerCase();
      if (k) seen.set(k, (seen.get(k) || 0) + 1);
    }
    return seen;
  }, [leads]);

  const crmMetrics = useMemo(() => {
    const total = leads.length;
    const visitStageCount = leads.filter(
      (l) => l.status === "Scheduled" || l.status === "Site Visit Done" || l.status === "Negotiation" || l.status === "Closed"
    ).length;
    const closedCount = leads.filter((l) => l.status === "Closed").length;
    const avgScore =
      total > 0 ? Math.round(leads.reduce((acc, l) => acc + (l.leadScore || 75), 0) / total) : 0;
    return {
      total,
      visitRatePct: total > 0 ? Math.round((visitStageCount / total) * 100) : 0,
      closedCount,
      avgScore,
    };
  }, [leads]);

  function exportCsv() {
    const rows = [
      ["ID", "Name", "Phone", "Email", "Intent", "Target", "Score", "Status", "Notes"],
      ...filtered.map((l) => [
        String(l.id),
        l.name,
        l.phone,
        l.email,
        l.intentType || "visit_request",
        l.propertyTitle || l.destinationSlug || "General",
        String(l.leadScore || 75),
        l.status,
        (l.adminNotes || "").replace(/,/g, ";"),
      ]),
    ];
    const csv = rows.map((r) => r.map((v) => `"${String(v)}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "theholr-crm-pipeline.csv";
    a.click();
  }

  if (loading) {
    return <div className="mx-auto max-w-6xl px-4 py-16 text-sm text-[#4C5851]">Loading CRM Desk...</div>;
  }

  if (!user || (user.role !== "crm" && user.role !== "admin")) {
    return (
      <div className="mx-auto max-w-md px-4 py-14">
        <div className="rounded-2xl border border-[#172820]/15 bg-[#FCFAF6] p-6 sm:p-8">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#745834]">
            <Users className="h-3.5 w-3.5" />
            Portal 3 · CRM Advisory Desk
          </span>
          <h1 className="font-display mt-2 text-3xl font-semibold text-[#172820]">
            CRM Advisor Sign In
          </h1>
          <p className="mt-1 text-xs text-[#4C5851]">
            Access buyer visit requests, destination interest alerts, and advisor notes.
          </p>

          <button
            type="button"
            onClick={() => signIn("crm@theholr.in", "CrmDesk@2026")}
            className="lr-brass-pill mt-4 min-h-[42px] w-full rounded-lg px-4 text-xs font-semibold"
          >
            1-Click Demo CRM Login (Rohan Deshmukh)
          </button>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              signIn(loginEmail, loginPassword);
            }}
            className="mt-5 space-y-3 border-t border-[#172820]/10 pt-4"
          >
            {authError && (
              <p className="rounded-lg bg-[#9B2C2C]/10 px-3 py-2 text-xs text-[#9B2C2C]">
                {authError}
              </p>
            )}
            <input
              type="email"
              required
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              placeholder="crm@theholr.in"
              className="min-h-[42px] w-full rounded-lg border border-[#172820]/20 bg-[#FFFFFF] px-3 text-sm text-[#172820]"
            />
            <input
              type="password"
              required
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              placeholder="Password"
              className="min-h-[42px] w-full rounded-lg border border-[#172820]/20 bg-[#FFFFFF] px-3 text-sm text-[#172820]"
            />
            <button type="submit" className="lr-ink-btn min-h-[42px] w-full rounded-lg text-xs font-semibold">
              Sign in to CRM Desk
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 pb-20 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#172820]/12 pb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#745834]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Portal 3 · CRM Advisory Pipeline
          </span>
          <h1 className="font-display mt-1 text-3xl font-semibold text-[#172820]">
            Buyer Visit &amp; Destination Interest Desk ({filtered.length})
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#172820]/20 bg-[#FCFAF6] px-4 text-xs font-semibold text-[#172820]"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
          <Link
            href="/portals"
            className="inline-flex min-h-[40px] items-center rounded-lg border border-[#172820]/20 bg-[#F7F3EA] px-4 text-xs font-semibold text-[#172820]"
          >
            Switch Portal
          </Link>
        </div>
      </div>

      {/* Live CRM Pipeline KPIs (Actual SQLite Records Only) */}
      <div className="mt-5 grid gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-[#172820]/14 bg-[#FCFAF6] p-4">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-[#4C5851]">
            Total Enquiries
          </div>
          <div className="num-tabular font-display mt-1 text-2xl font-semibold text-[#172820]">
            {crmMetrics.total}
          </div>
        </div>
        <div className="rounded-xl border border-[#172820]/14 bg-[#FCFAF6] p-4">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-[#4C5851]">
            Visit / Negotiation Progression
          </div>
          <div className="num-tabular font-display mt-1 text-2xl font-semibold text-[#17634B]">
            {crmMetrics.visitRatePct}%
          </div>
        </div>
        <div className="rounded-xl border border-[#172820]/14 bg-[#FCFAF6] p-4">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-[#4C5851]">
            Closed / Won
          </div>
          <div className="num-tabular font-display mt-1 text-2xl font-semibold text-[#172820]">
            {crmMetrics.closedCount}
          </div>
        </div>
        <div className="rounded-xl border border-[#172820]/14 bg-[#FCFAF6] p-4">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-[#4C5851]">
            Avg Buyer Intent Score
          </div>
          <div className="num-tabular font-display mt-1 text-2xl font-semibold text-[#745834]">
            {crmMetrics.avgScore}/100
          </div>
        </div>
      </div>

      {/* Filters & List/Kanban View Toggle */}
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-[#4C5851]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search client, phone, destination or property..."
            className="min-h-[42px] w-full rounded-lg border border-[#172820]/20 bg-[#FFFFFF] pr-3 pl-9 text-sm text-[#172820]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="min-h-[42px] rounded-lg border border-[#172820]/20 bg-[#FFFFFF] px-3 text-xs font-semibold text-[#172820]"
        >
          <option value="All">All Stages</option>
          {LEAD_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <div className="inline-flex rounded-lg border border-[#172820]/18 bg-[#F7F3EA] p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setViewMode("list")}
            className={`rounded-md px-3 py-1.5 ${viewMode === "list" ? "bg-[#172820] !text-[#FCFAF6]" : "text-[#172820]"}`}
          >
            List View
          </button>
          <button
            type="button"
            onClick={() => setViewMode("kanban")}
            className={`rounded-md px-3 py-1.5 ${viewMode === "kanban" ? "bg-[#172820] !text-[#FCFAF6]" : "text-[#172820]"}`}
          >
            Kanban Board
          </button>
        </div>
      </div>

      {viewMode === "kanban" ? (
        <div className="mt-6 grid gap-3 overflow-x-auto pb-4 lg:grid-cols-6">
          {LEAD_STATUSES.map((stage) => {
            const colLeads = filtered.filter((l) => l.status === stage);
            return (
              <div
                key={stage}
                className="min-w-[210px] rounded-2xl border border-[#172820]/14 bg-[#F7F3EA] p-3"
              >
                <div className="mb-3 flex items-center justify-between border-b border-[#172820]/10 pb-2 text-xs font-semibold text-[#172820]">
                  <span>{stage}</span>
                  <span className="rounded-full bg-[#FCFAF6] px-2 py-0.5 text-[10px]">
                    {colLeads.length}
                  </span>
                </div>
                <div className="space-y-2.5">
                  {colLeads.map((lead) => {
                    const dupKey = (lead.email || lead.phone || "").trim().toLowerCase();
                    const isDup = dupKey && (duplicateKeys.get(dupKey) || 0) > 1;
                    return (
                      <div key={lead.id} className="rounded-xl border border-[#172820]/12 bg-[#FCFAF6] p-3 text-xs">
                        <div className="font-semibold text-[#172820]">{lead.name}</div>
                        <div className="mt-0.5 truncate text-[10.5px] text-[#4C5851]">
                          {lead.propertyTitle || lead.destinationSlug || "General"}
                        </div>
                        <div className="mt-1.5 flex items-center justify-between text-[10px]">
                          <span className="font-semibold text-[#745834]">Score {lead.leadScore || 75}</span>
                          {isDup && (
                            <span className="rounded bg-[#8C5A10]/15 px-1.5 py-0.5 text-[#8C5A10]">
                              Repeat Contact
                            </span>
                          )}
                        </div>
                        <select
                          aria-label={`Move ${lead.name} stage`}
                          value={lead.status}
                          onChange={(e) => updateLead(lead.id, { status: e.target.value })}
                          className="mt-2 w-full rounded-md border border-[#172820]/18 bg-white px-2 py-1 text-[10.5px] font-medium text-[#172820]"
                        >
                          {LEAD_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              Move: {s}
                            </option>
                          ))}
                        </select>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="mt-6 space-y-4">
        {filtered.map((lead) => {
          const dupKey = (lead.email || lead.phone || "").trim().toLowerCase();
          const isDup = dupKey && (duplicateKeys.get(dupKey) || 0) > 1;
          return (
          <div key={lead.id} className="rounded-2xl border border-[#172820]/14 bg-[#FCFAF6] p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-2xl font-semibold text-[#172820]">{lead.name}</h2>
                  <span className="rounded-full bg-[#EFE8DA] px-2.5 py-0.5 text-[10px] font-semibold text-[#745834]">
                    Score {lead.leadScore || 75}/100
                  </span>
                  <span className="rounded-full border border-[#172820]/15 px-2.5 py-0.5 text-[10px] font-medium text-[#4C5851]">
                    {lead.intentType === "destination_interest" ? "Destination Alert" : "Visit Request"}
                  </span>
                  {isDup && (
                    <span className="rounded-full bg-[#8C5A10]/15 px-2.5 py-0.5 text-[10px] font-semibold text-[#8C5A10]">
                      Repeat Contact Detected
                    </span>
                  )}
                </div>
                <div className="mt-1 flex flex-wrap gap-4 text-xs text-[#4C5851]">
                  {lead.phone && (
                    <span className="inline-flex items-center gap-1">
                      <Phone className="h-3.5 w-3.5 text-[#947347]" />
                      {lead.phone}
                    </span>
                  )}
                  {lead.email && (
                    <span className="inline-flex items-center gap-1">
                      <Mail className="h-3.5 w-3.5 text-[#947347]" />
                      {lead.email}
                    </span>
                  )}
                </div>
              </div>

              <select
                value={lead.status}
                onChange={(e) => updateLead(lead.id, { status: e.target.value })}
                className="min-h-[38px] rounded-lg border border-[#172820]/20 bg-[#FFFFFF] px-3 text-xs font-semibold text-[#172820]"
              >
                {LEAD_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-3 grid gap-3 rounded-xl border border-[#172820]/10 bg-[#F7F3EA] p-3.5 text-xs sm:grid-cols-3">
              <div>
                <span className="text-[10px] uppercase text-[#4C5851]">Target Asset / Destination</span>
                <p className="font-semibold text-[#172820]">
                  {lead.propertyTitle || lead.destinationSlug || "General Advisory"}
                </p>
              </div>
              <div>
                <span className="text-[10px] uppercase text-[#4C5851]">Slot / Consent</span>
                <p className="text-[#172820]">{lead.visitSlot || "Callback"}</p>
                <p className="text-[10px] text-[#4C5851]">
                  Marketing Opt-in: {lead.marketingConsent ? "Yes" : "No (Single enquiry only)"}
                </p>
              </div>
              <div>
                <span className="text-[10px] uppercase text-[#4C5851]">Buyer Message</span>
                <p className="text-[#36453D]">{lead.message}</p>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
              {editingId === lead.id ? (
                <div className="flex w-full gap-2">
                  <input
                    type="text"
                    value={noteDraft}
                    onChange={(e) => setNoteDraft(e.target.value)}
                    placeholder="Advisor call summary or next step..."
                    className="min-h-[38px] flex-1 rounded-lg border border-[#172820]/20 bg-[#FFFFFF] px-3 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => updateLead(lead.id, { adminNotes: noteDraft })}
                    className="lr-ink-btn inline-flex items-center gap-1 rounded-lg px-3 text-xs font-semibold"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Save
                  </button>
                </div>
              ) : (
                <>
                  <span className="text-[#4C5851]">
                    <strong className="text-[#172820]">CRM Note:</strong> {lead.adminNotes || "No call notes logged yet."}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(lead.id);
                      setNoteDraft(lead.adminNotes || "");
                    }}
                    className="font-semibold text-[#745834] underline"
                  >
                    {lead.adminNotes ? "Edit Note" : "+ Add CRM Note"}
                  </button>
                </>
              )}
            </div>
          </div>
          );
        })}
        </div>
      )}
    </div>
  );
}
