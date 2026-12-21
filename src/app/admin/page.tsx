"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Users,
  Search,
  Download,
  Phone,
  Mail,
  MapPin,
  Trash2,
  Check,
  Loader2,
  Sparkles,
  Building2,
  TrendingUp,
  Briefcase,
  X,
} from "lucide-react";
import { formatInrCompact } from "@/lib/format";
import type { Inquiry, User } from "@/lib/types";
import { AdminCmsPanel } from "@/components/AdminCmsPanel";

interface AdminLead extends Inquiry {
  propertySlug?: string | null;
}

interface AdminMetrics {
  totalLeads: number;
  scheduledCount: number;
  contactedCount: number;
  siteVisitCount: number;
  negotiationCount: number;
  closedCount: number;
  avgLeadScore: number;
  totalProperties: number;
  sector150Count: number;
  totalAumInr: number;
  activeAllocations: number;
  totalCommittedInr: number;
}

const LEAD_STATUSES = [
  "Scheduled",
  "Contacted",
  "Site Visit Done",
  "Negotiation",
  "Closed",
  "Archived",
] as const;

export default function AdminPage() {
  const [user, setUser] = useState<User | null>(null);
  const [leads, setLeads] = useState<AdminLead[]>([]);
  const [metrics, setMetrics] = useState<AdminMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState("");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [signingIn, setSigningIn] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [editingNoteId, setEditingNoteId] = useState<number | null>(null);
  const [noteDraft, setNoteDraft] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const meRes = await fetch("/api/auth/me");
      const meData = await meRes.json();
      const activeUser: User | null = meData.user || null;
      setUser(activeUser);

      if (!activeUser || activeUser.role !== "admin") {
        setLeads([]);
        setMetrics(null);
        return;
      }

      const res = await fetch("/api/admin/leads");
      if (res.ok) {
        const data = await res.json();
        setLeads(data.leads || []);
        setMetrics(data.metrics || null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAdminData();
    const handler = () => loadAdminData();
    window.addEventListener("valera:auth-changed", handler);
    window.addEventListener("valera:lead-created", handler);
    return () => {
      window.removeEventListener("valera:auth-changed", handler);
      window.removeEventListener("valera:lead-created", handler);
    };
  }, [loadAdminData]);

  async function handleAdminLogin(email: string, password: string) {
    setAuthError("");
    setSigningIn(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || "Login failed");
        return;
      }
      if (data.user?.role !== "admin") {
        setAuthError("This account does not have Admin CRM privileges.");
        return;
      }
      window.dispatchEvent(new Event("valera:auth-changed"));
      await loadAdminData();
    } catch {
      setAuthError("Network error signing in.");
    } finally {
      setSigningIn(false);
    }
  }

  async function handleStatusChange(id: number, status: string) {
    const res = await fetch("/api/admin/leads", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      loadAdminData();
    }
  }

  async function handleSaveNote(id: number) {
    const res = await fetch("/api/admin/leads", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, adminNotes: noteDraft }),
    });
    if (res.ok) {
      setEditingNoteId(null);
      loadAdminData();
    }
  }

  async function handleDeleteLead(id: number) {
    const res = await fetch(`/api/admin/leads?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setConfirmDeleteId(null);
      loadAdminData();
    }
  }

  const filteredLeads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return leads.filter((l) => {
      if (statusFilter !== "All" && l.status !== statusFilter) return false;
      if (!q) return true;
      return (
        l.name.toLowerCase().includes(q) ||
        l.email.toLowerCase().includes(q) ||
        l.phone.toLowerCase().includes(q) ||
        (l.city || "").toLowerCase().includes(q) ||
        (l.propertyTitle || "").toLowerCase().includes(q) ||
        (l.preferredConfig || "").toLowerCase().includes(q)
      );
    });
  }, [leads, searchQuery, statusFilter]);

  function handleExportCsv() {
    const headers = [
      "ID",
      "Name",
      "Phone",
      "Email",
      "City",
      "Budget",
      "Goal",
      "Financing",
      "Project",
      "Preferred Config",
      "Visit Slot",
      "Lead Score",
      "Status",
      "Admin Notes",
      "Created At",
    ];
    const escapeCsv = (val: unknown) =>
      `"${String(val ?? "").replace(/"/g, '""')}"`;
    const rows = filteredLeads.map((l) =>
      [
        l.id,
        l.name,
        l.phone,
        l.email,
        l.city,
        l.investmentBudget,
        l.investmentGoal,
        l.financingMode,
        l.propertyTitle || "General Advisory",
        l.preferredConfig,
        l.visitSlot,
        l.leadScore,
        l.status,
        l.adminNotes,
        l.createdAt,
      ]
        .map(escapeCsv)
        .join(",")
    );
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `luxmi-raadha-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-emerald-400" />
      </div>
    );
  }

  if (!user || user.role !== "admin") {
    return (
      <div className="mx-auto max-w-lg px-4 py-14 sm:px-6">
        <div className="valera-surface rounded-3xl border border-[#D9B664]/40 p-6 sm:p-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#D9B664]/40 bg-[#D9B664]/10 px-3 py-1 text-[11px] font-semibold text-[#E6CA82]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Luxmi Raadha Admin CRM Access
          </div>
          <h1 className="font-display mt-3 text-3xl font-semibold text-white">
            Director Leads &amp; Asset Desk
          </h1>
          <p className="mt-1.5 text-xs text-zinc-400">
            Sign in with an administrator account to inspect all captured leads,
            site-visit requests, lead scores, and AUM analytics.
          </p>

          <button
            type="button"
            disabled={signingIn}
            onClick={() => handleAdminLogin("admin@valera.in", "ValeraAdmin@2026")}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-[#D9B664]/50 bg-[#D9B664]/15 px-4 py-2.5 text-xs font-bold text-[#E6CA82] transition hover:bg-[#D9B664] hover:text-zinc-950"
          >
            <Sparkles className="h-4 w-4" />
            1-Click Admin Demo Sign-In (admin@valera.in)
          </button>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAdminLogin(loginEmail, loginPassword);
            }}
            className="mt-4 space-y-3 border-t border-white/10 pt-4"
          >
            <input
              type="email"
              required
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              placeholder="Admin Email"
              className="w-full rounded-xl border border-white/10 bg-[#050A08] px-3.5 py-2.5 text-xs text-white outline-none focus:border-emerald-500"
            />
            <input
              type="password"
              required
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              placeholder="Password"
              className="w-full rounded-xl border border-white/10 bg-[#050A08] px-3.5 py-2.5 text-xs text-white outline-none focus:border-emerald-500"
            />
            {authError && (
              <p className="rounded-lg bg-red-500/10 px-3 py-2 text-xs text-red-300">
                {authError}
              </p>
            )}
            <button
              type="submit"
              disabled={signingIn}
              className="valera-gold-pill w-full rounded-xl py-2.5 text-xs font-bold"
            >
              Sign In to Admin CRM
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#E6CA82]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Luxmi Raadha Institutional CRM • Sector 144 Command Desk
          </span>
          <h1 className="font-display mt-0.5 text-3xl font-semibold text-white">
            Leads Pipeline &amp; Asset Intelligence
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#D9B664]/50 bg-[#D9B664]/10 px-4 py-2 text-xs font-semibold text-[#E6CA82] hover:bg-[#D9B664] hover:text-zinc-950"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV ({filteredLeads.length})
          </button>
          <Link
            href="/commercial/noida-sector-150"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#172820] px-4 py-2 text-xs font-semibold text-[#FCFAF6] hover:bg-[#21362c]"
          >
            Sector 150 Commercial
          </Link>
        </div>
      </div>

      {/* Executive KPIs */}
      {metrics && (
        <div className="num-tabular mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-white/10 bg-[#0A1411] p-4">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>Total Captured Leads</span>
              <Users className="h-4 w-4 text-emerald-400" />
            </div>
            <div className="mt-1.5 text-2xl font-bold text-white">
              {metrics.totalLeads}
            </div>
            <span className="mt-1 block text-[11px] text-emerald-400">
              Avg Intent Score: {metrics.avgLeadScore}/100
            </span>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0A1411] p-4">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>Active Pipeline</span>
              <TrendingUp className="h-4 w-4 text-[#E6CA82]" />
            </div>
            <div className="mt-1.5 text-2xl font-bold text-[#E6CA82]">
              {metrics.scheduledCount + metrics.contactedCount + metrics.negotiationCount}
            </div>
            <span className="mt-1 block text-[11px] text-zinc-400">
              {metrics.siteVisitCount} Site Visits • {metrics.closedCount} Closed
            </span>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0A1411] p-4">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>Sector 150 / Total Catalog</span>
              <Building2 className="h-4 w-4 text-emerald-400" />
            </div>
            <div className="mt-1.5 text-2xl font-bold text-white">
              {metrics.sector150Count} / {metrics.totalProperties}
            </div>
            <span className="mt-1 block text-[11px] text-zinc-400">
              AUM Pool: {formatInrCompact(metrics.totalAumInr)}
            </span>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0A1411] p-4">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>Investor Commitments</span>
              <Briefcase className="h-4 w-4 text-[#E6CA82]" />
            </div>
            <div className="mt-1.5 text-2xl font-bold text-emerald-400">
              {formatInrCompact(metrics.totalCommittedInr)}
            </div>
            <span className="mt-1 block text-[11px] text-zinc-400">
              Across {metrics.activeAllocations} active holdings
            </span>
          </div>
        </div>
      )}

      {/* Search & Pipeline Filters */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#0A1411] p-4">
        <div className="relative min-w-[240px] flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search lead by name, phone, email, city, or project..."
            className="w-full rounded-xl border border-white/10 bg-[#050A08] py-2 pr-3 pl-10 text-xs text-white outline-none focus:border-emerald-500"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {["All", ...LEAD_STATUSES].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-full px-3 py-1.5 text-[11px] font-semibold transition ${
                statusFilter === st
                  ? "bg-emerald-500 text-zinc-950"
                  : "border border-white/10 bg-[#050A08] text-zinc-300 hover:text-white"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Leads List */}
      <div className="mt-5 space-y-3">
        {filteredLeads.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#0A1411] p-10 text-center text-xs text-zinc-400">
            No leads match the current search or status filter.
          </div>
        ) : (
          filteredLeads.map((lead) => (
            <div
              key={lead.id}
              className="rounded-2xl border border-white/10 bg-[#0A1411] p-5 transition hover:border-emerald-500/35"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-white">{lead.name}</h3>
                    <span className="num-tabular rounded-full border border-[#D9B664]/40 bg-[#D9B664]/15 px-2.5 py-0.5 text-[10px] font-bold text-[#E6CA82]">
                      Score {lead.leadScore || 75}/100
                    </span>
                    <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                      {lead.investmentBudget}
                    </span>
                    {lead.visitSlot && (
                      <span className="rounded-full border border-white/10 bg-[#050A08] px-2.5 py-0.5 text-[10px] text-zinc-300">
                        {lead.visitSlot}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-400">
                    <span className="inline-flex items-center gap-1 text-zinc-200">
                      <Phone className="h-3.5 w-3.5 text-emerald-400" />
                      {lead.phone}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Mail className="h-3.5 w-3.5 text-[#E6CA82]" />
                      {lead.email}
                    </span>
                    {lead.city && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-zinc-500" />
                        {lead.city}
                      </span>
                    )}
                    <span className="text-[11px] text-zinc-500">
                      {lead.createdAt}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={lead.status}
                    onChange={(e) => handleStatusChange(lead.id, e.target.value)}
                    className="rounded-xl border border-white/15 bg-[#050A08] px-3 py-1.5 text-xs font-semibold text-white outline-none focus:border-emerald-500"
                  >
                    {LEAD_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>

                  {confirmDeleteId === lead.id ? (
                    <div className="flex items-center gap-1 rounded-xl border border-red-500/35 bg-red-500/10 px-2.5 py-1 text-[11px]">
                      <button
                        type="button"
                        onClick={() => handleDeleteLead(lead.id)}
                        className="font-bold text-red-300"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="text-zinc-400"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(lead.id)}
                      title="Delete lead"
                      className="rounded-xl border border-white/10 p-1.5 text-zinc-500 hover:border-red-500/35 hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-3 grid gap-2 rounded-xl border border-white/5 bg-[#050A08] p-3 text-xs sm:grid-cols-3">
                <div>
                  <span className="block text-[10px] uppercase text-zinc-500">
                    Interested Asset / Project
                  </span>
                  {lead.propertySlug ? (
                    <Link
                      href={`/properties/${lead.propertySlug}`}
                      className="font-semibold text-emerald-300 hover:underline"
                    >
                      {lead.propertyTitle}
                    </Link>
                  ) : (
                    <span className="font-semibold text-white">
                      {lead.propertyTitle || "General Portfolio / Sector 150 Inquiry"}
                    </span>
                  )}
                  {lead.preferredConfig && (
                    <span className="mt-0.5 block text-[11px] text-[#E6CA82]">
                      Unit: {lead.preferredConfig}
                    </span>
                  )}
                </div>
                <div>
                  <span className="block text-[10px] uppercase text-zinc-500">
                    Goal &amp; Financing
                  </span>
                  <span className="text-zinc-200">
                    {lead.investmentGoal || "Wealth & Appreciation"}
                  </span>
                  <span className="mt-0.5 block text-[11px] text-zinc-400">
                    {lead.financingMode || "Bank Loan / Flexible"}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase text-zinc-500">
                    Client Notes
                  </span>
                  <p className="text-zinc-300">{lead.message}</p>
                </div>
              </div>

              {/* Admin Internal Notes */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                {editingNoteId === lead.id ? (
                  <div className="flex w-full items-center gap-2">
                    <input
                      type="text"
                      value={noteDraft}
                      onChange={(e) => setNoteDraft(e.target.value)}
                      placeholder="Add advisor follow-up notes..."
                      className="flex-1 rounded-xl border border-white/15 bg-[#050A08] px-3 py-1.5 text-xs text-white outline-none focus:border-emerald-500"
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveNote(lead.id)}
                      className="inline-flex items-center gap-1 rounded-xl bg-emerald-500 px-3 py-1.5 text-xs font-bold text-zinc-950"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Save Note
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingNoteId(null)}
                      className="rounded-xl border border-white/10 px-3 py-1.5 text-xs text-zinc-400"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="text-[11px] text-zinc-400">
                      <strong className="text-zinc-300">Advisor Note:</strong>{" "}
                      {lead.adminNotes || "No follow-up notes yet."}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingNoteId(lead.id);
                        setNoteDraft(lead.adminNotes || "");
                      }}
                      className="shrink-0 text-[11px] font-semibold text-[#E6CA82] hover:underline"
                    >
                      {lead.adminNotes ? "Edit Note" : "+ Add Note"}
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <AdminCmsPanel />
    </div>
  );
}
