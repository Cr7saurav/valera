import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb, mapPropertyRow } from "@/lib/db";
import { calculateRoiProjection } from "@/lib/roi";
import type { AssetClass } from "@/lib/types";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = getDb();
    const rows = db
      .prepare(
        `SELECT p.*, p.created_at as prop_created_at,
                i.id as inv_id, i.user_id, i.property_id, i.amount_inr,
                i.holding_years, i.reinvest_yield, i.projected_value_inr,
                i.status, i.created_at as inv_created_at
         FROM investments i
         JOIN properties p ON i.property_id = p.id
         WHERE i.user_id = ?
         ORDER BY i.created_at DESC, i.id DESC`
      )
      .all(user.id);

    const investments = rows.map((row) => {
      const property = mapPropertyRow({
        ...row,
        id: row.property_id,
        created_at: row.prop_created_at,
      });
      return {
        id: Number(row.inv_id),
        userId: Number(row.user_id),
        propertyId: Number(row.property_id),
        amountInr: Number(row.amount_inr),
        holdingYears: Number(row.holding_years),
        reinvestYield: Boolean(row.reinvest_yield),
        projectedValueInr: Number(row.projected_value_inr),
        status: String(row.status),
        createdAt: String(row.inv_created_at),
        property,
      };
    });

    const totalInvested = investments.reduce((acc, inv) => acc + inv.amountInr, 0);
    const projectedPortfolioValue = investments.reduce(
      (acc, inv) => acc + inv.projectedValueInr,
      0
    );
    const annualRentalIncome = investments.reduce(
      (acc, inv) => acc + Math.round((inv.amountInr * inv.property.rentalYieldPct) / 100),
      0
    );
    const weightedIrr =
      totalInvested > 0
        ? Number(
            (
              investments.reduce(
                (acc, inv) => acc + inv.amountInr * inv.property.targetIrr,
                0
              ) / totalInvested
            ).toFixed(2)
          )
        : 0;

    const allocationMap: Record<string, number> = {};
    for (const inv of investments) {
      const cls: AssetClass = inv.property.assetClass;
      allocationMap[cls] = (allocationMap[cls] || 0) + inv.amountInr;
    }

    return NextResponse.json({
      investments,
      summary: {
        totalInvested,
        projectedPortfolioValue,
        projectedNetProfit: projectedPortfolioValue - totalInvested,
        annualRentalIncome,
        weightedIrr,
        holdingsCount: investments.length,
        allocationByAssetClass: allocationMap,
      },
    });
  } catch (err) {
    console.error("GET /api/investments error:", err);
    return NextResponse.json({ error: "Failed to load portfolio" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Please sign in to reserve an investment allocation." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const propertyId = Number(body.propertyId);
    const amountInr = Number(body.amountInr);
    const holdingYears = Number(body.holdingYears || 5);
    const reinvestYield = body.reinvestYield !== false;

    if (!Number.isFinite(propertyId) || !Number.isFinite(amountInr)) {
      return NextResponse.json({ error: "Invalid investment payload" }, { status: 400 });
    }

    const db = getDb();
    const propRow = db.prepare("SELECT * FROM properties WHERE id = ?").get(propertyId);
    if (!propRow) {
      return NextResponse.json({ error: "Property not found" }, { status: 404 });
    }

    const prop = mapPropertyRow(propRow);
    if (amountInr < prop.minInvestmentInr) {
      return NextResponse.json(
        { error: `Minimum allocation for this asset is ₹${prop.minInvestmentInr.toLocaleString("en-IN")}.` },
        { status: 400 }
      );
    }

    const projection = calculateRoiProjection({
      principal: amountInr,
      years: holdingYears,
      rentalYieldPct: prop.rentalYieldPct,
      appreciationPct: prop.appreciationPct,
      reinvestYield,
    });

    const res = db
      .prepare(
        `INSERT INTO investments (
          user_id, property_id, amount_inr, holding_years, reinvest_yield, projected_value_inr, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        user.id,
        prop.id,
        Math.round(amountInr),
        projection.years,
        reinvestYield ? 1 : 0,
        projection.finalTotalWealth,
        "Active"
      );

    // Update funded_pct smoothly
    const addedPct = Math.max(
      1,
      Math.round((amountInr / prop.totalValuationInr) * 100)
    );
    const nextFunded = Math.min(100, prop.fundedPct + addedPct);
    db.prepare("UPDATE properties SET funded_pct = ? WHERE id = ?").run(nextFunded, prop.id);

    return NextResponse.json(
      {
        investment: {
          id: Number(res.lastInsertRowid),
          propertyId: prop.id,
          amountInr: Math.round(amountInr),
          holdingYears: projection.years,
          reinvestYield,
          projectedValueInr: projection.finalTotalWealth,
          status: "Active",
        },
        projection,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/investments error:", err);
    return NextResponse.json({ error: "Failed to record investment" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const id = Number(body.id);
    if (!Number.isFinite(id)) {
      return NextResponse.json({ error: "Invalid investment id" }, { status: 400 });
    }

    const db = getDb();
    const existing = db
      .prepare(
        `SELECT i.*, p.min_investment_inr, p.rental_yield_pct, p.appreciation_pct
         FROM investments i
         JOIN properties p ON i.property_id = p.id
         WHERE i.id = ? AND i.user_id = ?`
      )
      .get(id, user.id) as Record<string, unknown> | undefined;

    if (!existing) {
      return NextResponse.json({ error: "Investment not found" }, { status: 404 });
    }

    const amountInr =
      body.amountInr !== undefined ? Number(body.amountInr) : Number(existing.amount_inr);
    const holdingYears =
      body.holdingYears !== undefined
        ? Number(body.holdingYears)
        : Number(existing.holding_years);
    const reinvestYield =
      body.reinvestYield !== undefined
        ? Boolean(body.reinvestYield)
        : Boolean(existing.reinvest_yield);

    const minTicket = Number(existing.min_investment_inr);
    if (!Number.isFinite(amountInr) || amountInr < minTicket) {
      return NextResponse.json(
        { error: `Minimum allocation is ₹${minTicket.toLocaleString("en-IN")}.` },
        { status: 400 }
      );
    }

    const projection = calculateRoiProjection({
      principal: amountInr,
      years: holdingYears,
      rentalYieldPct: Number(existing.rental_yield_pct),
      appreciationPct: Number(existing.appreciation_pct),
      reinvestYield,
    });

    db.prepare(
      `UPDATE investments
       SET amount_inr = ?, holding_years = ?, reinvest_yield = ?, projected_value_inr = ?
       WHERE id = ? AND user_id = ?`
    ).run(
      Math.round(amountInr),
      projection.years,
      reinvestYield ? 1 : 0,
      projection.finalTotalWealth,
      id,
      user.id
    );

    return NextResponse.json({
      investment: {
        id,
        amountInr: Math.round(amountInr),
        holdingYears: projection.years,
        reinvestYield,
        projectedValueInr: projection.finalTotalWealth,
      },
      projection,
    });
  } catch (err) {
    console.error("PATCH /api/investments error:", err);
    return NextResponse.json({ error: "Failed to update investment" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = Number(searchParams.get("id"));
    if (!Number.isFinite(id)) {
      return NextResponse.json({ error: "Invalid investment id" }, { status: 400 });
    }

    const db = getDb();
    const res = db
      .prepare("DELETE FROM investments WHERE id = ? AND user_id = ?")
      .run(id, user.id);

    if (res.changes === 0) {
      return NextResponse.json({ error: "Investment not found" }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/investments error:", err);
    return NextResponse.json({ error: "Failed to remove investment" }, { status: 500 });
  }
}
