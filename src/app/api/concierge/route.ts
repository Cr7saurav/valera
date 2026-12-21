import { NextRequest, NextResponse } from "next/server";
import { listPublishedDestinations, listPublishedProperties } from "@/lib/db";
import { answerConciergeQuery } from "@/lib/matchEngine";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { query?: string };
    const query = String(body.query || "").trim();
    if (!query || query.length < 2) {
      return NextResponse.json(
        { error: "Please enter a question about budget, destination, farmland, commercial yield, or comparison." },
        { status: 400 }
      );
    }

    const properties = listPublishedProperties();
    const destinations = listPublishedDestinations();
    const reply = answerConciergeQuery(query, properties, destinations);

    return NextResponse.json(reply);
  } catch (error) {
    console.error("Concierge API error:", error);
    return NextResponse.json(
      { error: "The House Concierge could not evaluate that request right now." },
      { status: 500 }
    );
  }
}
