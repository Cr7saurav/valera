"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";

export interface PurposeReelSlide {
  src: string;
  alt: string;
  label: string;
  scopeBadge: string;
}

export function PurposeChapterLiveShowcase({
  number,
  subtitle,
  slides,
}: {
  number: string;
  subtitle: string;
  slides: PurposeReelSlide[];
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [paused, slides.length]);

  const current = slides[index] || slides[0];

  return (
    <div className="relative h-[280px] w-full overflow-hidden border-b border-[#947347]/20 bg-[#101C16] sm:h-[380px] lg:h-[450px]">
      {slides.map((slide, i) => {
        const active = i === index;
        return (
          <div
            key={slide.src}
            className={`absolute inset-0 transition-opacity duration-1000 ${
              active ? "z-0 opacity-100" : "pointer-events-none z-0 opacity-0"
            }`}
          >
            <Image
              src={slide.src}
              alt={slide.alt}
              fill
              sizes="(max-width: 1280px) 100vw, 1280px"
              className={`object-cover object-center ${
                active && !paused ? "lr-kenburns-active" : ""
              }`}
            />
          </div>
        );
      })}

      {/* Contrast vignette preserving bright aerial center */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-[#0D1813]/85 via-[#0D1813]/15 to-[#0D1813]/25"
      />

      {/* Top Overlay: Live Aerial/Inventory Label + Slide Counter */}
      <div className="absolute left-4 right-4 top-4 z-20 flex flex-wrap items-center justify-between gap-2 sm:left-7 sm:right-7 sm:top-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#E2C188]/45 bg-[#0D1813]/80 px-3.5 py-1.5 text-[10.5px] font-semibold tracking-wide text-[#FCFAF6] backdrop-blur-md">
          <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-[#E2C188]" />
          <span className="uppercase tracking-[0.14em] text-[#E2C188]">
            {current.scopeBadge}
          </span>
          <span className="hidden text-[#FCFAF6]/50 sm:inline">·</span>
          <span className="hidden font-medium text-[#FCFAF6] sm:inline">{current.label}</span>
        </div>

        {/* Interactive Pause & Frame Switcher Dots */}
        <div className="flex items-center gap-1.5 rounded-full border border-[#FCFAF6]/20 bg-[#0D1813]/75 px-2.5 py-1.5 backdrop-blur-md">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setPaused((p) => !p);
            }}
            aria-label={paused ? "Resume live aerial reel" : "Pause live aerial reel"}
            className="mr-1 inline-flex h-5 w-5 items-center justify-center rounded-full text-[#E2C188] hover:bg-[#FCFAF6]/15"
          >
            {paused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
          </button>

          {slides.map((s, i) => (
            <button
              key={s.src}
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIndex(i);
              }}
              aria-label={`View slide ${i + 1}: ${s.label}`}
              className={`h-2 rounded-full transition-all ${
                i === index
                  ? "w-5 bg-[#E2C188]"
                  : "w-2 bg-[#FCFAF6]/45 hover:bg-[#FCFAF6]/80"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Bottom Overlay: Chapter Index + Active Frame Title on Mobile + Subtitle */}
      <div className="pointer-events-none absolute bottom-5 left-5 right-5 z-20 flex items-end justify-between gap-4 sm:bottom-7 sm:left-8 sm:right-8">
        <div>
          <span className="font-display block text-5xl font-semibold leading-none text-[#E2C188]/95 sm:text-6xl">
            {number}
          </span>
          <p className="mt-1.5 text-[11px] font-medium text-[#FCFAF6]/90 sm:hidden">
            {current.label}
          </p>
        </div>

        <span className="hidden rounded-full border border-[#FCFAF6]/25 bg-[#0D1813]/75 px-3.5 py-1.5 text-[11px] font-medium tracking-wider text-[#FCFAF6] backdrop-blur-md sm:inline-block">
          {subtitle}
        </span>
      </div>
    </div>
  );
}
