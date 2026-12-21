/**
 * End-to-end HTTP & DB verification script against live local Next.js build at http://localhost:3000.
 * Verifies all 8 Section 8 contract journeys and cleans up temporary test records cleanly.
 */
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import path from "node:path";

const BASE = "http://localhost:3000";
const DB_PATH = path.join(process.cwd(), "data", "valera.db");

async function request(p, init = {}) {
  const res = await fetch(`${BASE}${p}`, init);
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = null;
  }
  return { status: res.status, headers: res.headers, text, json };
}

async function run() {
  console.log("Running 8-journey HTTP + SQLite integration contract tests...");

  // 1. Munger origin + empty destination + double-submit deduplication
  const mungerHtml = await request("/destinations/munger");
  assert.equal(mungerHtml.status, 200);
  assert.ok(mungerHtml.text.includes("Munger, Bihar"), "Munger page must display Munger origin");
  assert.ok(mungerHtml.text.includes("0 verified land parcels"), "Munger must show honest 0 parcels notice");

  const testEmail = `verify-${Date.now()}@example.com`;
  const leadPayload = {
    name: "Ananya",
    email: testEmail,
    destinationSlug: "munger",
    intentType: "destination_interest",
    sourcePage: "e2e-test",
    marketingConsent: false,
  };
  const post1 = await request("/api/inquiries", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(leadPayload),
  });
  assert.equal(post1.status, 201, `Expected 201 for first lead, got ${post1.status}`);
  assert.equal(post1.json.deduplicated, false);

  const post2 = await request("/api/inquiries", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(leadPayload),
  });
  assert.equal(post2.status, 200, "Double-submit must deduplicate cleanly with HTTP 200");
  assert.equal(post2.json.deduplicated, true);

  // 2. Gaya Ji vs Bodh Gaya separation
  const gayaHtml = await request("/destinations/gaya-ji");
  const bodhHtml = await request("/destinations/bodh-gaya");
  assert.equal(gayaHtml.status, 200);
  assert.equal(bodhHtml.status, 200);
  assert.ok(gayaHtml.text.includes("Gaya Ji and Bodh Gaya are kept strictly separate"));

  // 3. Sector 150 Commercial route & honest missing subtype
  const sec150Html = await request("/commercial/noida-sector-150");
  assert.equal(sec150Html.status, 200);
  assert.ok(sec150Html.text.includes("0 verified commercial units inside Sector 150 boundary"));
  assert.ok(sec150Html.text.includes("Adjacent Noida Expressway Holdings"));

  // 4. Farm Land category route
  const farmHtml = await request("/land?assetClass=Agriculture%20Land");
  assert.equal(farmHtml.status, 200);
  assert.ok(farmHtml.text.includes("Farm Land"));

  // 5. ROI Scenario save -> reload -> price-change diff check
  const saveRoi = await request("/api/roi-scenarios", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      propertySlug: "maxpine-skyline-aero-homes-jattari-jewar",
      snapshotAskingPriceInr: 4_100_000, // deliberately older snapshot vs 4,500,000 live DB
      inputs: {
        purchasePriceInr: 5_000_000,
        entryCostsInr: 400_000,
        holdingCostsAnnualInr: 0,
        holdingCostsAtExitInr: 100_000,
        fixedSellingCostsInr: 100_000,
        sellingFeePct: 0,
        holdingYears: 2,
        targetExitPriceInr: 6_000_000,
        assumptionDate: "2026-12-19",
        assetCategory: "Land",
      },
    }),
  });
  assert.equal(saveRoi.status, 201);
  const token = saveRoi.json.shareToken;
  const loadedRoi = await request(`/api/roi-scenarios?token=${encodeURIComponent(token)}`);
  assert.equal(loadedRoi.status, 200);
  assert.equal(loadedRoi.json.scenario.priceChangedSinceSave, true, "Saved scenario must detect price diff");
  assert.equal(loadedRoi.json.scenario.result.breakEvenGrossSalePriceInr, 5_600_000);

  // 8. Unauthorized role isolation on Admin endpoints (401 without cookie, 403 for investor)
  const unauthAdmin = await request("/api/admin/destinations");
  assert.equal(unauthAdmin.status, 401, "Unauthenticated request to admin must be 401");

  const investorLogin = await request("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "investor@valera.in", password: "Valera@2026" }),
  });
  assert.equal(investorLogin.status, 200);
  const investorCookie = investorLogin.headers.get("set-cookie")?.split(";")[0] || "";
  const forbiddenAdmin = await request("/api/admin/destinations", {
    headers: { Cookie: investorCookie },
  });
  assert.equal(forbiddenAdmin.status, 403, "Investor must receive 403 on admin endpoints");

  // Sign in as Admin to test 6 (Withdrawn suppression) & 7 (Dynamic CMS destination without code change)
  const adminLogin = await request("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "admin@valera.in", password: "ValeraAdmin@2026" }),
  });
  assert.equal(adminLogin.status, 200);
  const adminCookie = adminLogin.headers.get("set-cookie")?.split(";")[0] || "";

  // 6. Mark offer withdrawn -> excluded from public API + 410 / unavailable on direct page
  const targetSlug = "prateek-canary-sector-150-noida";
  const withdrawRes = await request("/api/admin/properties", {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Cookie: adminCookie },
    body: JSON.stringify({ slug: targetSlug, publishStatus: "withdrawn" }),
  });
  assert.equal(withdrawRes.status, 200);

  const publicApi = await request("/api/properties");
  assert.equal(
    publicApi.json.properties.some((p) => p.slug === targetSlug),
    false,
    "Withdrawn property must not appear in public /api/properties"
  );
  const directApi = await request(`/api/properties/${targetSlug}`);
  assert.equal(directApi.status, 410, "Withdrawn property direct API must return 410 unavailable");
  const directPage = await request(`/property/${targetSlug}`);
  assert.ok(directPage.text.includes("currently unavailable"), "Direct URL must show unavailable notice");

  // Restore withdrawn parcel back to published!
  const restoreRes = await request("/api/admin/properties", {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Cookie: adminCookie },
    body: JSON.stringify({ slug: targetSlug, publishStatus: "published" }),
  });
  assert.equal(restoreRes.status, 200);

  // 7. CMS add new destination dynamically without code changes
  const testDestSlug = "ayodhya-cms-verify";
  const createDest = await request("/api/admin/destinations", {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: adminCookie },
    body: JSON.stringify({
      slug: testDestSlug,
      name: "Ayodhya Test",
      state: "Uttar Pradesh",
      collections: ["spiritual-wealth"],
      headline: "Ayodhya CMS test destination",
    }),
  });
  assert.equal(createDest.status, 201);
  const destPage = await request(`/destinations/${testDestSlug}`);
  assert.equal(destPage.status, 200, "New CMS destination must immediately resolve dynamically");

  // 9. Verify 4 Portals (/portals, /crm, /partner) + Partner submission -> Admin publish flow
  const portalsPage = await request("/portals");
  assert.equal(portalsPage.status, 200);
  const crmLogin = await request("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "crm@theholr.in", password: "CrmDesk@2026" }),
  });
  assert.equal(crmLogin.status, 200);
  const crmCookie = crmLogin.headers.get("set-cookie")?.split(";")[0] || "";
  const crmLeads = await request("/api/admin/leads", { headers: { Cookie: crmCookie } });
  assert.equal(crmLeads.status, 200, "CRM role must access CRM leads desk");
  const crmAdminBlock = await request("/api/admin/properties", { headers: { Cookie: crmCookie } });
  assert.equal(crmAdminBlock.status, 403, "CRM role must NOT alter Admin property controls");

  const partnerLogin = await request("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "partner@theholr.in", password: "Partner@2026" }),
  });
  assert.equal(partnerLogin.status, 200);
  const partnerCookie = partnerLogin.headers.get("set-cookie")?.split(";")[0] || "";
  const partnerSubmit = await request("/api/partner/properties", {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: partnerCookie },
    body: JSON.stringify({
      title: "Partner E2E Verification Plot",
      assetClass: "Plot",
      city: "Noida",
      state: "Uttar Pradesh",
      microMarket: "Sector 150 Belt",
      latitude: 28.423,
      longitude: 77.49,
      areaDisplay: "150 sq.yd",
      minInvestmentInr: 6_500_000,
      nearbyProjectsText: "Godrej Nest, Ace Parkway",
      gallery: [{ angle: "Frontage", url: "/images/luxmi-raadha-land-aerial.jpg", caption: "Frontage" }],
    }),
  });
  assert.equal(partnerSubmit.status, 201);
  assert.equal(partnerSubmit.json.listing.publishStatus, "review", "Partner listing must require Admin review");
  const partnerSlug = partnerSubmit.json.listing.slug;

  // 10. Project HOLR Master Spec Routes (/find-my-match, /compare, /legal, /land/*, /cities/*, /destinations/dehradun, /api/match, /api/concierge)
  for (const r of [
    "/find-my-match",
    "/compare",
    "/legal",
    "/our-story",
    "/roi-lab",
    "/emi-calculator",
    "/land/residential",
    "/land/agricultural",
    "/land/commercial",
    "/cities/noida",
    "/cities/munger",
    "/cities/dehradun",
    "/destinations/dehradun",
  ]) {
    const res = await request(r);
    assert.equal(res.status, 200, `Expected 200 for route ${r}, got ${res.status}`);
  }

  const holrAdmin = await request("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "admin@theholr.in", password: "HolrAdmin@2026" }),
  });
  assert.equal(holrAdmin.status, 200, "New HOLR admin credential must log in cleanly");

  const matchRes = await request("/api/match", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      goal: "agriculture",
      totalBudgetInr: 15_000_000,
      residencyStatus: "nri-oci",
    }),
  });
  assert.equal(matchRes.status, 200);
  assert.ok(matchRes.json.femaDisclosure && matchRes.json.femaDisclosure.includes("FEMA"));

  const conciergeRes = await request("/api/concierge", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query: "Compare Jewar and Noida for 5-year holding" }),
  });
  assert.equal(conciergeRes.status, 200);
  assert.ok(Array.isArray(conciergeRes.json.recommendations));

  // Clean up test rows directly in SQLite so DB remains pristine
  const db = new DatabaseSync(DB_PATH);
  db.prepare("DELETE FROM inquiries WHERE email = ?").run(testEmail);
  db.prepare("DELETE FROM roi_scenarios WHERE share_token = ?").run(token);
  db.prepare("DELETE FROM destinations WHERE slug = ?").run(testDestSlug);
  db.prepare("DELETE FROM properties WHERE slug = ?").run(partnerSlug);
  db.close();

  console.log("ALL 10 E2E CONTRACT JOURNEYS PASSED cleanly!");
}

run().catch((err) => {
  console.error("E2E contract test failed:", err);
  process.exit(1);
});
