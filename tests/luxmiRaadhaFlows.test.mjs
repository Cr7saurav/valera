import test from "node:test";
import assert from "node:assert/strict";
import { createJiti } from "jiti";

const jiti = createJiti(import.meta.url);
const taxonomy = await jiti.import("../src/lib/placeTaxonomy.ts");
const media = await jiti.import("../src/lib/mediaManifest.ts");

test("Gaya Ji and Bodh Gaya remain strictly separate localities and destinations", () => {
  assert.equal(taxonomy.resolveDestinationSlug("Gaya Ji"), "gaya-ji");
  assert.equal(taxonomy.resolveDestinationSlug("Bodh Gaya"), "bodh-gaya");
  assert.equal(taxonomy.resolveDestinationSlug("bodhgaya"), "bodh-gaya");
  assert.equal(taxonomy.resolveDestinationSlug("Munger Bihar"), "munger");
  assert.equal(taxonomy.resolveDestinationSlug("Garh Mukteshwar"), "garhmukteshwar");

  const gayaSample = {
    city: "Gaya Ji",
    microMarket: "Vishnupad Road",
    title: "Plot near Gaya Ji",
    assetClass: "Plot",
  };
  assert.equal(taxonomy.matchesDestination(gayaSample, "gaya-ji"), true);
  assert.equal(taxonomy.matchesDestination(gayaSample, "bodh-gaya"), false);

  const bodhSample = {
    city: "Bodh Gaya",
    microMarket: "Sujata Bypass",
    title: "Plot in Bodh Gaya",
    assetClass: "Plot",
  };
  assert.equal(taxonomy.matchesDestination(bodhSample, "bodh-gaya"), true);
  assert.equal(taxonomy.matchesDestination(bodhSample, "gaya-ji"), false);
});

test("Munger & Sector 150 Commercial preserve honest media & missing-photo flags", () => {
  const munger = taxonomy.DEFAULT_DESTINATIONS.find((d) => d.slug === "munger");
  assert.ok(munger, "Munger origin destination must exist");
  assert.equal(munger.isPrimaryOrigin, true);
  assert.equal(munger.heroImage, null, "Munger must not use a fake stock image");

  const shootGaps = media.LOCATION_SHOOT_LIST;
  assert.ok(
    shootGaps.some((g) => g.destinationOrSlug.toLowerCase().includes("munger")),
    "Missing shoot list must document Munger"
  );
  assert.ok(
    shootGaps.some((g) => g.destinationOrSlug.toLowerCase().includes("150")),
    "Missing shoot list must document Sector 150 Commercial"
  );

  const caption = media.resolveMediaCaption("/images/sector150-skyline.jpg", "Fallback");
  assert.ok(caption.caption.includes("context"), "Context imagery must be labelled honestly");
});

const geoNet = await jiti.import("../src/lib/geoContextNetwork.ts");

test("3D surrounding context includes neighbouring societies, metro, expressway, railway & airport", () => {
  const sec150Prop = {
    id: 1,
    slug: "tata-eureka-park-sector-150-noida",
    title: "Tata Eureka Park — Sector 150, Noida",
    assetClass: "Residential",
    city: "Noida",
    state: "Uttar Pradesh",
    microMarket: "Sector 150 Sports City",
    latitude: 28.4235,
    longitude: 77.4888,
    nearbyProjects: ["Godrej Nest", "Ace Parkway", "Eldeco Live by the Greens"],
  };
  const nodes = geoNet.buildSurroundingContextForProperty(sec150Prop);
  const kinds = new Set(nodes.map((n) => n.kind));
  assert.ok(kinds.has("society"), "Must include neighbouring societies");
  assert.ok(kinds.has("metro"), "Must include nearest metro");
  assert.ok(kinds.has("expressway"), "Must include nearest expressway");
  assert.ok(kinds.has("railway"), "Must include nearest railway station");
  assert.ok(kinds.has("airport"), "Must include nearest airport");
  assert.ok(nodes.some((n) => n.name.includes("148")), "Sector 150 must surface Sector 148 Metro");
});

const matchEngine = await jiti.import("../src/lib/matchEngine.ts");

test("Intelligent Match & Concierge enforce FEMA NRI Agricultural exclusion and ₹50L constraints", () => {
  const dehradun = taxonomy.DEFAULT_DESTINATIONS.find((d) => d.slug === "dehradun");
  assert.ok(dehradun, "Dehradun destination must exist in taxonomy");

  const sampleProps = [
    {
      id: 1,
      slug: "maxpine-skyline-aero-homes-jattari-jewar",
      title: "Maxpine Skyline Aero Homes",
      assetClass: "Plot",
      city: "Jattari / Jewar",
      state: "Uttar Pradesh",
      microMarket: "NH-334D Airport Belt",
      latitude: 28.0558,
      longitude: 77.674,
      areaDisplay: "100 sq.yd",
      unitLabel: "sq.yd",
      entryRateInr: 45000,
      minInvestmentInr: 4500000,
      rentalYieldPct: 0,
      appreciationPct: 16.5,
      titleStatus: "Verified Clear",
      reraOrApprovalId: "DTP / Registered",
      sourceBenchmark: "Registry benchmark",
      connectivity: [{ label: "Jewar Airport", distance: "18 km" }],
      publishStatus: "published",
    },
    {
      id: 2,
      slug: "jim-corbett-managed-agro-eco-estates",
      title: "Jim Corbett Managed Agro Estates",
      assetClass: "Agriculture Land",
      city: "Ramnagar",
      state: "Uttarakhand",
      microMarket: "Dhikuli Orchard Belt",
      latitude: 29.45,
      longitude: 79.13,
      areaDisplay: "1,000 sq.yd",
      unitLabel: "sq.yd",
      entryRateInr: 4500,
      minInvestmentInr: 4500000,
      rentalYieldPct: 3.5,
      appreciationPct: 11,
      titleStatus: "Verified Clear",
      reraOrApprovalId: "7-12 / Revenue",
      sourceBenchmark: "Corbett revenue",
      connectivity: [{ label: "Ramnagar", distance: "12 km" }],
      publishStatus: "published",
    },
  ];

  // Test Case 1: ₹50L buyer wanting residential plot
  const residentRes = matchEngine.runIntelligentLandMatch(sampleProps, {
    goal: "dream-home",
    totalBudgetInr: 5000000,
    immediateCapitalInr: 5000000,
    monthlyEmiCeilingInr: 0,
    holdingYears: 5,
    destinationSlugs: ["all"],
    priorities: ["appreciation"],
    residencyStatus: "resident-indian",
    weights: { appreciation: 40, peaceAndNature: 25, connectivity: 20, cashflowAndLiquidity: 15 },
  });
  assert.equal(residentRes.matches.length, 1);
  assert.equal(residentRes.matches[0].property.assetClass, "Plot");

  // Test Case 5: NRI asking for farmland -> blocked under FEMA
  const nriFarm = matchEngine.runIntelligentLandMatch(sampleProps, {
    goal: "agriculture",
    totalBudgetInr: 10000000,
    immediateCapitalInr: 10000000,
    monthlyEmiCeilingInr: 0,
    holdingYears: 5,
    destinationSlugs: ["all"],
    priorities: ["nature"],
    residencyStatus: "nri-oci",
    weights: { appreciation: 25, peaceAndNature: 50, connectivity: 15, cashflowAndLiquidity: 10 },
  });
  assert.ok(nriFarm.femaDisclosure && nriFarm.femaDisclosure.includes("FEMA"));
  assert.ok(!nriFarm.matches.some((m) => m.property.assetClass === "Agriculture Land"));

  // Concierge NRI farmland safety check
  const conciergeNri = matchEngine.answerConciergeQuery("Can NRI buy orchard farmland?", sampleProps, taxonomy.DEFAULT_DESTINATIONS);
  assert.ok(conciergeNri.answer.includes("FEMA"));
});
