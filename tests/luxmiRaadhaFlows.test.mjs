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
