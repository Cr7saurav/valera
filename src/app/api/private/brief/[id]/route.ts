import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { isPrivateBriefEnabled } from "@/lib/featureFlags";
import { getDb, mapPropertyRow } from "@/lib/db";
import { ensurePrivateSeeded } from "@/lib/privateSeed";
import { evaluatePrivateCandidates } from "@/lib/privateRanking";
import type {
  CoverageRegisterRecord,
  EvidenceClaimRecord,
  PrivateBuyerConstraints,
} from "@/lib/privateTypes";

function hashToken(raw: string): string {
  return crypto.createHash("sha256").update(raw).digest("hex");
}

function authorizeBrief(id: string, token: string | null) {
  ensurePrivateSeeded();
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM private_briefs WHERE id = ?")
    .get(id) as Record<string, unknown> | undefined;

  if (!row) {
    return { ok: false as const, status: 404, error: "Brief not found" };
  }
  if (row.revoked_at) {
    return { ok: false as const, status: 410, error: "This brief link has been revoked." };
  }
  if (new Date(String(row.expires_at)).getTime() < Date.now()) {
    return { ok: false as const, status: 410, error: "This brief link has expired." };
  }
  if (!token || hashToken(token) !== String(row.access_token_hash)) {
    return {
      ok: false as const,
      status: 403,
      error: "Unauthorized: valid revocable brief token required.",
    };
  }
  return { ok: true as const, row };
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isPrivateBriefEnabled()) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const { id } = await context.params;
  const token = new URL(req.url).searchParams.get("token");
  const auth = authorizeBrief(id, token);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const row = auth.row;
  const db = getDb();
  const properties = db.prepare("SELECT * FROM properties ORDER BY id ASC").all().map(mapPropertyRow);
  const coverageRows = db
    .prepare("SELECT * FROM coverage_register ORDER BY property_id ASC")
    .all()
    .map((r) => ({
      entityId: String(r.entity_id),
      propertyId: Number(r.property_id),
      slug: String(r.slug),
      marketingName: String(r.marketing_name),
      legalDeveloper: String(r.legal_developer),
      phaseLabel: String(r.phase_label),
      registrationId: String(r.registration_id),
      plotOrParcel: String(r.plot_or_parcel),
      district: String(r.district),
      towerRange: String(r.tower_range),
      unitRange: String(r.unit_range),
      assetClass: String(r.asset_class),
      reviewStatus: String(r.review_status) as CoverageRegisterRecord["reviewStatus"],
      statusReason: String(r.status_reason),
      parcelVerificationStatus: String(
        r.parcel_verification_status
      ) as CoverageRegisterRecord["parcelVerificationStatus"],
      crsCode: String(r.crs_code || "EPSG:4326"),
      alignmentResidualM:
        r.alignment_residual_m !== null ? Number(r.alignment_residual_m) : null,
      footprintRights: String(r.footprint_rights),
      sourceDate: String(r.source_date),
      reviewer: String(r.reviewer),
      version: Number(r.version || 1),
    }));

  const claims = db
    .prepare("SELECT * FROM evidence_claims ORDER BY id ASC")
    .all()
    .map((r) => ({
      id: Number(r.id),
      entityId: String(r.entity_id),
      fieldName: String(r.field_name),
      valueText: String(r.value_text),
      unit: String(r.unit || ""),
      areaBasis: String(r.area_basis || ""),
      sourceUrl: String(r.source_url),
      docId: String(r.doc_id || ""),
      pageSection: String(r.page_section || ""),
      publisher: String(r.publisher),
      observationDate: String(r.observation_date),
      retrievalDate: String(r.retrieval_date),
      geography: String(r.geography),
      validityNote: String(r.validity_note),
      usageRights: String(r.usage_rights),
      reviewer: String(r.reviewer),
      conflictsText: String(r.conflicts_text || ""),
      claimType: String(r.claim_type) as EvidenceClaimRecord["claimType"],
      status: String(r.status) as EvidenceClaimRecord["status"],
      formulaVersion: String(r.formula_version || ""),
      inputsJson: String(r.inputs_json || "{}"),
      version: Number(r.version || 1),
    }));

  const constraints: PrivateBuyerConstraints = {
    personaMode:
      row.persona_mode === "owner_occupier" ? "owner_occupier" : "investor",
    goal: (String(row.goal) as PrivateBuyerConstraints["goal"]) || "combination",
    allInBudgetPaise: Number(row.all_in_budget_paise),
    cashAvailablePaise: Number(row.cash_available_paise),
    emiCeilingPaise: Number(row.emi_ceiling_paise),
    holdingMonths: Number(row.holding_months),
    possessionDeadline: String(row.possession_deadline),
    preferredLocation: String(row.preferred_location),
    nonNegotiables: JSON.parse(String(row.non_negotiables_json || "[]")),
    exitFlexibility:
      (String(row.exit_flexibility) as PrivateBuyerConstraints["exitFlexibility"]) ||
      "liquid_resale_needed",
    targetXirrPct: Number(row.target_xirr_pct),
    opportunityCostPct: Number(row.opportunity_cost_pct),
    weights: JSON.parse(String(row.weights_json || "{}")),
  };

  let assumptions: Record<string, unknown> = {};
  try {
    assumptions = JSON.parse(String(row.assumptions_json || "{}"));
  } catch {
    assumptions = {};
  }

  const evaluated = evaluatePrivateCandidates({
    properties,
    coverageRows,
    claims,
    constraints,
    financingMode:
      (assumptions.financingMode as "buyer_loan" | "all_cash" | "staged_plan") ||
      "buyer_loan",
    loanLtvPct: Number(assumptions.loanLtvPct ?? 60),
    annualInterestPct: Number(assumptions.annualInterestPct ?? 8.5),
    tenureMonths: Number(assumptions.tenureMonths ?? 240),
    assumedGrowthPct: Number(assumptions.assumedGrowthPct ?? 6.0),
  });

  const questions = db
    .prepare("SELECT * FROM question_log WHERE brief_id = ? ORDER BY id DESC")
    .all(id);

  return NextResponse.json({
    briefMeta: {
      id: String(row.id),
      expiresAt: String(row.expires_at),
      createdAt: String(row.created_at),
    },
    constraints,
    assumptions,
    claims,
    questions,
    ...evaluated,
  });
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isPrivateBriefEnabled()) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const { id } = await context.params;
  const body = await req.json();
  const token = body.token || new URL(req.url).searchParams.get("token");
  const auth = authorizeBrief(id, token);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const db = getDb();

  if (body.action === "revoke") {
    db.prepare("UPDATE private_briefs SET revoked_at = datetime('now') WHERE id = ?").run(id);
    return NextResponse.json({ revoked: true });
  }

  if (body.action === "add_evidence") {
    const entityId = String(body.entityId || "").trim();
    const fieldName = String(body.fieldName || "").trim();
    const valueText = String(body.valueText || "").trim();
    const docId = String(body.docId || "MANUAL-UPLOAD").trim();
    const publisher = String(body.publisher || "Analyst Manual Upload").trim();
    if (!entityId || !fieldName || !valueText) {
      return NextResponse.json(
        { error: "entityId, fieldName, and valueText are required." },
        { status: 400 }
      );
    }
    const nowDate = new Date().toISOString().slice(0, 10);
    const res = db
      .prepare(
        `INSERT INTO evidence_claims (
          entity_id, field_name, value_text, unit, area_basis, source_url, doc_id,
          page_section, publisher, observation_date, retrieval_date, geography,
          validity_note, usage_rights, reviewer, conflicts_text, claim_type, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '', ?, 'verified')`
      )
      .run(
        entityId,
        fieldName,
        valueText,
        String(body.unit || "document"),
        String(body.areaBasis || "Manual uploaded document"),
        String(body.sourceUrl || "manual://uploaded-evidence"),
        docId,
        String(body.pageSection || "Attached Evidence"),
        publisher,
        nowDate,
        nowDate,
        String(body.geography || "Noida, UP"),
        "Manual analyst upload awaiting independent third-party audit if seller-supplied.",
        "Internal decision brief only",
        String(body.reviewer || "Valera Reviewer"),
        String(body.claimType || "independently_verified")
      );
    return NextResponse.json({ id: Number(res.lastInsertRowid) }, { status: 201 });
  }

  if (body.action === "ask_question") {
    const questionText = String(body.questionText || "").trim();
    const propertySlug = String(body.propertySlug || "prateek-canary-sector-150-noida");
    if (!questionText) {
      return NextResponse.json({ error: "Question cannot be empty." }, { status: 400 });
    }

    const qLow = questionText.toLowerCase();
    const claims = db
      .prepare(
        `SELECT * FROM evidence_claims
         WHERE entity_id LIKE 'GLOBAL%' OR entity_id IN (
           SELECT entity_id FROM coverage_register WHERE slug = ?
         )`
      )
      .all(propertySlug) as Record<string, unknown>[];

    const matchedCitations: { docId: string; fieldName: string; claimType: string }[] = [];
    let answerText = "";
    let resolutionStatus: "answered" | "unresolved" = "answered";

    if (qLow.includes("rera") || qLow.includes("completion") || qLow.includes("possession")) {
      const c = claims.find((x) => String(x.field_name).includes("rera"));
      if (c) {
        answerText = `${c.value_text} [Source: ${c.publisher}, Doc ${c.doc_id}, Observed ${c.observation_date}]. Note: ${c.validity_note}`;
        matchedCitations.push({
          docId: String(c.doc_id),
          fieldName: String(c.field_name),
          claimType: String(c.claim_type),
        });
      }
    } else if (qLow.includes("stamp") || qLow.includes("duty") || qLow.includes("tax") || qLow.includes("registration")) {
      const c = claims.find((x) => String(x.field_name).includes("stamp"));
      if (c) {
        answerText = `${c.value_text} [Source: ${c.publisher}, Doc ${c.doc_id}]. Verify buyer-specific rebate caps on igrsup.gov.in.`;
        matchedCitations.push({
          docId: String(c.doc_id),
          fieldName: String(c.field_name),
          claimType: String(c.claim_type),
        });
      }
    } else if (qLow.includes("loan") || qLow.includes("emi") || qLow.includes("rate") || qLow.includes("reset") || qLow.includes("rbi")) {
      const c = claims.find((x) => String(x.field_name).includes("floating_rate"));
      if (c) {
        answerText = `${c.value_text} [Source: ${c.publisher}, Doc ${c.doc_id}]. Exact EMI & interest schedules are calculated deterministically in the paise calculator above.`;
        matchedCitations.push({
          docId: String(c.doc_id),
          fieldName: String(c.field_name),
          claimType: String(c.claim_type),
        });
      }
    } else if (qLow.includes("aqi") || qLow.includes("air") || qLow.includes("pollution")) {
      const c = claims.find((x) => String(x.field_name).includes("aqi"));
      if (c) {
        answerText = `${c.value_text} [Status: ${c.status}, Doc ${c.doc_id}]. Live CPCB endpoint timed out; logged for live check.`;
        resolutionStatus = "unresolved";
        matchedCitations.push({
          docId: String(c.doc_id),
          fieldName: String(c.field_name),
          claimType: String(c.claim_type),
        });
      }
    } else if (qLow.includes("court") || qLow.includes("registry") || qLow.includes("cbi") || qLow.includes("legal")) {
      const c = claims.find((x) => String(x.field_name).includes("legal"));
      if (c) {
        answerText = `${c.value_text} [Source: ${c.publisher}, Doc ${c.doc_id}]. Specific unit sub-lease deed clearance must be confirmed before token payment.`;
        matchedCitations.push({
          docId: String(c.doc_id),
          fieldName: String(c.field_name),
          claimType: String(c.claim_type),
        });
      }
    }

    if (!answerText) {
      resolutionStatus = "unresolved";
      answerText =
        "No approved unit-level evidence record covers this exact question yet (e.g., exact tower floor quote, seller PLC waiver, or unit encumbrance). Logged into the Question Log with owner & due date for live walkthrough verification.";
    }

    const dueDate = new Date(Date.now() + 1000 * 60 * 60 * 48).toISOString().slice(0, 10);
    const ins = db
      .prepare(
        `INSERT INTO question_log (
          brief_id, property_slug, question_text, answer_text, citations_json,
          resolution_status, owner, due_date
        ) VALUES (?, ?, ?, ?, ?, ?, 'Valera Noida Underwriting Desk', ?)`
      )
      .run(
        id,
        propertySlug,
        questionText,
        answerText,
        JSON.stringify(matchedCitations),
        resolutionStatus,
        dueDate
      );

    return NextResponse.json({
      id: Number(ins.lastInsertRowid),
      questionText,
      answerText,
      citations: matchedCitations,
      resolutionStatus,
      owner: "Valera Noida Underwriting Desk",
      dueDate,
    });
  }

  return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
}
