"use client";

import { useState } from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import { Compass, Layers, ShieldAlert, ShieldCheck, WifiOff } from "lucide-react";
import type { EvaluatedPrivateCandidate } from "@/lib/privateRanking";

// Lazy-load heavy 3D MapLibre/Three.js bundle ONLY after explicit user interaction
const LazyProperty3DExplorer = dynamic(
  () => import("@/components/Property3DExplorer").then((m) => m.Property3DExplorer),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-72 items-center justify-center rounded-2xl border border-[#111815]/15 bg-[#EFECE5] text-xs font-semibold text-[#111815]">
        Loading interactive 3D massing &amp; satellite parcel view...
      </div>
    ),
  }
);

export function PrivateParcelModal({
  candidate,
}: {
  candidate: EvaluatedPrivateCandidate;
}) {
  const [viewMode, setViewMode] = useState<"2d_plan" | "3d_lazy" | "low_bw">("2d_plan");
  const { property, coverage } = candidate;

  const badgeTone =
    coverage.parcelVerificationStatus === "verified"
      ? "border-emerald-700/30 bg-emerald-50 text-emerald-900"
      : coverage.parcelVerificationStatus === "pending_survey"
        ? "border-amber-700/30 bg-amber-50 text-amber-900"
        : "border-rose-700/30 bg-rose-50 text-rose-900";

  return (
    <div className="rounded-2xl border border-[#111815]/15 bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${badgeTone}`}>
              {coverage.parcelVerificationStatus === "verified" ? (
                <ShieldCheck className="h-3.5 w-3.5" />
              ) : (
                <ShieldAlert className="h-3.5 w-3.5" />
              )}
              Parcel Status: {coverage.parcelVerificationStatus}
            </span>
            <span className="num-tabular rounded-full border border-[#111815]/15 bg-[#F6F5F1] px-2.5 py-0.5 text-[10px] font-semibold text-[#4A5A53]">
              CRS: {coverage.crsCode} • Residual:{" "}
              {coverage.alignmentResidualM !== null
                ? `±${coverage.alignmentResidualM}m`
                : "Pending Survey"}
            </span>
          </div>
          <h4 className="mt-2 text-sm font-bold text-[#111815]">
            Parcel Verification, 2D Plan &amp; Lazy 3D View ({coverage.plotOrParcel})
          </h4>
          <p className="mt-0.5 text-[11px] text-[#52625B]">
            Source Date: {coverage.sourceDate} • Rights: {coverage.footprintRights}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setViewMode("2d_plan")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              viewMode === "2d_plan"
                ? "private-solid-dark bg-[#111815] text-white"
                : "border border-[#111815]/15 bg-[#F6F5F1] text-[#111815]"
            }`}
          >
            <Layers className="mr-1 inline h-3.5 w-3.5" />
            2D Plan
          </button>
          <button
            type="button"
            onClick={() => setViewMode("3d_lazy")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              viewMode === "3d_lazy"
                ? "private-solid-dark bg-[#047857] text-white"
                : "border border-[#047857]/35 bg-[#047857]/10 text-[#047857]"
            }`}
          >
            <Compass className="mr-1 inline h-3.5 w-3.5" />
            Load 3D / Satellite View
          </button>
          <button
            type="button"
            onClick={() => setViewMode("low_bw")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              viewMode === "low_bw"
                ? "private-solid-dark bg-[#8C6211] text-white"
                : "border border-[#111815]/15 bg-[#F6F5F1] text-[#111815]"
            }`}
          >
            <WifiOff className="mr-1 inline h-3.5 w-3.5" />
            Low-Bandwidth
          </button>
        </div>
      </div>

      <div className="mt-4">
        {viewMode === "3d_lazy" ? (
          coverage.parcelVerificationStatus === "ambiguous_conflict" ? (
            <div className="rounded-xl border border-rose-300 bg-rose-50 p-5 text-xs text-rose-900">
              <strong>3D Massing Suppressed — Ambiguous / Conflicting Parcel:</strong>{" "}
              {coverage.statusReason} Verify authority survey plot boundaries before relying on 3D geometry.
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-[#111815]/15">
              <div className="bg-[#111815] px-3 py-1.5 text-[10px] text-white/80">
                Illustrative Parametric Massing (Not As-Built CAD) • Attribution: Esri / OpenStreetMap • Zero bulk tile caching or Google geometry tracing.
              </div>
              <LazyProperty3DExplorer
                property={property}
                alphaScore={Math.round(candidate.weightedScore)}
                alphaTier={candidate.verdict}
              />
            </div>
          )
        ) : viewMode === "2d_plan" ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="overflow-hidden rounded-xl border border-[#111815]/12 bg-[#F6F5F1]">
              <div className="relative h-56 w-full">
                <Image
                  src={
                    property.floorPlans?.[0]?.layoutImageUrl ||
                    "/images/floorplan-3bhk.jpg"
                  }
                  alt={`2D floor plan reference for ${property.title}`}
                  fill
                  sizes="(max-width: 640px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
              <div className="p-3 text-[11px] text-[#4A5A53]">
                <strong>2D Reference Plan:</strong> {candidate.unitLabel} ({candidate.unitArea}). Verify RERA-sanctioned carpet blueprint during live walkthrough.
              </div>
            </div>
            <div className="space-y-2 rounded-xl border border-[#111815]/12 bg-[#F9F8F5] p-3.5 text-xs">
              <p className="font-bold text-[#111815]">
                Verified Coordinate &amp; Boundary Metadata
              </p>
              <div className="num-tabular grid grid-cols-2 gap-2 text-[11px]">
                <div className="rounded-lg bg-white p-2 border border-[#111815]/8">
                  <span className="block text-[#52625B]">WGS84 Anchor</span>
                  <strong>
                    {property.latitude.toFixed(5)}°N, {property.longitude.toFixed(5)}°E
                  </strong>
                </div>
                <div className="rounded-lg bg-white p-2 border border-[#111815]/8">
                  <span className="block text-[#52625B]">Scale &amp; North</span>
                  <strong>True North Up • Site ~1:2,500</strong>
                </div>
              </div>
              <p className="text-[11px] leading-relaxed text-[#4A5A53]">
                <strong>Overhead Imagery Caveat:</strong> Satellite imagery cannot establish interior finishes, exact ceiling height, structural defects, or unit-level corridor noise.
              </p>
              <p className="text-[11px] text-[#4A5A53]">
                <strong>Legal Developer:</strong> {coverage.legalDeveloper}
              </p>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-[#111815]/12 bg-[#F9F8F5] p-4 text-xs text-[#3A4741]">
            <p className="font-bold text-[#111815]">
              Low-Bandwidth Text Parcel Summary (Zero WebGL / Zero Tile Downloads)
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-4">
              <li>
                <strong>Parcel:</strong> {coverage.plotOrParcel} ({coverage.district})
              </li>
              <li>
                <strong>Coordinates:</strong> {property.latitude.toFixed(5)}°N,{" "}
                {property.longitude.toFixed(5)}°E ({coverage.crsCode})
              </li>
              <li>
                <strong>Regulator ID:</strong> {coverage.registrationId}
              </li>
              <li>
                <strong>Towers / Units:</strong> {coverage.towerRange} • {coverage.unitRange}
              </li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
