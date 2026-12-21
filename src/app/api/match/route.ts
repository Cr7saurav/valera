import { NextRequest, NextResponse } from "next/server";
import { listPublishedProperties } from "@/lib/db";
import { runIntelligentLandMatch, type InvestorOnboardingPrefs } from "@/lib/matchEngine";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Partial<InvestorOnboardingPrefs>;
    const properties = listPublishedProperties();

    const prefs: InvestorOnboardingPrefs = {
      goal: body.goal || "wealth",
      totalBudgetInr: Math.max(0, Number(body.totalBudgetInr) || 10_000_000),
      immediateCapitalInr: Math.max(0, Number(body.immediateCapitalInr) || 3_000_000),
      monthlyEmiCeilingInr: Math.max(0, Number(body.monthlyEmiCeilingInr) || 100_000),
      holdingYears: Math.max(1, Number(body.holdingYears) || 5),
      destinationSlugs: Array.isArray(body.destinationSlugs) && body.destinationSlugs.length > 0
        ? body.destinationSlugs
        : ["all"],
      priorities: Array.isArray(body.priorities) ? body.priorities : ["appreciation"],
      residencyStatus: body.residencyStatus || "resident-indian",
      weights: {
        appreciation: Number(body.weights?.appreciation ?? 40),
        peaceAndNature: Number(body.weights?.peaceAndNature ?? 25),
        connectivity: Number(body.weights?.connectivity ?? 20),
        cashflowAndLiquidity: Number(body.weights?.cashflowAndLiquidity ?? 15),
      },
    };

    const result = runIntelligentLandMatch(properties, prefs);
    return NextResponse.json(result);
  } catch (error) {
    console.error("Match engine error:", error);
    return NextResponse.json({ error: "Failed to run land match evaluation" }, { status: 400 });
  }
}
