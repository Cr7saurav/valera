import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

const ALLOWED_STATUSES = [
  "Scheduled",
  "Contacted",
  "Site Visit Done",
  "Negotiation",
  "Closed",
  "Archived",
] as const;

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }
    if (user.role !== "admin" && user.role !== "crm") {
      return NextResponse.json({ error: "CRM or Admin access required" }, { status: 403 });
    }

    const db = getDb();
    const rows = db
      .prepare(
        `SELECT q.*, p.title as property_title, p.asset_class as property_asset_class, p.slug as property_slug
         FROM inquiries q
         LEFT JOIN properties p ON q.property_id = p.id
         ORDER BY q.created_at DESC, q.id DESC`
      )
      .all();

    const leads = rows.map((r) => ({
      id: Number(r.id),
      userId: r.user_id ? Number(r.user_id) : null,
      propertyId: r.property_id ? Number(r.property_id) : null,
      name: String(r.name),
      email: String(r.email),
      phone: String(r.phone),
      city: String(r.city || ""),
      investmentBudget: String(r.investment_budget),
      investmentGoal: String(r.investment_goal || ""),
      financingMode: String(r.financing_mode || ""),
      preferredConfig: String(r.preferred_config || ""),
      visitSlot: String(r.visit_slot || ""),
      message: String(r.message),
      status: String(r.status),
      adminNotes: String(r.admin_notes || ""),
      leadScore: Number(r.lead_score || 75),
      sourcePage: String(r.source_page || ""),
      destinationSlug: String(r.destination_slug || ""),
      intentType: String(r.intent_type || "visit_request"),
      marketingConsent: Boolean(r.marketing_consent),
      createdAt: String(r.created_at),
      propertyTitle: r.property_title ? String(r.property_title) : null,
      propertyAssetClass: r.property_asset_class ? String(r.property_asset_class) : null,
      propertySlug: r.property_slug ? String(r.property_slug) : null,
    }));

    const propSummary = db
      .prepare(
        `SELECT COUNT(*) as totalProperties,
                SUM(total_valuation_inr) as totalAumInr,
                SUM(CASE WHEN LOWER(micro_market) LIKE '%150%' OR LOWER(title) LIKE '%150%' THEN 1 ELSE 0 END) as sector150Count
         FROM properties`
      )
      .get() as {
      totalProperties: number;
      totalAumInr: number;
      sector150Count: number;
    };

    const invSummary = db
      .prepare(
        `SELECT COUNT(*) as activeAllocations, COALESCE(SUM(amount_inr), 0) as totalCommittedInr
         FROM investments`
      )
      .get() as { activeAllocations: number; totalCommittedInr: number };

    const avgLeadScore =
      leads.length > 0
        ? Math.round(
            leads.reduce((sum, l) => sum + (l.leadScore || 75), 0) / leads.length
          )
        : 0;

    return NextResponse.json({
      leads,
      metrics: {
        totalLeads: leads.length,
        scheduledCount: leads.filter((l) => l.status === "Scheduled").length,
        contactedCount: leads.filter((l) => l.status === "Contacted").length,
        siteVisitCount: leads.filter((l) => l.status === "Site Visit Done").length,
        negotiationCount: leads.filter((l) => l.status === "Negotiation").length,
        closedCount: leads.filter((l) => l.status === "Closed").length,
        avgLeadScore,
        totalProperties: Number(propSummary.totalProperties || 0),
        sector150Count: Number(propSummary.sector150Count || 0),
        totalAumInr: Number(propSummary.totalAumInr || 0),
        activeAllocations: Number(invSummary.activeAllocations || 0),
        totalCommittedInr: Number(invSummary.totalCommittedInr || 0),
      },
    });
  } catch (err) {
    console.error("GET /api/admin/leads error:", err);
    return NextResponse.json({ error: "Failed to load admin leads" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }
    if (user.role !== "admin" && user.role !== "crm") {
      return NextResponse.json({ error: "CRM or Admin access required" }, { status: 403 });
    }

    const body = await req.json();
    const id = Number(body.id);
    if (!Number.isFinite(id)) {
      return NextResponse.json({ error: "Invalid lead id" }, { status: 400 });
    }

    const status = body.status ? String(body.status) : undefined;
    if (status && !ALLOWED_STATUSES.includes(status as (typeof ALLOWED_STATUSES)[number])) {
      return NextResponse.json({ error: "Invalid lead status" }, { status: 400 });
    }

    const db = getDb();
    const existing = db
      .prepare("SELECT id, status, admin_notes FROM inquiries WHERE id = ?")
      .get(id) as { id: number; status: string; admin_notes: string } | undefined;

    if (!existing) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    const nextStatus = status ?? existing.status;
    const nextNotes =
      body.adminNotes !== undefined ? String(body.adminNotes) : existing.admin_notes;

    db.prepare("UPDATE inquiries SET status = ?, admin_notes = ? WHERE id = ?").run(
      nextStatus,
      nextNotes,
      id
    );

    return NextResponse.json({
      lead: { id, status: nextStatus, adminNotes: nextNotes },
    });
  } catch (err) {
    console.error("PATCH /api/admin/leads error:", err);
    return NextResponse.json({ error: "Failed to update lead" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }
    if (user.role !== "admin" && user.role !== "crm") {
      return NextResponse.json({ error: "CRM or Admin access required" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = Number(searchParams.get("id"));
    if (!Number.isFinite(id)) {
      return NextResponse.json({ error: "Invalid lead id" }, { status: 400 });
    }

    const db = getDb();
    const res = db.prepare("DELETE FROM inquiries WHERE id = ?").run(id);
    if (res.changes === 0) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/admin/leads error:", err);
    return NextResponse.json({ error: "Failed to delete lead" }, { status: 500 });
  }
}
