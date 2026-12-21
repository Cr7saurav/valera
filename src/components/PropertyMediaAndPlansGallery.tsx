"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { Building2, Compass, Images, Map, Plane, Route, TrainFront } from "lucide-react";
import { formatInrCompact } from "@/lib/format";
import { resolveMediaCaption } from "@/lib/mediaManifest";
import { getPropertyDigitalTwinRecord } from "@/lib/project3dRecords";
import type { Property } from "@/lib/types";

export function PropertyMediaAndPlansGallery({ property }: { property: Property }) {
  const [activeTab, setActiveTab] = useState<"angles" | "sitemap" | "surroundings">("angles");
  const record = useMemo(() => getPropertyDigitalTwinRecord(property), [property]);

  const allAngles = useMemo(() => {
    const baseMedia = resolveMediaCaption(property.imageUrl, property.title);
    const items: { angle: string; url: string; caption: string; provenance: string }[] = [
      {
        angle: "Frontage / Primary",
        url: property.imageUrl,
        caption: baseMedia.caption,
        provenance: baseMedia.scopeLabel,
      },
    ];

    if (property.gallery && property.gallery.length > 0) {
      for (const g of property.gallery) {
        if (!items.some((x) => x.url === g.url && x.angle === g.angle)) {
          items.push({
            angle: g.angle,
            url: g.url,
            caption: g.caption,
            provenance: g.provenance,
          });
        }
      }
    }

    // Add conceptual aerial corridor perspective matching asset class
    const aerialUrl =
      property.assetClass === "Commercial" || property.assetClass === "Warehouse"
        ? "/images/sector150-commercial-aerial.jpg"
        : "/images/luxmi-raadha-land-aerial.jpg";
    if (!items.some((x) => x.url === aerialUrl)) {
      items.push({
        angle: "Aerial Corridor Perspective",
        url: aerialUrl,
        caption: `Conceptual aerial context for ${property.microMarket}, ${property.city}`,
        provenance: "Conceptual 3D Aerial Render",
      });
    }

    // Add explicit Site Map URL if uploaded
    if (property.siteMapUrl && !items.some((x) => x.url === property.siteMapUrl)) {
      items.push({
        angle: "Submitted Site Map",
        url: property.siteMapUrl,
        caption: `${property.title} submitted site layout`,
        provenance: "Submitted Site Plan",
      });
    }

    // Add Floor Plans / Plot Layouts cleanly
    const seenFp = new Set<string>();
    for (const fp of property.floorPlans || []) {
      if (fp.layoutImageUrl && !seenFp.has(fp.layoutImageUrl)) {
        seenFp.add(fp.layoutImageUrl);
        items.push({
          angle: `Layout · ${fp.label.split("(")[0].trim()}`,
          url: fp.layoutImageUrl,
          caption: `${fp.label} (${fp.area}) · Est. ${formatInrCompact(fp.priceInr)}`,
          provenance: "Floor / Plot Layout Diagram",
        });
      }
    }

    // Plot fallback layout diagram when Plot has no explicit floorPlans array
    if (
      (property.assetClass === "Plot" || property.assetClass === "Agriculture Land") &&
      seenFp.size === 0
    ) {
      items.push({
        angle: "Plot Layout Schematic",
        url: "/images/floorplan-plot.jpg",
        caption: `${property.areaDisplay} indicative plotted dimension schematic`,
        provenance: "Indicative Plot Diagram",
      });
    }

    return items;
  }, [property]);

  const surroundings = record.surroundingContext || [];
  const societies = surroundings.filter((s) => s.kind === "society");
  const metros = surroundings.filter((s) => s.kind === "metro");
  const expressways = surroundings.filter((s) => s.kind === "expressway");
  const railways = surroundings.filter((s) => s.kind === "railway");
  const airports = surroundings.filter((s) => s.kind === "airport");

  return (
    <section
      aria-labelledby="plans-gallery-heading"
      className="rounded-2xl border border-[#172820]/14 bg-[#FCFAF6] p-5 sm:p-7"
    >
      <div className="flex flex-col justify-between gap-4 border-b border-[#172820]/10 pb-4 md:flex-row md:items-center">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#745834]">
            Plans, Multi-Angle Gallery &amp; Neighbourhood Network
          </p>
          <h2
            id="plans-gallery-heading"
            className="font-display mt-1 text-3xl font-semibold text-[#172820]"
          >
            Site map, floor plans, angles &amp; surrounding transit
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("angles")}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-4 text-xs font-semibold transition ${
              activeTab === "angles"
                ? "bg-[#172820] !text-[#FCFAF6]"
                : "border border-[#172820]/20 bg-[#F7F3EA] text-[#172820]"
            }`}
          >
            <Images className="h-3.5 w-3.5" />
            All Angles &amp; Plans ({allAngles.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("sitemap")}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-4 text-xs font-semibold transition ${
              activeTab === "sitemap"
                ? "bg-[#172820] !text-[#FCFAF6]"
                : "border border-[#172820]/20 bg-[#F7F3EA] text-[#172820]"
            }`}
          >
            <Map className="h-3.5 w-3.5" />
            Scaled Site Map
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("surroundings")}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-4 text-xs font-semibold transition ${
              activeTab === "surroundings"
                ? "bg-[#172820] !text-[#FCFAF6]"
                : "border border-[#172820]/20 bg-[#F7F3EA] text-[#172820]"
            }`}
          >
            <Compass className="h-3.5 w-3.5" />
            Societies &amp; Transit ({surroundings.length})
          </button>
        </div>
      </div>

      {/* TAB 1: Multi-Angle Photos & Floor Plans */}
      {activeTab === "angles" && (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {allAngles.map((item, idx) => (
            <figure
              key={`${item.angle}-${idx}`}
              className="overflow-hidden rounded-xl border border-[#172820]/14 bg-[#F7F3EA]"
            >
              <div className="relative h-48 w-full bg-[#EFE8DA]">
                <Image
                  src={item.url}
                  alt={item.caption}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover"
                />
                <span className="absolute top-2 left-2 rounded-full bg-[#172820]/88 px-2.5 py-0.5 text-[10px] font-semibold text-[#FCFAF6]">
                  {item.angle}
                </span>
                <span className="absolute bottom-2 left-2 rounded-full bg-[#FCFAF6]/92 px-2.5 py-0.5 text-[10px] font-medium text-[#172820]">
                  {item.provenance}
                </span>
              </div>
              <figcaption className="px-3.5 py-2.5 text-[11px] leading-relaxed text-[#36453D]">
                {item.caption}
              </figcaption>
            </figure>
          ))}
        </div>
      )}

      {/* TAB 2: Scaled Vector Site Map & Master Layout Plan */}
      {activeTab === "sitemap" && (
        <div className="mt-5 grid gap-6 lg:grid-cols-12">
          <div className="rounded-xl border border-[#172820]/15 bg-[#EFE8DA] p-4 lg:col-span-8">
            <svg
              viewBox="-190 -160 380 320"
              className="h-[340px] w-full rounded-lg border border-[#172820]/12 bg-[#F7F3EA]"
              role="img"
              aria-label={`Scaled site map layout for ${property.title}`}
            >
              {/* Subtle reference grid */}
              <defs>
                <pattern id="siteGrid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#172820" strokeOpacity="0.06" strokeWidth="0.6" />
                </pattern>
              </defs>
              <rect x="-190" y="-160" width="380" height="320" fill="url(#siteGrid)" />

              {/* Outer site boundary */}
              <polygon
                points={record.boundaryLocalM.map(([x, z]) => `${x},${z}`).join(" ")}
                fill="#172820"
                fillOpacity="0.05"
                stroke="#947347"
                strokeWidth="2"
              />

              {/* Central Amenities / Green Spaces */}
              {record.amenities.map((am) => (
                <rect
                  key={am.id}
                  x={am.localPosM[0] - am.widthM / 2}
                  y={am.localPosM[1] - am.depthM / 2}
                  width={am.widthM}
                  height={am.depthM}
                  rx="4"
                  fill="#17634B"
                  fillOpacity="0.18"
                  stroke="#17634B"
                  strokeWidth="1"
                />
              ))}

              {/* Structures / Towers / Plots / Bays */}
              {record.structures.map((st) => (
                <g key={st.id} transform={`translate(${st.localPosM[0]}, ${st.localPosM[1]}) rotate(${(-st.rotYRad * 180) / Math.PI})`}>
                  <rect
                    x={-st.widthM / 2}
                    y={-st.depthM / 2}
                    width={st.widthM}
                    height={st.depthM}
                    rx="1.5"
                    fill={st.kind === "plot" ? "#EFE8DA" : "#172820"}
                    fillOpacity={st.kind === "plot" ? 0.95 : 0.85}
                    stroke="#947347"
                    strokeWidth="0.9"
                  />
                  <text
                    x="0"
                    y="1.5"
                    textAnchor="middle"
                    fontSize="4.5"
                    fontWeight="700"
                    fill={st.kind === "plot" ? "#172820" : "#FCFAF6"}
                  >
                    {st.id}
                  </text>
                </g>
              ))}

              {/* Access Gates */}
              {record.accessGatesLocalM.map(([gx, gz], idx) => (
                <g key={idx} transform={`translate(${gx}, ${gz})`}>
                  <circle r="4" fill="#9B2C2C" />
                  <text x="7" y="1.5" fontSize="5" fontWeight="700" fill="#9B2C2C">
                    GATE {idx + 1}
                  </text>
                </g>
              ))}

              {/* True North Arrow */}
              <g transform="translate(155, -130)">
                <circle r="14" fill="#FCFAF6" stroke="#172820" strokeWidth="1" />
                <path d="M0 -9 L4 4 L0 1 L-4 4 Z" fill="#947347" />
                <text x="0" y="11" textAnchor="middle" fontSize="5.5" fontWeight="700" fill="#172820">
                  N ({record.bearingDeg}°)
                </text>
              </g>

              {/* 50m Scale Bar */}
              <g transform="translate(-170, 140)">
                <line x1="0" y1="0" x2="50" y2="0" stroke="#172820" strokeWidth="2" />
                <line x1="0" y1="-3" x2="0" y2="3" stroke="#172820" strokeWidth="1.5" />
                <line x1="50" y1="-3" x2="50" y2="3" stroke="#172820" strokeWidth="1.5" />
                <text x="25" y="-5" textAnchor="middle" fontSize="5" fontWeight="600" fill="#172820">
                  50 metres (approx. scale)
                </text>
              </g>
            </svg>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-[#172820]/14 bg-[#F7F3EA] p-5 text-xs lg:col-span-4">
            <div className="space-y-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#745834]">
                Site Map Metadata
              </p>
              <p className="font-semibold text-[#172820]">{record.modelBadge}</p>
              <p className="leading-relaxed text-[#36453D]">{record.accuracySummary}</p>
              {record.missingInputsNote && (
                <p className="rounded-lg border border-[#947347]/35 bg-[#FCFAF6] p-2.5 text-[11px] text-[#4C5851]">
                  <strong>Note:</strong> {record.missingInputsNote}
                </p>
              )}
              <div className="border-t border-[#172820]/10 pt-2.5 text-[11px] text-[#4C5851]">
                <p>Structures / Plots mapped: <strong>{record.structures.length}</strong></p>
                <p>Green / Amenity zones: <strong>{record.amenities.length}</strong></p>
                <p>Access Gates: <strong>{record.accessGatesLocalM.length}</strong></p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Full Surrounding Neighbourhood Societies, Metro, Airport, Railway, Expressways */}
      {activeTab === "surroundings" && (
        <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-xl border border-[#172820]/12 bg-[#F7F3EA] p-4">
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#745834]">
              <Building2 className="h-4 w-4" />
              Neighbouring Societies ({societies.length})
            </p>
            <ul className="mt-2.5 space-y-2 text-xs">
              {societies.map((s) => (
                <li key={s.id} className="flex justify-between gap-2 border-b border-[#172820]/8 pb-1.5">
                  <div>
                    <p className="font-semibold text-[#172820]">{s.name}</p>
                    <p className="text-[11px] text-[#4C5851]">{s.detail}</p>
                  </div>
                  <span className="num-tabular shrink-0 font-semibold text-[#745834]">
                    {s.distanceLabel}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-[#172820]/12 bg-[#F7F3EA] p-4">
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#17634B]">
              <TrainFront className="h-4 w-4" />
              Metro &amp; Railway Stations ({metros.length + railways.length})
            </p>
            <ul className="mt-2.5 space-y-2 text-xs">
              {[...metros, ...railways].map((s) => (
                <li key={s.id} className="flex justify-between gap-2 border-b border-[#172820]/8 pb-1.5">
                  <div>
                    <p className="font-semibold text-[#172820]">{s.name}</p>
                    <p className="text-[11px] text-[#4C5851]">{s.kind.toUpperCase()} · {s.detail}</p>
                  </div>
                  <span className="num-tabular shrink-0 font-semibold text-[#17634B]">
                    {s.distanceLabel}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-[#172820]/12 bg-[#F7F3EA] p-4">
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#172820]">
              <Plane className="h-4 w-4 text-[#947347]" />
              <Route className="h-4 w-4 text-[#947347]" />
              Expressways &amp; Airports ({expressways.length + airports.length})
            </p>
            <ul className="mt-2.5 space-y-2 text-xs">
              {[...expressways, ...airports].map((s) => (
                <li key={s.id} className="flex justify-between gap-2 border-b border-[#172820]/8 pb-1.5">
                  <div>
                    <p className="font-semibold text-[#172820]">{s.name}</p>
                    <p className="text-[11px] text-[#4C5851]">{s.kind.toUpperCase()} · {s.detail}</p>
                  </div>
                  <span className="num-tabular shrink-0 font-semibold text-[#172820]">
                    {s.distanceLabel}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}
