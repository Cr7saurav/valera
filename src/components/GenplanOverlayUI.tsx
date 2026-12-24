'use client';

import React, { useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowDown,
  ArrowLeft,
  Building2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Coffee,
  Dumbbell,
  Hand,
  HeartPulse,
  Maximize2,
  Menu,
  Minimize2,
  Plane,
  Radar,
  RotateCcw,
  ShoppingBag,
  TrainFront,
  Trees,
  X,
} from 'lucide-react';

export type GenplanMainMode = 'aerial' | 'street' | '3dmap';
export type NearbyCategory =
  | 'all'
  | 'society'
  | 'metro'
  | 'expressway'
  | 'railway'
  | 'airport'
  | 'transit'
  | 'shopping'
  | 'parks'
  | 'dining'
  | 'health'
  | 'sports';

export interface ProjectedAerialPin {
  id: string;
  name: string;
  subtitle: string;
  etaText: string;
  distKm: number;
  category: Exclude<NearbyCategory, 'all'>;
  x: number;
  y: number;
  visible: boolean;
  isHero: boolean;
  imageUrl?: string;
}

export interface ProjectedZonePin {
  id: string;
  label: string;
  metric: string;
  targetStage: 'choose' | 'interior' | 'golf';
  x: number;
  y: number;
  visible: boolean;
}

interface TopBarProps {
  title: string;
  locationCaption: string;
  showBack: boolean;
  onBack: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  alphaScore: number;
  assetClass: string;
  onOpenCutaway: () => void;
  onResetCamera: () => void;
  onToggleMode: (m: GenplanMainMode) => void;
  mainMode: GenplanMainMode;
  hideCutaway?: boolean;
  accuracyBadge?: string;
  backHref?: string;
  backHrefLabel?: string;
  dossierHref?: string;
}

export function GenplanTopBar({
  title,
  locationCaption,
  showBack,
  onBack,
  isFullscreen,
  onToggleFullscreen,
  alphaScore,
  assetClass,
  onOpenCutaway,
  onResetCamera,
  onToggleMode,
  mainMode,
  hideCutaway = false,
  accuracyBadge,
  backHref = '/explore',
  backHrefLabel = 'All Assets',
  dossierHref = '#dossier',
}: TopBarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="pointer-events-auto relative z-40 grid h-[54px] grid-cols-[auto_1fr_auto] items-center gap-2 border-b border-white/10 bg-[#0d1511]/70 px-3 shadow-[0_8px_26px_rgba(0,0,0,0.22)] backdrop-blur-xl sm:h-[62px] sm:px-6">
      {/* Left slot: Contextual Back or All Assets link + live score pill */}
      <div className="flex items-center gap-2">
        {showBack ? (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0d1511]/80 px-3 py-1 text-[11px] font-medium text-[#f4f1ea] backdrop-blur-md transition hover:border-[#D6B47C]/60 hover:bg-white/10"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#D6B47C]" />
            <span>Back</span>
          </button>
        ) : (
          <Link
            href={backHref}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0d1511]/80 px-3 py-1 text-[11px] font-medium text-[#f4f1ea] backdrop-blur-md transition hover:border-[#D6B47C]/60 hover:bg-white/10"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#D6B47C]" />
            <span className="hidden sm:inline">{backHrefLabel}</span>
            <span className="sm:hidden">Explore</span>
          </Link>
        )}
        <span className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-black/35 px-2.5 py-1 text-[10px] font-semibold tracking-wider text-[#D6B47C] uppercase backdrop-blur-md lg:inline-flex">
          {assetClass} · {alphaScore}/100
        </span>
      </div>

      {/* Center slot: Emblem + Full Readable Project Title */}
      <div className="flex min-w-0 flex-col items-center justify-center px-1 text-center leading-tight">
        <div className="flex items-center gap-1.5">
          <div className="hidden h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-[#14160F]/90 shadow-[0_0_0_1px_rgba(214,180,124,0.65)] sm:flex">
            <Building2 className="h-2.5 w-2.5 text-[#D6B47C]" />
          </div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#f4f1ea] sm:text-[13px] sm:tracking-[0.15em]">
            {title}
          </span>
        </div>
        <div className="mt-0.5 hidden items-center gap-2 text-[9px] font-medium uppercase tracking-[0.15em] text-white/65 sm:flex">
          <span>{locationCaption}</span>
          {accuracyBadge && (
            <span className="rounded-full border border-[#D6B47C]/35 bg-[#D6B47C]/10 px-2 py-[1px] text-[8.5px] tracking-[0.08em] text-[#D6B47C]">
              {accuracyBadge}
            </span>
          )}
        </div>
      </div>

      {/* Right slot: Fullscreen + Hamburger Menu */}
      <div className="relative flex items-center justify-end gap-2">
        <button
          type="button"
          aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
          onClick={onToggleFullscreen}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-[#151517]/65 text-white/85 backdrop-blur-md transition hover:border-[#D6B47C]/60 hover:text-white"
        >
          {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
        </button>

        <button
          type="button"
          aria-label="Open tour menu"
          onClick={() => setMenuOpen((o) => !o)}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-[#151517]/65 text-white/90 backdrop-blur-md transition hover:border-[#D6B47C]/60"
        >
          {menuOpen ? <X className="h-3.5 w-3.5" /> : <Menu className="h-3.5 w-3.5" />}
        </button>

        {menuOpen && (
          <div className="absolute top-11 right-0 z-50 w-56 rounded-2xl border border-white/12 bg-[#0F1116]/95 p-3 shadow-2xl backdrop-blur-xl">
            <div className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D6B47C]">
              Interactive 3D Tour
            </div>
            <div className="space-y-1.5 text-xs">
              {!hideCutaway && (
                <button
                  type="button"
                  onClick={() => {
                    onOpenCutaway();
                    setMenuOpen(false);
                  }}
                  className="w-full rounded-full bg-[#D6B47C] px-3.5 py-2 text-center font-semibold text-[#14160F] transition hover:brightness-110"
                >
                  Open Floor Plan &amp; Specs
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  onToggleMode(mainMode === '3dmap' ? 'aerial' : mainMode === 'aerial' ? 'street' : '3dmap');
                  setMenuOpen(false);
                }}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-left text-white/85 transition hover:border-[#D6B47C]/40"
              >
                Switch to {mainMode === 'aerial' ? 'Street 3D Eye-Level' : mainMode === 'street' ? 'Live Satellite 3D Map' : 'Aerial Masterplan'}
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetCamera();
                  setMenuOpen(false);
                }}
                className="flex w-full items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-left text-white/85 transition hover:border-[#D6B47C]/40"
              >
                <RotateCcw className="h-3.5 w-3.5 text-[#D6B47C]" />
                Reset Camera Orbit
              </button>
              <a
                href={dossierHref}
                onClick={() => setMenuOpen(false)}
                className="flex w-full items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-left text-white/85 transition hover:border-[#D6B47C]/40"
              >
                <ArrowDown className="h-3.5 w-3.5 text-[#D6B47C]" />
                Financial Dossier &amp; EMI
              </a>
              <div className="my-1.5 border-t border-white/10 pt-1.5 flex items-center justify-between text-[10px] text-white/60">
                <Link href="/explore" className="hover:text-[#D6B47C]">Explorer</Link>
                <Link href="/roi" className="hover:text-[#D6B47C]">ROI Lab</Link>
                <Link href="/portfolio" className="hover:text-[#D6B47C]">Portfolio</Link>
                <Link href="/advisor" className="hover:text-[#D6B47C]">Desk</Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

/** Right-edge curved Bezier SVG sun arc scrubbing Daylight (0) -> Golden Sunset (0.45) -> Night (1). */
export function GenplanTimeArcSlider({
  value,
  onChange,
}: {
  value: number;
  onChange: (t: number) => void;
}) {
  const boxRef = useRef<HTMLDivElement | null>(null);
  const [dragging, setDragging] = useState(false);

  const updateFromClientY = (clientY: number) => {
    const el = boxRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const t = Math.max(0, Math.min(1, (clientY - rect.top) / Math.max(1, rect.height)));
    onChange(t);
  };

  // Quadratic Bezier point along M34 12 Q8 150 34 288 in 0..60 x 0..300
  const oneMinus = 1 - value;
  const xSvg = oneMinus * oneMinus * 44 + 2 * oneMinus * value * 10 + value * value * 44;
  const ySvg = oneMinus * oneMinus * 16 + 2 * oneMinus * value * 150 + value * value * 284;
  const leftPct = (xSvg / 60) * 100;
  const topPct = (ySvg / 300) * 100;
  const isNight = value > 0.72;
  const phaseLabel = value < 0.25 ? 'Daylight' : value < 0.72 ? 'Sunset' : 'Twilight';

  return (
    <div
      ref={boxRef}
      onPointerDown={(e) => {
        e.stopPropagation();
        setDragging(true);
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        updateFromClientY(e.clientY);
      }}
      onPointerMove={(e) => {
        if (!dragging) return;
        updateFromClientY(e.clientY);
      }}
      onPointerUp={() => setDragging(false)}
      onPointerCancel={() => setDragging(false)}
      title={`Time of Day: ${phaseLabel} (Drag vertical sun arc)`}
      className="pointer-events-auto relative h-[155px] w-[42px] cursor-ns-resize select-none touch-none sm:h-[180px]"
    >
      <svg viewBox="0 0 60 300" className="h-full w-full overflow-visible">
        <path
          d="M44 16 Q10 150 44 284"
          fill="none"
          stroke="rgba(243,234,217,0.34)"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>

      {dragging && (
        <span
          style={{ top: `${topPct}%` }}
          className="pointer-events-none absolute right-11 -translate-y-1/2 rounded-full border border-white/15 bg-black/80 px-2.5 py-0.5 text-[10px] font-semibold text-[#F3EAD9] backdrop-blur-md"
        >
          {phaseLabel}
        </span>
      )}

      <div
        style={{
          left: `${leftPct}%`,
          top: `${topPct}%`,
          background: isNight
            ? 'radial-gradient(circle at 35% 35%, #ffffff 0%, #9db4d6 45%, #5b78a8 100%)'
            : 'radial-gradient(circle at 35% 35%, #ffffff 0%, #F3EAD9 40%, #D6B47C 100%)',
          boxShadow: isNight
            ? '0 0 14px rgba(157,180,214,0.8), 0 0 28px rgba(110,145,200,0.45)'
            : '0 0 14px rgba(214,180,124,0.85), 0 0 28px rgba(255,190,110,0.45)',
        }}
        className="absolute h-[17px] w-[17px] -translate-x-1/2 -translate-y-1/2 rounded-full transition-transform duration-150 hover:scale-115"
      />
    </div>
  );
}

/** SVG glowing orange route polyline + hover preview cards + gold/dark interactive aerial markers. */
export function GenplanAerialRouteOverlay({
  pins,
  hoveredId,
  onHover,
  onSelectHero,
  onSelectLandmark,
}: {
  pins: ProjectedAerialPin[];
  hoveredId: string | null;
  onHover: (id: string | null) => void;
  onSelectHero: () => void;
  onSelectLandmark: (pin: ProjectedAerialPin) => void;
}) {
  const heroPin = pins.find((p) => p.isHero);
  const hoveredPin = pins.find((p) => p.id === hoveredId && !p.isHero);

  const midX = heroPin && hoveredPin ? (heroPin.x + hoveredPin.x) / 2 : 0;
  const midY = heroPin && hoveredPin ? (heroPin.y + hoveredPin.y) / 2 - 28 : 0;

  return (
    <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
      {/* Animated glowing amber-orange SVG route line */}
      {heroPin && hoveredPin && hoveredPin.visible && (
        <svg className="absolute inset-0 h-full w-full">
          <defs>
            <filter id="gp-route-glow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <path
            d={`M ${heroPin.x} ${heroPin.y} Q ${midX} ${midY} ${hoveredPin.x} ${hoveredPin.y}`}
            fill="none"
            stroke="#FF9628"
            strokeWidth="3"
            strokeLinecap="round"
            filter="url(#gp-route-glow)"
            className="animate-pulse"
          />
          <circle cx={heroPin.x} cy={heroPin.y} r="4.5" fill="#FF9628" />
          <circle cx={hoveredPin.x} cy={hoveredPin.y} r="4.5" fill="#FF9628" />
        </svg>
      )}

      {/* Route distance / ETA frosted pill midpoint */}
      {heroPin && hoveredPin && hoveredPin.visible && (
        <div
          style={{ transform: `translate(${midX}px, ${midY + 6}px) translate(-50%, -50%)` }}
          className="absolute top-0 left-0 rounded-full border border-[#FF9628]/45 bg-[#0C0E12]/90 px-2.5 py-0.5 text-[10px] font-semibold text-[#FFE2BD] shadow-lg backdrop-blur-md"
        >
          {hoveredPin.etaText}
        </div>
      )}

      {/* Interactive Circular Markers */}
      {pins.map(
        (pin) =>
          pin.visible && (
            <div
              key={pin.id}
              style={{ transform: `translate(${pin.x}px, ${pin.y}px)` }}
              className="pointer-events-auto absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2"
              onMouseEnter={() => onHover(pin.id)}
              onMouseLeave={() => onHover(null)}
            >
              {/* Hover Preview Card above pin */}
              {hoveredId === pin.id && (
                <div className="pointer-events-none absolute bottom-10 left-1/2 z-30 -translate-x-1/2">
                  <div className="w-[175px] overflow-hidden rounded-[14px] border border-white/15 bg-[#0C0E12]/92 shadow-2xl backdrop-blur-xl">
                    {pin.imageUrl && (
                      <div className="relative h-20 w-full overflow-hidden bg-zinc-900">
                        <Image src={pin.imageUrl} alt={pin.name} fill sizes="175px" className="object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0C0E12] via-transparent to-transparent" />
                      </div>
                    )}
                    <div className="px-2.5 py-2 text-center">
                      <div className="truncate text-[11px] font-semibold text-white">{pin.name}</div>
                      <div className="truncate text-[9px] text-[#D6B47C]">{pin.subtitle}</div>
                    </div>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => (pin.isHero ? onSelectHero() : onSelectLandmark(pin))}
                aria-label={pin.name}
                className={`group flex h-8 w-8 items-center justify-center rounded-full border transition duration-200 ${
                  pin.isHero
                    ? 'border-[#FFF1D6]/85 bg-[#D6B47C] text-[#14160F] shadow-[0_0_20px_rgba(214,180,124,0.68)] hover:scale-110'
                    : hoveredId === pin.id
                      ? 'scale-115 border-[#FF9628] bg-[#161922] text-[#FF9628] shadow-[0_0_16px_rgba(255,150,40,0.45)]'
                      : 'border-white/25 bg-[#0E1117]/88 text-[#F3EAD9] shadow-lg backdrop-blur-md hover:scale-110 hover:border-[#D6B47C]'
                }`}
              >
                {pin.isHero ? (
                  <Building2 className="h-4 w-4" />
                ) : pin.category === 'transit' ? (
                  pin.name.toLowerCase().includes('airport') ? (
                    <Plane className="h-3.5 w-3.5" />
                  ) : (
                    <TrainFront className="h-3.5 w-3.5" />
                  )
                ) : pin.category === 'parks' ? (
                  <Trees className="h-3.5 w-3.5" />
                ) : (
                  <Compass className="h-3.5 w-3.5" />
                )}
              </button>

              {pin.isHero && hoveredId !== pin.id && (
                <span className="pointer-events-none absolute top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-[#D6B47C]/40 bg-black/75 px-2.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-[#F3EAD9] backdrop-blur-md">
                  Inspect Tower
                </span>
              )}
            </div>
          ),
      )}
    </div>
  );
}

/** Stacked vertical tower zone pins + top drag hint + bottom Orbital Angle Dial (`#gp-spindial`). */
export function GenplanTowerZoneOverlay({
  zonePins,
  onSelectZone,
  orbitStepIdx,
  onStepOrbit,
}: {
  zonePins: ProjectedZonePin[];
  onSelectZone: (pin: ProjectedZonePin) => void;
  orbitStepIdx: number;
  onStepOrbit: (nextIdx: number) => void;
}) {
  const [hoveredZoneId, setHoveredZoneId] = useState<string | null>(null);
  const dotAngles = [20, 75, 130, 195, 250, 315];
  const cursorDeg = dotAngles[orbitStepIdx % dotAngles.length];
  const rad = (cursorDeg * Math.PI) / 180;
  const cx = 48 + Math.cos(rad) * 32;
  const cy = 54 + Math.sin(rad) * 14;

  return (
    <>
      {/* Top-Center Drag Hint Pill */}
      <div className="pointer-events-none absolute top-[62px] left-1/2 z-20 -translate-x-1/2">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/55 px-3.5 py-1 text-[10px] text-[#F3EAD9] backdrop-blur-md">
          <ChevronLeft className="h-3 w-3 text-[#D6B47C]" />
          <Hand className="h-3 w-3 text-[#D6B47C]" />
          <ChevronRight className="h-3 w-3 text-[#D6B47C]" />
        </div>
      </div>

      {/* Projected Facade Zone Pins */}
      <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
        {zonePins.map(
          (pin) =>
            pin.visible && (
              <div
                key={pin.id}
                style={{ transform: `translate(${pin.x}px, ${pin.y}px)` }}
                className="pointer-events-auto absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2"
                onMouseEnter={() => setHoveredZoneId(pin.id)}
                onMouseLeave={() => setHoveredZoneId(null)}
              >
                {hoveredZoneId === pin.id && (
                  <div className="pointer-events-none absolute top-1/2 left-10 z-30 -translate-y-1/2 whitespace-nowrap rounded-full border border-[#D6B47C]/45 bg-[#0C0E12]/92 px-3 py-1 shadow-xl backdrop-blur-md">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-white">
                      {pin.label}
                    </span>
                    <span className="ml-2 text-[9px] text-[#D6B47C]">{pin.metric}</span>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => onSelectZone(pin)}
                  aria-label={pin.label}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[#D6B47C]/65 bg-[#0F1218]/90 text-[#D6B47C] shadow-[0_4px_14px_rgba(0,0,0,0.55)] backdrop-blur-md transition hover:scale-115 hover:bg-[#D6B47C] hover:text-[#14160F]"
                >
                  <Building2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ),
        )}
      </div>

      {/* Bottom-Center 3D Orbital Angle Dial (#gp-spindial) */}
      <div className="pointer-events-auto absolute bottom-3 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1.5">
        <button
          type="button"
          aria-label="Previous camera angle"
          onClick={() => onStepOrbit((orbitStepIdx + 3) % 4)}
          className="flex h-6 w-6 items-center justify-center rounded-full border border-white/15 bg-black/60 text-white/80 backdrop-blur-md hover:border-[#D6B47C] hover:text-white"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </button>

        <div className="relative h-[58px] w-[82px]">
          <svg viewBox="0 0 96 68" className="h-full w-full overflow-visible">
            <ellipse
              cx="48"
              cy="42"
              rx="34"
              ry="14"
              fill="none"
              stroke="rgba(243,234,217,0.34)"
              strokeWidth="1.5"
            />
            {[0, 1, 2, 3].map((idx) => {
              const a = (idx * Math.PI) / 2;
              return (
                <circle
                  key={idx}
                  cx={48 + Math.cos(a) * 34}
                  cy={42 + Math.sin(a) * 14}
                  r="2.4"
                  fill="rgba(243,234,217,0.55)"
                />
              );
            })}
            {/* Central Wireframe Building */}
            <path
              d="M40 38 V20 L48 14 L56 20 V38 Z M45 38 V28 H51 V38"
              fill="rgba(21,21,23,0.45)"
              stroke="#F3EAD9"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <circle cx={cx} cy={cy - 12} r="4.5" fill="#D6B47C" />
          </svg>
        </div>

        <button
          type="button"
          aria-label="Next camera angle"
          onClick={() => onStepOrbit((orbitStepIdx + 1) % 4)}
          className="flex h-6 w-6 items-center justify-center rounded-full border border-white/15 bg-black/60 text-white/80 backdrop-blur-md hover:border-[#D6B47C] hover:text-white"
        >
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </>
  );
}

/** Bottom-center Nearby Dock + KM Radius Slider + Category Pills (`#gp-near`). */
export function GenplanNearbyDock({
  isOpen,
  onToggleOpen,
  radiusKm,
  onRadiusChange,
  activeCategory,
  onCategoryChange,
  counts,
}: {
  isOpen: boolean;
  onToggleOpen: () => void;
  radiusKm: number;
  onRadiusChange: (km: number) => void;
  activeCategory: NearbyCategory;
  onCategoryChange: (cat: NearbyCategory) => void;
  counts: Record<Exclude<NearbyCategory, 'all'>, number>;
}) {
  const leftCats: { id: Exclude<NearbyCategory, 'all'>; label: string; icon: React.ReactNode }[] = [
    { id: 'society', label: 'Societies', icon: <Building2 className="h-3 w-3" /> },
    { id: 'metro', label: 'Metro', icon: <TrainFront className="h-3 w-3" /> },
    { id: 'expressway', label: 'Expressway', icon: <Compass className="h-3 w-3" /> },
  ];
  const rightCats: { id: Exclude<NearbyCategory, 'all'>; label: string; icon: React.ReactNode }[] = [
    { id: 'railway', label: 'Railway', icon: <TrainFront className="h-3 w-3" /> },
    { id: 'airport', label: 'Airport', icon: <Plane className="h-3 w-3" /> },
    { id: 'parks', label: 'Parks', icon: <Trees className="h-3 w-3" /> },
  ];

  return (
    <div
      className={`pointer-events-none absolute inset-x-3 bottom-3 z-30 flex flex-col items-center gap-1.5 ${
        isOpen ? 'sm:pr-[155px]' : ''
      }`}
    >
      {isOpen && (
        <div className="pointer-events-auto flex items-center gap-2.5 rounded-full border border-white/12 bg-[#0C0E12]/90 px-3.5 py-1 shadow-xl backdrop-blur-xl">
          <input
            type="range"
            min={0.5}
            max={3.0}
            step={0.5}
            value={radiusKm}
            onChange={(e) => onRadiusChange(Number(e.target.value))}
            aria-label="Nearby radius in kilometers"
            className="h-1 w-24 cursor-pointer accent-[#D6B47C]"
          />
          <span className="num-tabular min-w-[44px] text-[11px] font-semibold text-[#D6B47C]">
            {radiusKm.toFixed(1)} km
          </span>
        </div>
      )}

      <div className="pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-1 rounded-full border border-white/12 bg-[#0C0E12]/88 p-1 shadow-2xl backdrop-blur-xl">
        {isOpen &&
          leftCats.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onCategoryChange(activeCategory === cat.id ? 'all' : cat.id)}
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9.5px] font-medium transition ${
                activeCategory === cat.id
                  ? 'bg-[#D6B47C] text-[#14160F]'
                  : 'text-white/80 hover:bg-white/10 hover:text-white'
              }`}
            >
              {cat.icon}
              <span>{cat.label}</span>
              <span className="opacity-65">{counts[cat.id]}</span>
            </button>
          ))}

        <button
          type="button"
          onClick={onToggleOpen}
          className={`inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-[10.5px] font-semibold transition ${
            isOpen
              ? 'bg-[#D6B47C] text-[#14160F]'
              : 'text-white/90 hover:bg-white/10'
          }`}
        >
          <Radar className={`h-3 w-3 ${isOpen ? 'rotate-90 transition-transform' : ''}`} />
          <span>Nearby</span>
        </button>

        {isOpen &&
          rightCats.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onCategoryChange(activeCategory === cat.id ? 'all' : cat.id)}
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9.5px] font-medium transition ${
                activeCategory === cat.id
                  ? 'bg-[#D6B47C] text-[#14160F]'
                  : 'text-white/80 hover:bg-white/10 hover:text-white'
              }`}
            >
              {cat.icon}
              <span>{cat.label}</span>
              <span className="opacity-65">{counts[cat.id]}</span>
            </button>
          ))}
      </div>
    </div>
  );
}

/** Bottom-right rotating Compass + Genplan `Aerial | Street 3D | 3D Map` segmented mode switch. */
export function GenplanBottomRightControls({
  compassDeg,
  mainMode,
  onSelectMode,
}: {
  compassDeg: number;
  mainMode: GenplanMainMode;
  onSelectMode: (m: GenplanMainMode) => void;
}) {
  return (
    <div className="pointer-events-auto absolute right-3 bottom-3 z-30 flex items-center gap-2">
      <div
        title="Compass Heading"
        className="hidden h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-[#0C0E12]/80 backdrop-blur-md sm:flex"
      >
        <div
          style={{ transform: `rotate(${compassDeg}deg)` }}
          className="relative flex h-6 w-6 items-center justify-center transition-transform duration-150"
        >
          <span className="h-2.5 w-[2px] -translate-y-1 rounded-full bg-[#D6B47C]" />
          <span className="absolute h-2.5 w-[2px] translate-y-1 rounded-full bg-white/40" />
        </div>
      </div>

      <div className="inline-flex items-center rounded-full border border-white/12 bg-[#0C0E12]/70 p-0.5 backdrop-blur-md">
        {(
          [
            { id: 'aerial', label: 'Aerial' },
            { id: 'street', label: 'Street 3D' },
            { id: '3dmap', label: '3D Map' },
          ] as { id: GenplanMainMode; label: string }[]
        ).map((tab) => {
          const active = mainMode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectMode(tab.id)}
              className={`rounded-full px-3 py-1 text-[10px] font-semibold transition ${
                active
                  ? 'bg-[#D6B47C]/95 text-[#14160F]'
                  : 'text-white/75 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
