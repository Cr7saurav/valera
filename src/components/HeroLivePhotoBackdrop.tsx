"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Video } from "lucide-react";

export function HeroLivePhotoBackdrop() {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq =
      typeof window !== "undefined" && window.matchMedia
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : null;
    if (!mq) return;
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  return (
    <>
      {reducedMotion ? (
        <Image
          src="/media/hero-sunrise-river-land-poster.jpg"
          alt="Morning sunlight filtering through green trees beside a calm riverfront landscape"
          fill
          priority
          fetchPriority="high"
          sizes="100vw"
          className="object-cover object-center"
        />
      ) : (
        <video
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster="/media/hero-sunrise-river-land-poster.jpg"
          aria-label="Live ambient sunrise video over lush green riverside land"
          className="absolute inset-0 h-full w-full object-cover object-center"
        >
          <source src="/media/hero-sunrise-river-land.mp4" type="video/mp4" />
        </video>
      )}

      {/* Targeted left-bottom scrim so left typography reads crisply while landscape glows brightly */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#0C1611]/90 via-[#0C1611]/32 to-[#0C1611]/12"
      />
      <div
        aria-hidden="true"
        className="hidden sm:block absolute inset-0 bg-gradient-to-r from-[#0C1611]/80 via-[#0C1611]/35 to-transparent"
      />

      {/* Single subtle provenance pill */}
      <div className="pointer-events-none absolute right-4 top-4 z-20 sm:right-6 sm:top-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#E2C188]/45 bg-[#0C1611]/75 px-3 py-1.5 text-[10.5px] font-medium text-[#FCFAF6] backdrop-blur-md">
          <Video className="h-3.5 w-3.5 text-[#E2C188]" />
          <span>Ambient Real Footage · Riverfront &amp; Land</span>
        </div>
      </div>
    </>
  );
}
