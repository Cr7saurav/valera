'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  ChevronDown,
  ChevronUp,
  Compass,
  Eye,
  Info,
  Layers,
  MapPin,
  RotateCcw,
  ShieldCheck,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  GenplanBottomRightControls,
  GenplanMainMode,
  GenplanNearbyDock,
  GenplanTimeArcSlider,
  GenplanTopBar,
  NearbyCategory,
} from './GenplanOverlayUI';
import MapLibreThreeView from './MapLibreThreeView';
import { formatInrCompact } from '@/lib/format';
import {
  getPropertyDigitalTwinRecord,
  type TwinPoiItem,
  type TwinStructureSpec,
} from '@/lib/project3dRecords';
import type { Property } from '@/lib/types';
import {
  buildAerialOverviewScene,
  type AerialSceneController,
  type ProjectedAerialAnchor,
  type StreetViewWaypoint,
} from '@/three/buildAerialOverviewScene';

interface Property3DExplorerProps {
  property: Property;
  alphaScore: number;
  alphaTier: string;
}

function mapPoiCategoryToDock(
  cat: TwinPoiItem['category']
): Exclude<NearbyCategory, 'all'> {
  if (cat === 'retail') return 'shopping';
  return cat;
}

function mapDockToPoiCategory(
  dock: NearbyCategory
): 'all' | TwinPoiItem['category'] {
  if (dock === 'shopping') return 'retail';
  return dock;
}

function measureDistanceBetween(
  origin: { lat: number; lng: number },
  targetWgs84: [number, number]
): { km: number; distanceText: string; compassText: string; roadEstText: string } {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(targetWgs84[1] - origin.lat);
  const dLng = toRad(targetWgs84[0] - origin.lng);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(origin.lat)) *
      Math.cos(toRad(targetWgs84[1])) *
      Math.sin(dLng / 2) ** 2;
  const km = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const y = Math.sin(dLng) * Math.cos(toRad(targetWgs84[1]));
  const x =
    Math.cos(toRad(origin.lat)) * Math.sin(toRad(targetWgs84[1])) -
    Math.sin(toRad(origin.lat)) *
      Math.cos(toRad(targetWgs84[1])) *
      Math.cos(dLng);
  const deg = ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
  const dirs = ['North', 'North-East', 'East', 'South-East', 'South', 'South-West', 'West', 'North-West'];
  const compassText = dirs[Math.round(deg / 45) % 8];
  const distanceText = km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(2)} km`;
  const estMins = Math.max(2, Math.round((km * 1.25) / 0.65));
  const roadEstText = estMins >= 60 ? `~${(estMins / 60).toFixed(1)} hr drive` : `~${estMins} min est. corridor drive`;
  return { km, distanceText, compassText, roadEstText };
}

export function Property3DExplorer({
  property,
  alphaScore,
  alphaTier,
}: Property3DExplorerProps) {
  const record = useMemo(() => getPropertyDigitalTwinRecord(property), [property]);

  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const aerialCanvasHostRef = useRef<HTMLDivElement | null>(null);
  const aerialControllerRef = useRef<AerialSceneController | null>(null);
  const aerialRendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const mapCameraActionRef = useRef<{
    zoomIn: () => void;
    zoomOut: () => void;
    rotateBy: (deg: number) => void;
    reset: () => void;
  } | null>(null);

  const [mainMode, setMainMode] = useState<GenplanMainMode>('aerial');
  const [streetWaypoint, setStreetWaypoint] = useState<StreetViewWaypoint>('gate');
  const [timeOfDay, setTimeOfDay] = useState<number>(0.28);
  const [selectedStructureId, setSelectedStructureId] = useState<string | null>(null);
  const [selectedFloor, setSelectedFloor] = useState<number | null>(null);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState<number>(0);
  const [conceptVillaVisible, setConceptVillaVisible] = useState<boolean>(false);

  const [isNearbyOpen, setIsNearbyOpen] = useState<boolean>(false);
  const [nearbyRadiusKm, setNearbyRadiusKm] = useState<number>(1.5);
  const [nearbyCategory, setNearbyCategory] = useState<NearbyCategory>('all');
  const [activePoi, setActivePoi] = useState<TwinPoiItem | null>(null);

  const [hintDismissed, setHintDismissed] = useState<boolean>(false);
  const [showAccuracyInfo, setShowAccuracyInfo] = useState<boolean>(false);
  const [showCalibrationPins, setShowCalibrationPins] = useState<boolean>(false);
  const [panelCollapsed, setPanelCollapsed] = useState<boolean>(false);
  const [mobileSheetExpanded, setMobileSheetExpanded] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const [resetSignal, setResetSignal] = useState<number>(0);
  const [compassDeg, setCompassDeg] = useState<number>(record.bearingDeg);
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [aerialWebglFailed, setAerialWebglFailed] = useState<boolean>(false);
  const [projectedAnchors, setProjectedAnchors] = useState<ProjectedAerialAnchor[]>([]);

  // Latest state refs inside WebGL loop / pointer handlers
  const reducedMotionRef = useRef(reducedMotion);
  reducedMotionRef.current = reducedMotion;

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Reset structure/floor state when switching property routes
  useEffect(() => {
    setSelectedStructureId(null);
    setSelectedFloor(null);
    setSelectedVariantIdx(0);
    setConceptVillaVisible(false);
    setIsNearbyOpen(false);
    setActivePoi(null);
    setShowAccuracyInfo(false);
    setCompassDeg(record.bearingDeg);
  }, [record.slug, record.bearingDeg]);

  // Selectable structures list (excludes non-selectable background structures like COMM block)
  const selectableStructures = useMemo(
    () => record.structures.filter((s) => s.isSelectable),
    [record.structures]
  );

  const selectedStructure: TwinStructureSpec | null = useMemo(
    () =>
      selectedStructureId
        ? record.structures.find((s) => s.id === selectedStructureId) ?? null
        : null,
    [record.structures, selectedStructureId]
  );

  const activeFloorPlan =
    property.floorPlans[selectedVariantIdx] ?? property.floorPlans[0] ?? null;

  const nearbyCounts = useMemo<Record<Exclude<NearbyCategory, 'all'>, number>>(() => {
    const counts: Record<Exclude<NearbyCategory, 'all'>, number> = {
      society: 0,
      metro: 0,
      expressway: 0,
      railway: 0,
      airport: 0,
      dining: 0,
      shopping: 0,
      transit: 0,
      health: 0,
      sports: 0,
      parks: 0,
    };
    record.pois.forEach((p) => {
      counts[mapPoiCategoryToDock(p.category)] += 1;
    });
    return counts;
  }, [record.pois]);

  // Mount & cleanly dispose Three.js Aerial/Street scene whenever mainMode !== '3dmap'
  const isThreeStage = mainMode !== '3dmap';
  useEffect(() => {
    if (!isThreeStage) return;
    const host = aerialCanvasHostRef.current;
    if (!host) return;

    setAerialWebglFailed(false);
    const width = Math.max(host.clientWidth, 320);
    const height = Math.max(host.clientHeight, 320);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setAerialWebglFailed(true);
      return;
    }

    const isMobile = window.innerWidth < 768;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 1.75));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;

    host.innerHTML = '';
    host.appendChild(renderer.domElement);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    const controller = buildAerialOverviewScene(record, renderer, width, height);
    controller.setTimeOfDay(timeOfDay);
    controller.setConceptVillaVisible(conceptVillaVisible);
    controller.highlightSelection(selectedStructureId, selectedFloor ?? -1);
    if (selectedStructureId) {
      controller.focusStructure(selectedStructureId, true);
    }

    aerialRendererRef.current = renderer;
    aerialControllerRef.current = controller;

    // Click picking on Aerial canvas (ignore drags)
    let downPt: { x: number; y: number } | null = null;
    const handleDown = (e: PointerEvent) => {
      downPt = { x: e.clientX, y: e.clientY };
    };
    const handleUp = (e: PointerEvent) => {
      if (!downPt) return;
      const dist = Math.hypot(e.clientX - downPt.x, e.clientY - downPt.y);
      downPt = null;
      if (dist > 6) return;

      const rect = renderer.domElement.getBoundingClientRect();
      const ndcX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ndcY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      const hit = controller.pickAtNdc(ndcX, ndcY);
      if (hit) {
        setSelectedStructureId(hit.structureId);
        if (typeof hit.floorNumber === 'number') {
          setSelectedFloor(hit.floorNumber);
        } else {
          const st = record.structures.find((s) => s.id === hit.structureId);
          setSelectedFloor(st && st.floors > 1 ? Math.ceil(st.floors * 0.55) : 1);
        }
        if (window.innerWidth < 768) {
          setMobileSheetExpanded(true);
        }
      }
    };
    renderer.domElement.addEventListener('pointerdown', handleDown);
    renderer.domElement.addEventListener('pointerup', handleUp);

    const resizeObs = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(1, entry.contentRect.width);
        const h = Math.max(1, entry.contentRect.height);
        controller.camera.aspect = w / h;
        controller.camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObs.observe(host);

    let rafId = 0;
    let lastTime = performance.now();
    let frameIdx = 0;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      frameIdx += 1;

      controller.update(dt);
      renderer.render(controller.scene, controller.camera);

      if (frameIdx % 4 === 0) {
        const w = host.clientWidth;
        const h = host.clientHeight;
        setProjectedAnchors(controller.getProjectedAnchors(w, h));
        setCompassDeg(
          Math.round(
            THREE.MathUtils.radToDeg(controller.controls.getAzimuthalAngle()) +
              record.bearingDeg
          )
        );
      }
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObs.disconnect();
      renderer.domElement.removeEventListener('pointerdown', handleDown);
      renderer.domElement.removeEventListener('pointerup', handleUp);
      controller.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
      aerialControllerRef.current = null;
      aerialRendererRef.current = null;
    };
  }, [isThreeStage, record]);

  // Keep Aerial controller in sync with UI state without rebuilding scene
  useEffect(() => {
    aerialControllerRef.current?.setTimeOfDay(timeOfDay);
  }, [timeOfDay]);

  useEffect(() => {
    aerialControllerRef.current?.setConceptVillaVisible(conceptVillaVisible);
  }, [conceptVillaVisible]);

  useEffect(() => {
    const ctrl = aerialControllerRef.current;
    if (!ctrl) return;
    ctrl.highlightSelection(selectedStructureId, selectedFloor ?? -1);
  }, [selectedStructureId, selectedFloor]);

  // Focus Aerial camera when selected structure ID changes (without overriding user floor picks needlessly)
  const prevStructIdRef = useRef<string | null>(null);
  useEffect(() => {
    if (prevStructIdRef.current !== selectedStructureId) {
      prevStructIdRef.current = selectedStructureId;
      aerialControllerRef.current?.focusStructure(
        selectedStructureId,
        reducedMotionRef.current
      );
    }
  }, [selectedStructureId]);

  const handleSelectMode = (nextMode: GenplanMainMode) => {
    const prevMode = mainMode;
    setMainMode(nextMode);
    if (nextMode === 'aerial') {
      setIsNearbyOpen(false);
      setActivePoi(null);
      if (prevMode === 'street') {
        aerialControllerRef.current?.resetCamera(window.innerWidth < 768, reducedMotion);
      }
    } else if (nextMode === 'street') {
      setIsNearbyOpen(false);
      setActivePoi(null);
      aerialControllerRef.current?.setStreetViewPreset(streetWaypoint, reducedMotion);
    }
  };

  const handleSelectStreetWaypoint = (wp: StreetViewWaypoint) => {
    setStreetWaypoint(wp);
    if (mainMode !== 'street') setMainMode('street');
    aerialControllerRef.current?.setStreetViewPreset(wp, reducedMotion);
  };

  const handleToggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && wrapperRef.current) {
        await wrapperRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      setIsFullscreen((v) => !v);
    }
  };

  const handleResetView = () => {
    setSelectedStructureId(null);
    setSelectedFloor(null);
    setActivePoi(null);
    if (mainMode === 'aerial') {
      aerialControllerRef.current?.resetCamera(
        window.innerWidth < 768,
        reducedMotion
      );
    } else if (mainMode === 'street') {
      aerialControllerRef.current?.setStreetViewPreset(streetWaypoint, reducedMotion);
    } else {
      setResetSignal((n) => n + 1);
    }
  };

  const handleSelectStructureButton = (spec: TwinStructureSpec) => {
    if (selectedStructureId === spec.id) {
      setSelectedStructureId(null);
      setSelectedFloor(null);
      return;
    }
    setSelectedStructureId(spec.id);
    setSelectedFloor(spec.floors > 1 ? Math.ceil(spec.floors * 0.55) : 1);
    if (spec.availableVariantIndices && spec.availableVariantIndices.length > 0) {
      setSelectedVariantIdx(spec.availableVariantIndices[0]);
    }
  };

  const timePhaseLabel =
    timeOfDay < 0.35 ? 'Daylight' : timeOfDay < 0.7 ? 'Golden Dusk' : 'Night';

  const accuracyBadgeText =
    record.modelMode === 'verified-layout'
      ? 'Brochure p.6 + UP-RERA'
      : record.modelMode === 'schematic-parcels'
        ? 'Schematic Parcel Plan'
        : 'Illustrative Model';

  const renderInspectorControls = () => (
    <div className="space-y-2.5">
      {/* Mode Context Header + Model Accuracy Badge */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D6B47C]">
            <ShieldCheck className="h-3 w-3 shrink-0" />
            <span className="truncate">{record.modelBadge}</span>
          </div>
          <h3 className="mt-0.5 text-sm font-semibold text-[#f4f1ea]">
            {selectedStructure
              ? `${selectedStructure.label}${
                  selectedStructure.kind === 'tower' && selectedFloor
                    ? ` · Floor ${selectedFloor}`
                    : ''
                }`
              : record.shortTitle}
          </h3>
          <p className="text-[11px] text-white/70">
            {selectedStructure?.subtitle ||
              `${record.city} · ${
                record.capabilities.supportsPlots
                  ? `${selectableStructures.length} Individual Plots`
                  : `${selectableStructures.filter((s) => s.kind === 'tower').length} Towers · Click to focus`
              }`}
          </p>
        </div>

        <button
          type="button"
          aria-label="Inspect model source & accuracy notes"
          onClick={() => setShowAccuracyInfo((v) => !v)}
          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition ${
            showAccuracyInfo
              ? 'border-[#D6B47C] bg-[#D6B47C] text-[#14160F]'
              : 'border-white/15 bg-white/5 text-white/75 hover:border-[#D6B47C]'
          }`}
        >
          <Info className="h-3 w-3" />
        </button>
      </div>

      {showAccuracyInfo && (
        <div className="rounded-xl border border-[#D6B47C]/30 bg-black/45 p-2.5 text-[10.5px] leading-relaxed text-white/80">
          <div className="font-semibold text-[#D6B47C]">
            Source ({record.sourceDate}) · {alphaTier}
          </div>
          <p className="mt-0.5">{record.accuracySummary}</p>
          {record.missingInputsNote && (
            <p className="mt-1 text-amber-200/85">
              Unverified inputs: {record.missingInputsNote}
            </p>
          )}
          {mainMode === '3dmap' && (
            <button
              type="button"
              onClick={() => setShowCalibrationPins((v) => !v)}
              className="mt-1.5 rounded-full border border-emerald-400/45 bg-emerald-950/60 px-2.5 py-0.5 text-[9.5px] font-medium text-emerald-200"
            >
              {showCalibrationPins
                ? 'Hide 3 Calibration Pins'
                : 'Show 3 Calibration Pins (WGS84)'}
            </button>
          )}
        </div>
      )}

      {/* Plot-specific metadata when a plot is selected */}
      {selectedStructure?.kind === 'plot' && selectedStructure.plotMeta && (
        <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-white/10 bg-black/35 p-2 text-[10.5px]">
          <div>
            <div className="text-[9px] uppercase text-white/50">Area</div>
            <div className="font-semibold text-white">
              {selectedStructure.plotMeta.areaSqYd} sq.yd
            </div>
          </div>
          <div>
            <div className="text-[9px] uppercase text-white/50">Facing</div>
            <div className="font-semibold text-[#D6B47C]">
              {selectedStructure.plotMeta.facing}
            </div>
          </div>
          <div>
            <div className="text-[9px] uppercase text-white/50">Status</div>
            <div className="font-semibold text-emerald-300">
              {selectedStructure.plotMeta.status}
            </div>
          </div>
        </div>
      )}

      {/* Proposed Villa Overlay toggle strictly for plotted projects */}
      {record.capabilities.supportsConceptVillaOverlay && (
        <button
          type="button"
          onClick={() => setConceptVillaVisible((v) => !v)}
          className={`flex w-full items-center justify-between rounded-xl border px-2.5 py-1.5 text-[10.5px] font-medium transition ${
            conceptVillaVisible
              ? 'border-[#D6B47C] bg-[#D6B47C]/15 text-[#D6B47C]'
              : 'border-white/15 bg-white/5 text-white/80 hover:border-[#D6B47C]/50'
          }`}
        >
          <span>Proposed Villa Massing (Concept)</span>
          <span className="rounded-full bg-black/40 px-2 py-0.5 text-[9px] uppercase">
            {conceptVillaVisible ? 'Visible' : 'Hidden'}
          </span>
        </button>
      )}

      {/* Structure / Tower / Plot selector chips */}
      <div className="flex max-h-20 flex-wrap gap-1 overflow-y-auto pr-0.5">
        {selectableStructures.map((st) => {
            const active = selectedStructureId === st.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => handleSelectStructureButton(st)}
                className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold transition ${
                  active
                    ? 'border-[#D6B47C] bg-[#D6B47C] text-[#14160F]'
                    : 'border-white/15 bg-white/5 text-white/80 hover:border-[#D6B47C]/60'
                }`}
              >
                {st.id}
              </button>
            );
          })}
      </div>

      {/* Floor slider when inspecting an apartment tower */}
      {record.capabilities.supportsFloors &&
        selectedStructure &&
        selectedStructure.floors > 1 && (
          <div className="rounded-xl border border-white/10 bg-black/35 px-2.5 py-2">
            <div className="flex items-center justify-between text-[10px]">
              <span className="text-white/65">Selected Level</span>
              <span className="font-mono font-semibold text-[#D6B47C]">
                Floor {selectedFloor ?? 1} / {selectedStructure.floors}
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={selectedStructure.floors}
              value={selectedFloor ?? 1}
              onChange={(e) => setSelectedFloor(Number(e.target.value))}
              className="mt-1.5 h-1.5 w-full cursor-pointer accent-[#D6B47C]"
            />
          </div>
        )}

      {/* Unit configuration & Floor Plan links strictly when units/floorPlans exist */}
      {record.capabilities.supportsUnits && property.floorPlans.length > 0 && (
        <div className="space-y-1.5">
          <div className="flex flex-wrap gap-1">
            {property.floorPlans.map((fp, idx) => {
              const active = selectedVariantIdx === idx;
              return (
                <button
                  key={fp.label}
                  type="button"
                  onClick={() => {
                    setSelectedVariantIdx(idx);
                    window.dispatchEvent(
                      new CustomEvent('valera:select-ticket', {
                        detail: { priceInr: fp.priceInr, label: fp.label },
                      })
                    );
                  }}
                  className={`rounded-full border px-2 py-0.5 text-[10px] font-medium transition ${
                    active
                      ? 'border-[#D6B47C] bg-[#D6B47C]/90 text-[#14160F]'
                      : 'border-white/15 bg-white/5 text-white/80 hover:border-[#D6B47C]/50'
                  }`}
                >
                  {fp.label.split('(')[0].trim()} · {formatInrCompact(fp.priceInr)}
                </button>
              );
            })}
          </div>
          {activeFloorPlan && (
            <div className="text-[10.5px] text-white/75">
              {activeFloorPlan.area} · {activeFloorPlan.bestFor}
            </div>
          )}
        </div>
      )}

      {/* Primary CTA row */}
      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
        <button
          type="button"
          onClick={() =>
            handleSelectMode(mainMode === '3dmap' ? 'aerial' : mainMode === 'aerial' ? 'street' : '3dmap')
          }
          className="inline-flex items-center gap-1 rounded-full bg-[#D6B47C] px-3 py-1 text-[10.5px] font-bold text-[#14160F] transition hover:brightness-110"
        >
          <Compass className="h-3 w-3" />
          <span>
            {mainMode === 'aerial'
              ? 'Walk Street 3D'
              : mainMode === 'street'
                ? 'Live Satellite 3D Map'
                : 'Back to Aerial'}
          </span>
        </button>

        <a
          href="#dossier"
          className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[10.5px] font-medium text-[#f4f1ea] transition hover:border-[#D6B47C]/60"
        >
          <Layers className="h-3 w-3 text-[#D6B47C]" />
          <span>Floor Plans &amp; Specs ↓</span>
        </a>

        {selectedStructure && (
          <button
            type="button"
            onClick={handleResetView}
            className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/35 px-2 py-1 text-[10px] text-white/75 hover:text-white"
          >
            <RotateCcw className="h-2.5 w-2.5" />
            <span>Reset</span>
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div
      ref={wrapperRef}
      className="relative h-[620px] w-full overflow-hidden rounded-[22px] border border-[#D6B47C]/25 bg-[#0a0f0d] shadow-[0_24px_70px_rgba(0,0,0,0.55)] select-none md:h-[700px]"
    >
      {/* 1. Primary Canvas Stage: Aerial / Street 3D (Three.js Studio) OR Live Satellite 3D Map */}
      {isThreeStage ? (
        aerialWebglFailed ? (
          <div className="flex h-full w-full flex-col items-center justify-center bg-[#0d1511] px-6 text-center text-[#f4f1ea]">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#D6B47C]">
              WebGL Preview Unavailable
            </p>
            <h3 className="mt-2 font-serif text-xl">{record.projectTitle}</h3>
            <p className="mt-2 max-w-md text-xs text-white/75">
              {record.accuracySummary}
            </p>
            <a
              href="#dossier"
              className="mt-4 rounded-full bg-[#D6B47C] px-4 py-1.5 text-xs font-semibold text-[#14160F]"
            >
              View Property Dossier &amp; Floor Plans ↓
            </a>
          </div>
        ) : (
          <div ref={aerialCanvasHostRef} className="h-full w-full" />
        )
      ) : (
        <MapLibreThreeView
          record={record}
          timeOfDay={timeOfDay}
          selectedStructureId={selectedStructureId}
          selectedFloor={selectedFloor}
          nearbyEnabled={isNearbyOpen}
          activePoiCategory={mapDockToPoiCategory(nearbyCategory)}
          activePoi={activePoi}
          conceptVillaVisible={conceptVillaVisible}
          showCalibrationPins={showCalibrationPins}
          resetSignal={resetSignal}
          reducedMotion={reducedMotion}
          cameraActionRef={mapCameraActionRef}
          onSelectStructure={(sid, fl) => {
            setSelectedStructureId(sid);
            setSelectedFloor(fl);
            if (window.innerWidth < 768) {
              setMobileSheetExpanded(true);
            }
          }}
          onInspectPOI={(poi) => setActivePoi(poi)}
          onSwitchToAerial={() => handleSelectMode('aerial')}
          onStatusNote={setStatusNote}
        />
      )}

      {/* 2. Aerial Projected Anchors + Live SVG Distance Connector Line when a nearby landmark is clicked */}
      {isThreeStage && !aerialWebglFailed && (
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          {(() => {
            const heroAnchor = projectedAnchors.find((a) => a.id === 'hero' && a.visible);
            const selectedAnchor = activePoi
              ? projectedAnchors.find((a) => a.id === activePoi.id && a.visible)
              : null;
            if (heroAnchor && selectedAnchor && activePoi) {
              const dist = measureDistanceBetween(record.originWgs84, activePoi.wgs84);
              const mx = (heroAnchor.x + selectedAnchor.x) / 2;
              const my = (heroAnchor.y + selectedAnchor.y) / 2;
              return (
                <>
                  <svg className="pointer-events-none absolute inset-0 h-full w-full">
                    <line
                      x1={heroAnchor.x}
                      y1={heroAnchor.y}
                      x2={selectedAnchor.x}
                      y2={selectedAnchor.y}
                      stroke="#E2C188"
                      strokeWidth="2.5"
                      strokeDasharray="6 4"
                    />
                  </svg>
                  <div
                    style={{ transform: `translate(${mx}px, ${my}px)` }}
                    className="absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#D6B47C] bg-[#0d1511]/95 px-2.5 py-0.5 text-[10.5px] font-bold text-[#f4e3c0] shadow-xl"
                  >
                    {dist.distanceText} {dist.compassText}
                  </div>
                </>
              );
            }
            return null;
          })()}

          {projectedAnchors.map((anchor) => {
            if (!anchor.visible) return null;
            const isHero = anchor.id === 'hero';
            const cat = anchor.category || 'site';
            if (!isHero && nearbyCategory !== 'all' && cat !== 'site' && cat !== nearbyCategory) {
              return null;
            }
            const isSelectedPoi = activePoi?.id === anchor.id;
            const badgeColor =
              cat === 'metro'
                ? 'bg-sky-400'
                : cat === 'airport'
                ? 'bg-emerald-400'
                : cat === 'railway'
                ? 'bg-amber-400'
                : cat === 'expressway'
                ? 'bg-orange-400'
                : 'bg-[#D6B47C]';
            return (
              <div
                key={anchor.id}
                style={{
                  transform: `translate(${anchor.x}px, ${anchor.y}px)`,
                }}
                className="absolute top-0 left-0 -translate-x-1/2 -translate-y-full"
              >
                {isHero ? (
                  <div className="flex flex-col items-center">
                    <div className="rounded-full border border-[#D6B47C]/75 bg-[#0d1511]/90 px-3 py-1 text-center shadow-xl backdrop-blur-md">
                      <div className="text-[10.5px] font-semibold tracking-[0.06em] text-[#f4f1ea]">
                        {anchor.label}
                      </div>
                    </div>
                    <div className="h-4 w-[1.5px] bg-[#D6B47C]/80" />
                    <div className="h-2 w-2 rounded-full border border-[#0d1511] bg-[#D6B47C]" />
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      const matchedPoi = record.pois.find((p) => p.id === anchor.id);
                      if (matchedPoi) {
                        setActivePoi(matchedPoi);
                      } else {
                        const fallbackDist = anchor.subtitle || 'On-site anchor';
                        setActivePoi({
                          id: anchor.id,
                          name: anchor.label,
                          category: 'parks',
                          wgs84: [record.originWgs84.lng, record.originWgs84.lat],
                          distanceLabel: fallbackDist,
                          sourceNote: anchor.subtitle || 'Site landmark',
                        });
                      }
                    }}
                    className={`pointer-events-auto hidden cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[9.5px] font-medium shadow backdrop-blur-md transition sm:flex ${
                      isSelectedPoi
                        ? 'border-[#D6B47C] bg-[#D6B47C] text-[#14160F]'
                        : 'border-white/25 bg-[#0d1511]/88 text-[#f4f1ea] hover:border-[#D6B47C]'
                    }`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${badgeColor}`} />
                    {cat !== 'site' && (
                      <span
                        className={`text-[8px] font-bold uppercase ${
                          isSelectedPoi ? 'text-[#14160F]' : 'text-[#D6B47C]'
                        }`}
                      >
                        {cat}
                      </span>
                    )}
                    <span>{anchor.label}</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* 3. Top Header Bar */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-30">
        <GenplanTopBar
          title={record.shortTitle}
          locationCaption={property.microMarket.split('(')[0].trim()}
          showBack={selectedStructureId !== null || mainMode !== 'aerial'}
          onBack={() => {
            if (selectedStructureId) {
              setSelectedStructureId(null);
              setSelectedFloor(null);
              aerialControllerRef.current?.resetCamera(
                window.innerWidth < 768,
                reducedMotion
              );
            } else {
              handleSelectMode('aerial');
            }
          }}
          isFullscreen={isFullscreen}
          onToggleFullscreen={handleToggleFullscreen}
          alphaScore={alphaScore}
          assetClass={property.assetClass}
          hideCutaway={!record.capabilities.supportsUnits}
          accuracyBadge={accuracyBadgeText}
          onOpenCutaway={() => {
            const el = document.getElementById('dossier');
            el?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
          }}
          onResetCamera={handleResetView}
          onToggleMode={handleSelectMode}
          mainMode={mainMode}
        />

        {/* Compact Dismissible Hint + Optional Network Status Note */}
        <div className="mt-2 flex flex-col items-center gap-1.5 px-3">
          {!hintDismissed && (
            <div className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#0d1511]/80 px-3 py-1 text-[10px] text-white/80 shadow-lg backdrop-blur-md">
              <Eye className="h-3 w-3 text-[#D6B47C]" />
              <span>
                {mainMode === 'aerial'
                  ? 'Drag to orbit · Scroll to zoom · Click a tower or plot'
                  : 'Drag to pan · Right-drag to tilt/rotate · Click structure to focus'}
              </span>
              <button
                type="button"
                aria-label="Dismiss navigation hint"
                onClick={() => setHintDismissed(true)}
                className="rounded-full p-0.5 text-white/60 hover:bg-white/10 hover:text-white"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          )}

          {statusNote && (
            <div className="pointer-events-auto rounded-full border border-amber-400/40 bg-amber-950/85 px-3 py-0.5 text-[10px] text-amber-100 backdrop-blur-md">
              {statusNote}
            </div>
          )}
        </div>
      </div>

      {/* 4. Active Distance Card (Works in BOTH Aerial 3D & 3D Map whenever any nearby item is clicked) */}
      {activePoi && (
        <div
          data-testid="poi-distance-card"
          className="pointer-events-auto absolute top-20 left-3 z-30 w-72 rounded-2xl border border-[#D6B47C]/60 bg-[#0d1511]/95 p-3.5 text-[#f4f1ea] shadow-2xl backdrop-blur-xl sm:top-24 sm:left-4 sm:w-80"
        >
          {(() => {
            const dist = measureDistanceBetween(record.originWgs84, activePoi.wgs84);
            return (
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[9.5px] font-semibold uppercase tracking-wider text-[#D6B47C]">
                      Distance from {record.shortTitle}
                    </div>
                    <div
                      className="mt-0.5 text-sm font-semibold"
                      style={{ color: '#F7F3EA' }}
                    >
                      {activePoi.name}
                    </div>
                    <div className="text-[10px] text-white/70">
                      {activePoi.category.toUpperCase()} · {activePoi.sourceNote}
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label="Close distance readout"
                    onClick={() => setActivePoi(null)}
                    className="rounded-full p-1 text-white/60 hover:bg-white/10 hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2 rounded-xl border border-[#D6B47C]/30 bg-black/40 p-2.5">
                  <div>
                    <div className="text-[9px] uppercase text-white/55">Exact GPS Distance</div>
                    <div className="num-tabular text-base font-bold text-[#E2C188]">
                      {dist.distanceText}
                    </div>
                    <div className="text-[10px] text-white/70">{dist.compassText}</div>
                  </div>
                  <div>
                    <div className="text-[9px] uppercase text-white/55">Estimated Transit</div>
                    <div className="text-xs font-semibold text-emerald-300">
                      {dist.roadEstText}
                    </div>
                    <div className="text-[10px] text-white/70">{activePoi.distanceLabel}</div>
                  </div>
                </div>

                {isThreeStage && (
                  <button
                    type="button"
                    onClick={() => handleSelectMode('3dmap')}
                    className="w-full rounded-lg bg-[#D6B47C] px-3 py-1.5 text-[11px] font-semibold text-[#14160F] transition hover:bg-[#e3c692]"
                  >
                    Draw Route Line on 3D Geo-Map &rarr;
                  </button>
                )}
              </div>
            );
          })()}
        </div>
      )}

      {/* 5. Desktop Compact Side Panel (md+ only, bottom-left so top/center scene stays dominant) */}
      <div className="pointer-events-auto absolute bottom-3 left-3 z-25 hidden w-[284px] md:block">
        <div className="overflow-hidden rounded-2xl border border-[#D6B47C]/25 bg-[#0d1511]/88 text-[#f4f1ea] shadow-2xl backdrop-blur-xl">
          <div className="flex items-center justify-between border-b border-white/10 px-3.5 py-2">
            <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D6B47C]">
              {selectedStructure
                ? `Selected · ${selectedStructure.id}`
                : `${mainMode === 'aerial' ? 'Aerial Overview' : mainMode === 'street' ? 'Street 3D Eye-Level' : 'Live Satellite 3D'} · ${timePhaseLabel}`}
            </span>
            <button
              type="button"
              aria-label={panelCollapsed ? 'Expand details panel' : 'Collapse details panel'}
              onClick={() => setPanelCollapsed((c) => !c)}
              className="rounded-full p-0.5 text-white/70 hover:bg-white/10 hover:text-white"
            >
              {panelCollapsed ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>
          </div>

          {!panelCollapsed && (
            <div className="max-h-[480px] overflow-y-auto p-3.5">
              {renderInspectorControls()}
            </div>
          )}
        </div>
      </div>

      {/* 6. Mobile Bottom Sheet (< md only) keeping upper ~60% of 3D view completely open */}
      <div className="pointer-events-auto absolute inset-x-2 bottom-2 z-30 md:hidden sm:inset-x-3">
        <div className="overflow-hidden rounded-2xl border border-[#D6B47C]/30 bg-[#0d1511]/94 text-[#f4f1ea] shadow-2xl backdrop-blur-xl">
          {/* Grab handle & summary header */}
          <div className="flex items-center justify-between px-3.5 py-2">
            <button
              type="button"
              onClick={() => setMobileSheetExpanded((e) => !e)}
              className="flex min-w-0 flex-1 items-center gap-2 text-left"
            >
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#D6B47C]" />
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold">
                  {selectedStructure ? selectedStructure.label : record.shortTitle}
                </div>
                <div className="truncate text-[9.5px] text-[#D6B47C]">
                  {selectedStructure?.subtitle || accuracyBadgeText}
                </div>
              </div>
              {mobileSheetExpanded ? (
                <ChevronDown className="ml-auto h-4 w-4 shrink-0 text-white/70" />
              ) : (
                <ChevronUp className="ml-auto h-4 w-4 shrink-0 text-white/70" />
              )}
            </button>

            <div className="ml-2 flex shrink-0 items-center rounded-full border border-white/15 bg-black/50 p-0.5 text-[9.5px] font-semibold">
              <button
                type="button"
                onClick={() => handleSelectMode('aerial')}
                className={`rounded-full px-2 py-0.5 ${
                  mainMode === 'aerial'
                    ? 'bg-[#D6B47C] text-[#14160F]'
                    : 'text-white/75'
                }`}
              >
                Aerial
              </button>
              <button
                type="button"
                onClick={() => handleSelectMode('street')}
                className={`rounded-full px-2 py-0.5 ${
                  mainMode === 'street'
                    ? 'bg-[#D6B47C] text-[#14160F]'
                    : 'text-white/75'
                }`}
              >
                Street
              </button>
              <button
                type="button"
                onClick={() => handleSelectMode('3dmap')}
                className={`rounded-full px-2 py-0.5 ${
                  mainMode === '3dmap'
                    ? 'bg-[#D6B47C] text-[#14160F]'
                    : 'text-white/75'
                }`}
              >
                3D Map
              </button>
            </div>
          </div>

          {mobileSheetExpanded && (
            <div className="max-h-[42vh] overflow-y-auto border-t border-white/10 px-3.5 py-3">
              {renderInspectorControls()}
            </div>
          )}
        </div>
      </div>

      {/* 7. Right-Edge Curved Time-of-Day Arc + Quick Zoom/Reset buttons on 3D Map */}
      <div className="pointer-events-none absolute top-1/2 right-2 z-25 flex -translate-y-1/2 flex-col items-end gap-2 sm:right-3">
        <GenplanTimeArcSlider value={timeOfDay} onChange={setTimeOfDay} />
        {mainMode === '3dmap' && (
          <div className="pointer-events-auto hidden flex-col gap-1 rounded-full border border-white/15 bg-[#0d1511]/85 p-1 backdrop-blur-md md:flex">
            <button
              type="button"
              aria-label="Zoom in 3D map"
              onClick={() => mapCameraActionRef.current?.zoomIn()}
              className="flex h-6 w-6 items-center justify-center rounded-full text-white/80 hover:bg-white/10 hover:text-white"
            >
              <ZoomIn className="h-3 w-3" />
            </button>
            <button
              type="button"
              aria-label="Zoom out 3D map"
              onClick={() => mapCameraActionRef.current?.zoomOut()}
              className="flex h-6 w-6 items-center justify-center rounded-full text-white/80 hover:bg-white/10 hover:text-white"
            >
              <ZoomOut className="h-3 w-3" />
            </button>
            <button
              type="button"
              aria-label="Rotate map +45 degrees"
              onClick={() => mapCameraActionRef.current?.rotateBy(45)}
              className="flex h-6 w-6 items-center justify-center rounded-full text-[9px] font-mono text-[#D6B47C] hover:bg-white/10"
            >
              45°
            </button>
          </div>
        )}
      </div>

      {/* Street 3D Pedestrian Waypoint Bar (positioned clear of top instruction pill) */}
      {mainMode === 'street' && (
        <div className="pointer-events-auto absolute top-[88px] left-1/2 z-30 flex max-w-[94vw] -translate-x-1/2 items-center gap-1 overflow-x-auto rounded-full border border-[#D6B47C]/40 bg-[#0d1511]/94 p-1 shadow-xl backdrop-blur-md">
          {(
            [
              { id: 'gate', label: 'Entry Gate' },
              { id: 'boulevard', label: 'Boulevard' },
              { id: 'central', label: 'Central Court' },
              { id: 'clubhouse', label: 'Club / Landmark' },
            ] as { id: StreetViewWaypoint; label: string }[]
          ).map((wp) => (
            <button
              key={wp.id}
              type="button"
              onClick={() => handleSelectStreetWaypoint(wp.id)}
              className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold transition ${
                streetWaypoint === wp.id
                  ? 'bg-[#D6B47C] text-[#14160F]'
                  : 'text-white/75 hover:text-white'
              }`}
            >
              {wp.label}
            </button>
          ))}
        </div>
      )}

      {/* 8. Bottom Center Nearby Category Dock + Clickable Nearby Strip (Aerial 3D & 3D Map) */}
      <div className="pointer-events-none absolute inset-x-2 bottom-[104px] z-30 flex flex-col items-center gap-2 md:bottom-[104px]">
        {isNearbyOpen && (
          <div className="pointer-events-auto flex max-w-2xl items-center gap-1.5 overflow-x-auto rounded-full border border-[#D6B47C]/35 bg-[#0C0E12]/92 px-3 py-1.5 shadow-2xl backdrop-blur-xl">
            {record.pois
              .filter(
                (p) =>
                  nearbyCategory === 'all' || p.category === mapDockToPoiCategory(nearbyCategory)
              )
              .map((poi) => {
                const dist = measureDistanceBetween(record.originWgs84, poi.wgs84);
                const selected = activePoi?.id === poi.id;
                return (
                  <button
                    key={poi.id}
                    type="button"
                    onClick={() => setActivePoi(poi)}
                    className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-medium transition ${
                      selected
                        ? 'border-[#D6B47C] bg-[#D6B47C] text-[#14160F]'
                        : 'border-white/15 bg-white/5 text-white/90 hover:border-[#D6B47C]'
                    }`}
                  >
                    <span className="font-semibold">{poi.name}</span>{' '}
                    <span className={selected ? 'text-[#14160F]/80' : 'text-[#D6B47C]'}>
                      · {dist.distanceText}
                    </span>
                  </button>
                );
              })}
          </div>
        )}
      </div>

      <div className="block">
        <GenplanNearbyDock
          isOpen={isNearbyOpen}
          onToggleOpen={() => {
            const next = !isNearbyOpen;
            setIsNearbyOpen(next);
            if (!next) setActivePoi(null);
          }}
          radiusKm={nearbyRadiusKm}
          onRadiusChange={setNearbyRadiusKm}
          activeCategory={nearbyCategory}
          onCategoryChange={(cat) => {
            setNearbyCategory(cat);
            setIsNearbyOpen(true);
            const firstMatch =
              cat === 'all'
                ? record.pois[0]
                : record.pois.find((p) => p.category === mapDockToPoiCategory(cat));
            if (firstMatch) setActivePoi(firstMatch);
          }}
          counts={nearbyCounts}
        />
      </div>

      {/* 9. Bottom Right Compass Dial + Aerial / 3D Map Mode Toggle (Desktop) */}
      <div className="hidden md:block">
        <GenplanBottomRightControls
          compassDeg={compassDeg}
          mainMode={mainMode}
          onSelectMode={handleSelectMode}
        />
      </div>
    </div>
  );
}
