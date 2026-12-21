"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Building2, CheckCircle2, ImagePlus, Plus, Trash2 } from "lucide-react";
import { formatInrCompact } from "@/lib/format";
import { ASSET_CLASSES, type AssetClass, type Property, type PropertyGalleryAngle, type User } from "@/lib/types";

export default function PartnerPortalPage() {
  const [user, setUser] = useState<User | null>(null);
  const [listings, setListings] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  // Auth form
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [authName, setAuthName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPhone, setAuthPhone] = useState("");
  const [authRole, setAuthRole] = useState<"broker" | "owner">("broker");
  const [authPassword, setAuthPassword] = useState("");
  const [authError, setAuthError] = useState("");

  // Property Submission Form
  const [title, setTitle] = useState("");
  const [assetClass, setAssetClass] = useState<AssetClass>("Plot");
  const [city, setCity] = useState("Noida");
  const [state, setState] = useState("Uttar Pradesh");
  const [microMarket, setMicroMarket] = useState("");
  const [latitude, setLatitude] = useState("28.4230");
  const [longitude, setLongitude] = useState("77.4900");
  const [areaDisplay, setAreaDisplay] = useState("150 sq.yd Freehold Corner");
  const [unitLabel, setUnitLabel] = useState("sq.yd");
  const [minInvestmentInr, setMinInvestmentInr] = useState("6500000");
  const [entryRateInr, setEntryRateInr] = useState("43300");
  const [reraOrApprovalId, setReraOrApprovalId] = useState("");
  const [ownerOrBrokerOrg, setOwnerOrBrokerOrg] = useState("");
  const [nearbyProjectsText, setNearbyProjectsText] = useState("");
  const [siteMapUrl, setSiteMapUrl] = useState("");
  const [summary, setSummary] = useState("");
  const [gallery, setGallery] = useState<PropertyGalleryAngle[]>([
    {
      angle: "Frontage",
      url: "/images/luxmi-raadha-land-aerial.jpg",
      caption: "Property frontage / corridor overview",
      provenance: "Partner Submission",
    },
  ]);

  const [submitting, setSubmitting] = useState(false);
  const [submitMsg, setSubmitMsg] = useState<string | null>(null);
  const [submitErr, setSubmitErr] = useState<string | null>(null);

  const loadListings = useCallback(async () => {
    setLoading(true);
    try {
      const meRes = await fetch("/api/auth/me");
      const meData = await meRes.json();
      const active: User | null = meData.user || null;
      setUser(active);
      if (active && (active.role === "broker" || active.role === "owner" || active.role === "admin")) {
        const res = await fetch("/api/partner/properties");
        if (res.ok) {
          const d = await res.json();
          setListings(d.listings || []);
        }
      } else {
        setListings([]);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadListings();
  }, [loadListings]);

  async function handleAuth(email: string, password: string, mode: "login" | "register") {
    setAuthError("");
    const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(
        mode === "login"
          ? { email, password }
          : { name: authName, email, phone: authPhone, city, password, role: authRole }
      ),
    });
    const data = await res.json();
    if (!res.ok) {
      setAuthError(data.error || "Authentication failed");
      return;
    }
    window.dispatchEvent(new Event("valera:auth-changed"));
    loadListings();
  }

  async function handleSubmitProperty(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setSubmitErr(null);
    setSubmitMsg(null);
    try {
      const res = await fetch("/api/partner/properties", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          assetClass,
          city,
          state,
          microMarket,
          latitude: Number(latitude),
          longitude: Number(longitude),
          areaDisplay,
          unitLabel,
          minInvestmentInr: Number(minInvestmentInr),
          entryRateInr: Number(entryRateInr),
          reraOrApprovalId,
          ownerOrBrokerOrg: ownerOrBrokerOrg || user?.name,
          nearbyProjectsText,
          siteMapUrl,
          summary,
          gallery,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitErr(data.error || "Could not submit property.");
        return;
      }
      setSubmitMsg(
        `Submitted "${data.listing.title}" with 3D model coordinates (${latitude}, ${longitude})! Status: ${data.listing.publishStatus?.toUpperCase()}.`
      );
      setTitle("");
      setMicroMarket("");
      setSummary("");
      loadListings();
    } catch {
      setSubmitErr("Network error submitting listing.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <div className="mx-auto max-w-6xl px-4 py-16 text-sm text-[#4C5851]">Loading Partner Portal...</div>;
  }

  const hasPartnerAccess =
    user && (user.role === "broker" || user.role === "owner" || user.role === "admin");

  if (!hasPartnerAccess) {
    return (
      <div className="mx-auto max-w-md px-4 py-12">
        <div className="rounded-2xl border border-[#172820]/15 bg-[#FCFAF6] p-6 sm:p-8">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#745834]">
            <Building2 className="h-3.5 w-3.5" />
            Portal 4 · Broker &amp; Property Owner Desk
          </span>
          <h1 className="font-display mt-2 text-3xl font-semibold text-[#172820]">
            List Land, Plots or Properties
          </h1>
          <p className="mt-1 text-xs text-[#4C5851]">
            Register as a Broker or direct Property Owner to submit parcels with multi-angle photos, floor/site maps, GPS pins, and instant 3D aerial view generation.
          </p>

          <button
            type="button"
            onClick={() => handleAuth("partner@theholr.in", "Partner@2026", "login")}
            className="lr-brass-pill mt-4 min-h-[42px] w-full rounded-lg px-4 text-xs font-semibold"
          >
            1-Click Demo Partner Login (Vikram Singh)
          </button>

          <div className="mt-5 flex gap-2 border-b border-[#172820]/10 pb-3 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setAuthMode("login")}
              className={`flex-1 rounded-lg py-2 ${authMode === "login" ? "bg-[#172820] text-[#FCFAF6]" : "bg-[#F7F3EA] text-[#172820]"}`}
            >
              Partner Sign In
            </button>
            <button
              type="button"
              onClick={() => setAuthMode("register")}
              className={`flex-1 rounded-lg py-2 ${authMode === "register" ? "bg-[#172820] text-[#FCFAF6]" : "bg-[#F7F3EA] text-[#172820]"}`}
            >
              Register Broker / Owner
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAuth(authEmail, authPassword, authMode);
            }}
            className="mt-4 space-y-3"
          >
            {authError && (
              <p className="rounded-lg bg-[#9B2C2C]/10 px-3 py-2 text-xs text-[#9B2C2C]">{authError}</p>
            )}
            {authMode === "register" && (
              <>
                <input
                  type="text"
                  required
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  placeholder="Full Name or Agency"
                  className="min-h-[42px] w-full rounded-lg border border-[#172820]/20 bg-[#FFFFFF] px-3 text-sm"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={authRole}
                    onChange={(e) => setAuthRole(e.target.value as "broker" | "owner")}
                    className="min-h-[42px] rounded-lg border border-[#172820]/20 bg-[#FFFFFF] px-3 text-xs font-semibold"
                  >
                    <option value="broker">Channel Broker</option>
                    <option value="owner">Direct Property Owner</option>
                  </select>
                  <input
                    type="tel"
                    value={authPhone}
                    onChange={(e) => setAuthPhone(e.target.value)}
                    placeholder="Phone (+91...)"
                    className="min-h-[42px] rounded-lg border border-[#172820]/20 bg-[#FFFFFF] px-3 text-sm"
                  />
                </div>
              </>
            )}
            <input
              type="email"
              required
              value={authEmail}
              onChange={(e) => setAuthEmail(e.target.value)}
              placeholder="partner@theholr.in"
              className="min-h-[42px] w-full rounded-lg border border-[#172820]/20 bg-[#FFFFFF] px-3 text-sm"
            />
            <input
              type="password"
              required
              value={authPassword}
              onChange={(e) => setAuthPassword(e.target.value)}
              placeholder="Password (min 6 chars)"
              className="min-h-[42px] w-full rounded-lg border border-[#172820]/20 bg-[#FFFFFF] px-3 text-sm"
            />
            <button type="submit" className="lr-ink-btn min-h-[44px] w-full rounded-lg text-xs font-semibold">
              {authMode === "login" ? "Sign in to Partner Portal" : "Create Broker / Owner Account"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 pb-20 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#172820]/12 pb-5">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#745834]">
            Portal 4 · Broker &amp; Property Owner Listing Desk ({user?.role.toUpperCase()})
          </span>
          <h1 className="font-display mt-1 text-3xl font-semibold text-[#172820]">
            Submit Property, Site Map &amp; 3D Coordinates
          </h1>
        </div>
        <Link
          href="/portals"
          className="inline-flex min-h-[40px] items-center rounded-lg border border-[#172820]/20 bg-[#F7F3EA] px-4 text-xs font-semibold text-[#172820]"
        >
          Switch Portal
        </Link>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Submission Form */}
        <form
          onSubmit={handleSubmitProperty}
          className="space-y-4 rounded-2xl border border-[#172820]/14 bg-[#FCFAF6] p-6 lg:col-span-7"
        >
          <h2 className="font-display text-2xl font-semibold text-[#172820]">
            New Property / Plot Submission
          </h2>
          <p className="text-xs text-[#4C5851]">
            Submissions enter Admin audit queue (`review`) unless submitted by an Admin, and automatically generate a proportional 3D model, surrounding metro/airport/railway transit bearings, and scaled site layout schematic.
          </p>

          {submitMsg && (
            <div className="flex items-start gap-2 rounded-lg border border-[#17634B]/35 bg-[#17634B]/10 p-3 text-xs text-[#17634B]">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{submitMsg}</span>
            </div>
          )}
          {submitErr && (
            <p className="rounded-lg bg-[#9B2C2C]/10 p-3 text-xs text-[#9B2C2C]">{submitErr}</p>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-[#172820]">Property / Project Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Ganga Darshan Residential Enclave — Munger"
                className="min-h-[42px] w-full rounded-lg border border-[#172820]/20 bg-[#FFFFFF] px-3 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#172820]">Asset Class *</label>
              <select
                value={assetClass}
                onChange={(e) => setAssetClass(e.target.value as AssetClass)}
                className="min-h-[42px] w-full rounded-lg border border-[#172820]/20 bg-[#FFFFFF] px-3 text-sm"
              >
                {ASSET_CLASSES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#172820]">Owner / Agency Name</label>
              <input
                type="text"
                value={ownerOrBrokerOrg}
                onChange={(e) => setOwnerOrBrokerOrg(e.target.value)}
                placeholder={user?.name || "Direct Owner / Agency"}
                className="min-h-[42px] w-full rounded-lg border border-[#172820]/20 bg-[#FFFFFF] px-3 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#172820]">City / District *</label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="min-h-[42px] w-full rounded-lg border border-[#172820]/20 bg-[#FFFFFF] px-3 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#172820]">State *</label>
              <input
                type="text"
                required
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="min-h-[42px] w-full rounded-lg border border-[#172820]/20 bg-[#FFFFFF] px-3 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-[#172820]">Micro-Market / Village / Sector *</label>
              <input
                type="text"
                required
                value={microMarket}
                onChange={(e) => setMicroMarket(e.target.value)}
                placeholder="e.g., Sector 150 Expressway / Kasim Bazar Munger"
                className="min-h-[42px] w-full rounded-lg border border-[#172820]/20 bg-[#FFFFFF] px-3 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#172820]">Latitude (GPS for 3D &amp; Satellite) *</label>
              <input
                type="number"
                step="0.0001"
                required
                value={latitude}
                onChange={(e) => setLatitude(e.target.value)}
                className="num-tabular min-h-[42px] w-full rounded-lg border border-[#172820]/20 bg-[#FFFFFF] px-3 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#172820]">Longitude (GPS for 3D &amp; Satellite) *</label>
              <input
                type="number"
                step="0.0001"
                required
                value={longitude}
                onChange={(e) => setLongitude(e.target.value)}
                className="num-tabular min-h-[42px] w-full rounded-lg border border-[#172820]/20 bg-[#FFFFFF] px-3 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#172820]">Area / Dimensions *</label>
              <input
                type="text"
                required
                value={areaDisplay}
                onChange={(e) => setAreaDisplay(e.target.value)}
                className="min-h-[42px] w-full rounded-lg border border-[#172820]/20 bg-[#FFFFFF] px-3 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#172820]">Unit Label</label>
              <input
                type="text"
                value={unitLabel}
                onChange={(e) => setUnitLabel(e.target.value)}
                className="min-h-[42px] w-full rounded-lg border border-[#172820]/20 bg-[#FFFFFF] px-3 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#172820]">Asking Price (₹ INR) *</label>
              <input
                type="number"
                required
                value={minInvestmentInr}
                onChange={(e) => setMinInvestmentInr(e.target.value)}
                className="num-tabular min-h-[42px] w-full rounded-lg border border-[#172820]/20 bg-[#FFFFFF] px-3 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#172820]">Rate per Unit (₹)</label>
              <input
                type="number"
                value={entryRateInr}
                onChange={(e) => setEntryRateInr(e.target.value)}
                className="num-tabular min-h-[42px] w-full rounded-lg border border-[#172820]/20 bg-[#FFFFFF] px-3 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#172820]">RERA / Registry / Khata Ref</label>
              <input
                type="text"
                value={reraOrApprovalId}
                onChange={(e) => setReraOrApprovalId(e.target.value)}
                placeholder="UPRERA... or Mutation Deed Ref"
                className="min-h-[42px] w-full rounded-lg border border-[#172820]/20 bg-[#FFFFFF] px-3 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#172820]">Site Map / Floor Plan Image URL</label>
              <input
                type="text"
                value={siteMapUrl}
                onChange={(e) => setSiteMapUrl(e.target.value)}
                placeholder="/images/floorplan-plot.jpg"
                className="min-h-[42px] w-full rounded-lg border border-[#172820]/20 bg-[#FFFFFF] px-3 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-[#172820]">
                Neighbouring Societies (comma separated — shown in 3D Context)
              </label>
              <input
                type="text"
                value={nearbyProjectsText}
                onChange={(e) => setNearbyProjectsText(e.target.value)}
                placeholder="Godrej Nest, Ace Parkway, ATS Pristine"
                className="min-h-[42px] w-full rounded-lg border border-[#172820]/20 bg-[#FFFFFF] px-3 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-[#172820]">Property Summary &amp; Approach Road Note</label>
              <textarea
                rows={2}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                className="w-full rounded-lg border border-[#172820]/20 bg-[#FFFFFF] p-3 text-sm"
              />
            </div>
          </div>

          {/* Multi-Angle Photo Inputs */}
          <div className="rounded-xl border border-[#172820]/12 bg-[#F7F3EA] p-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#172820]">
                <ImagePlus className="h-4 w-4 text-[#947347]" />
                Multi-Angle Images ({gallery.length})
              </span>
              <button
                type="button"
                onClick={() =>
                  setGallery((g) => [
                    ...g,
                    {
                      angle: "Approach Road",
                      url: "/images/floorplan-plot.jpg",
                      caption: "Approach road / site plan angle",
                      provenance: "Partner Submission",
                    },
                  ])
                }
                className="inline-flex items-center gap-1 rounded border border-[#172820]/20 bg-[#FCFAF6] px-2.5 py-1 text-[11px] font-semibold text-[#172820]"
              >
                <Plus className="h-3 w-3" /> Add Angle
              </button>
            </div>
            <div className="space-y-2">
              {gallery.map((item, idx) => (
                <div key={idx} className="grid gap-2 sm:grid-cols-12">
                  <select
                    value={item.angle}
                    onChange={(e) =>
                      setGallery((prev) =>
                        prev.map((x, i) =>
                          i === idx
                            ? { ...x, angle: e.target.value as PropertyGalleryAngle["angle"] }
                            : x
                        )
                      )
                    }
                    className="min-h-[38px] rounded border border-[#172820]/20 bg-[#FFFFFF] px-2 text-xs sm:col-span-3"
                  >
                    <option value="Frontage">Frontage</option>
                    <option value="Aerial">Aerial</option>
                    <option value="Approach Road">Approach Road</option>
                    <option value="Site Map">Site Map</option>
                    <option value="Floor Plan">Floor Plan</option>
                    <option value="Lobby / Interior">Lobby / Interior</option>
                  </select>
                  <input
                    type="text"
                    value={item.url}
                    onChange={(e) =>
                      setGallery((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, url: e.target.value } : x))
                      )
                    }
                    placeholder="Image URL (/images/...)"
                    className="min-h-[38px] rounded border border-[#172820]/20 bg-[#FFFFFF] px-2 text-xs sm:col-span-5"
                  />
                  <input
                    type="text"
                    value={item.caption}
                    onChange={(e) =>
                      setGallery((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, caption: e.target.value } : x))
                      )
                    }
                    placeholder="Caption"
                    className="min-h-[38px] rounded border border-[#172820]/20 bg-[#FFFFFF] px-2 text-xs sm:col-span-3"
                  />
                  <button
                    type="button"
                    onClick={() => setGallery((prev) => prev.filter((_, i) => i !== idx))}
                    className="inline-flex items-center justify-center rounded border border-[#9B2C2C]/25 text-[#9B2C2C] sm:col-span-1"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="lr-ink-btn min-h-[46px] w-full rounded-lg text-xs font-semibold disabled:opacity-60"
          >
            {submitting ? "Submitting to Review Queue..." : "Submit Property Listing"}
          </button>
        </form>

        {/* Submitted Listings Status */}
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-2xl border border-[#172820]/14 bg-[#FCFAF6] p-6">
            <h2 className="font-display text-2xl font-semibold text-[#172820]">
              Your Submitted Listings ({listings.length})
            </h2>
            {listings.length === 0 ? (
              <p className="mt-2 text-xs text-[#4C5851]">
                No partner submissions yet. Submit your first property or plot on the left to preview its 3D &amp; approval status.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {listings.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-[#172820]/12 bg-[#F7F3EA] p-4 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#172820]">{item.title}</span>
                      <span className="rounded-full bg-[#172820] px-2.5 py-0.5 text-[10px] font-semibold uppercase text-[#FCFAF6]">
                        {item.publishStatus || "review"}
                      </span>
                    </div>
                    <p className="mt-1 text-[#4C5851]">
                      {item.assetClass} · {item.city} · {formatInrCompact(item.minInvestmentInr)}
                    </p>
                    {item.publishStatus === "published" && (
                      <Link
                        href={`/property/${item.slug}`}
                        className="mt-2 inline-block font-semibold text-[#745834] underline"
                      >
                        View Live 3D &amp; Page &rarr;
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
