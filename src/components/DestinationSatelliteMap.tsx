"use client";

import type { Property } from "@/lib/types";
import { DynamicPropertyMap } from "./DynamicPropertyMap";

export function DestinationSatelliteMap({
  name,
  state,
  latitude,
  longitude,
  parcels,
}: {
  name: string;
  state: string;
  latitude: number;
  longitude: number;
  parcels: Property[];
}) {
  const markers: Property[] =
    parcels.length > 0
      ? parcels
      : [
          {
            id: 999901,
            slug: name.toLowerCase().replace(/\s+/g, "-"),
            title: `${name}, ${state} — Verified Corridor Anchor`,
            assetClass: "Plot",
            city: name,
            state,
            microMarket: `${name} Regional Reference Point`,
            latitude,
            longitude,
            areaDisplay: "Destination Anchor (0 open parcels)",
            unitLabel: "sq.ft",
            entryRateInr: 0,
            marketBenchmarkInr: 0,
            catalystTag: "Regional Context",
            sourceBenchmark: "Verified Coordinates",
            nearbyProjects: [],
            developerName: "The House of Luxmi & Raadha",
            developerSlug: "luxmi-raadha",
            projectStatus: "Monitoring",
            projectTheme: "Destination Anchor",
            reraOrApprovalId: "Destination Context Only",
            unitConfigurations: "",
            allInChargesNote: "",
            projectUniqueness: "",
            investorVerdict: "",
            floorPlans: [],
            currentRentalInfo: "",
            appreciationThesis: "",
            connectivity: [],
            upcomingProjects: [],
            totalValuationInr: 0,
            minInvestmentInr: 0,
            targetIrr: 0,
            rentalYieldPct: 0,
            appreciationPct: 0,
            holdingPeriodYears: 3,
            occupancyPct: 0,
            fundedPct: 0,
            riskTier: "Core",
            titleStatus: "Destination Reference Coordinates",
            summary: `Live satellite map centered at ${name}, ${state} (${latitude.toFixed(4)}° N, ${longitude.toFixed(4)}° E).`,
            highlights: [],
            imageUrl: "/images/munger-ganga-yoga-hero.jpg",
            isFeatured: false,
            createdAt: "2026-12-19",
          },
        ];

  return (
    <div className="overflow-hidden rounded-2xl border border-[#172820]/15 bg-[#FCFAF6]">
      <DynamicPropertyMap
        properties={markers}
        selectedPropertyId={markers[0]?.id}
        singlePropertyMode
        heightClass="h-[420px]"
      />
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#172820]/10 bg-[#F7F3EA] px-4 py-2.5 text-[11px] text-[#4C5851]">
        <span>
          Live Esri World Imagery Satellite Layer · Anchored at {latitude.toFixed(4)}° N, {longitude.toFixed(4)}° E
        </span>
        <span>Zoom, pan, or toggle Street Atlas directly on map</span>
      </div>
    </div>
  );
}
