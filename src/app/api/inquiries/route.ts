import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

function computeLeadScore(input: {
  phone: string;
  investmentBudget: string;
  propertyId: number | null;
  preferredConfig: string;
  financingMode: string;
  message: string;
}): number {
  let score = 62;
  if (input.phone.replace(/\D/g, "").length >= 10) score += 8;
  if (input.propertyId) score += 8;
  if (input.preferredConfig) score += 6;
  if (input.investmentBudget.includes("5Cr") || input.investmentBudget.includes("2.5Cr")) {
    score += 10;
  } else if (input.investmentBudget.includes("1Cr")) {
    score += 7;
  } else {
    score += 4;
  }
  if (input.financingMode.toLowerCase().includes("self")) score += 4;
  if (input.message.trim().length > 25) score += 3;
  return Math.min(99, score);
}

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ inquiries: [] });
    }

    const db = getDb();
    const querySql =
      user.role === "admin"
        ? `SELECT q.*, p.title as property_title, p.asset_class as property_asset_class
           FROM inquiries q
           LEFT JOIN properties p ON q.property_id = p.id
           ORDER BY q.created_at DESC, q.id DESC`
        : `SELECT q.*, p.title as property_title, p.asset_class as property_asset_class
           FROM inquiries q
           LEFT JOIN properties p ON q.property_id = p.id
           WHERE q.user_id = ? OR LOWER(q.email) = LOWER(?)
           ORDER BY q.created_at DESC, q.id DESC`;

    const rows =
      user.role === "admin"
        ? db.prepare(querySql).all()
        : db.prepare(querySql).all(user.id, user.email);

    const inquiries = rows.map((r) => ({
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
      createdAt: String(r.created_at),
      propertyTitle: r.property_title ? String(r.property_title) : null,
      propertyAssetClass: r.property_asset_class ? String(r.property_asset_class) : null,
    }));

    return NextResponse.json({ inquiries });
  } catch (err) {
    console.error("GET /api/inquiries error:", err);
    return NextResponse.json({ error: "Failed to load inquiries" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    const body = await req.json();

    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim();
    const phone = String(body.phone || "").trim();
    const city = String(body.city || "").trim();
    const investmentBudget = String(body.investmentBudget || "₹1Cr – ₹2.5Cr").trim();
    const investmentGoal = String(
      body.investmentGoal || "Rental Cashflow + Appreciation"
    ).trim();
    const financingMode = String(
      body.financingMode || "Bank Loan + Down Payment"
    ).trim();
    const preferredConfig = String(body.preferredConfig || "").trim();
    const visitSlot = String(body.visitSlot || "Weekend Site Visit").trim();
    const message = String(body.message || "").trim();
    const propertyId = body.propertyId ? Number(body.propertyId) : null;

    if (!name || !email || !phone) {
      return NextResponse.json(
        { error: "Name, email, and phone number are required." },
        { status: 400 }
      );
    }

    const leadScore = computeLeadScore({
      phone,
      investmentBudget,
      propertyId,
      preferredConfig,
      financingMode,
      message,
    });

    const db = getDb();
    const res = db
      .prepare(
        `INSERT INTO inquiries (
          user_id, property_id, name, email, phone, city,
          investment_budget, investment_goal, financing_mode,
          preferred_config, visit_slot, message, status, lead_score
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        user?.id ?? null,
        propertyId,
        name,
        email,
        phone,
        city,
        investmentBudget,
        investmentGoal,
        financingMode,
        preferredConfig,
        visitSlot,
        message || "Requesting private wealth briefing, floor layouts & site inspection.",
        "Scheduled",
        leadScore
      );

    return NextResponse.json(
      {
        inquiry: {
          id: Number(res.lastInsertRowid),
          name,
          email,
          phone,
          city,
          investmentBudget,
          investmentGoal,
          financingMode,
          preferredConfig,
          visitSlot,
          leadScore,
          status: "Scheduled",
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/inquiries error:", err);
    return NextResponse.json({ error: "Failed to submit inquiry" }, { status: 500 });
  }
}
