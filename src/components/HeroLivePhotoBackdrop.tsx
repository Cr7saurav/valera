"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Camera } from "lucide-react";

const LIVE_HERO_SLIDES = [
  {
    src: "/images/destinations/munger-kharagpur-lake-hero.jpg",
    alt: "Kharagpur Lake surrounded by hills in Munger district, Bihar — official district photograph",
    place: "Kharagpur Jheel · Munger, Bihar",
    source: "Official District Photo (munger.nic.in)",
    coords: "25.3708° N, 86.4734° E",
  },
  {
    src: "/images/destinations/munger-yoga-heritage.jpg",
    alt: "Bihar School of Yoga, Ganga Darshan Hilltop in Munger, Bihar",
    place: "Bihar School of Yoga · Munger, Bihar",
    source: "Real Location Photo (Wikimedia Commons)",
    coords: "25.3756° N, 86.4697° E",
  },
  {
    src: "/images/destinations/dehradun-valley.jpg",
    alt: "Doon Valley and Shivalik Foothills panorama near Rajpur Road, Dehradun",
    place: "Doon Valley · Dehradun, Uttarakhand",
    source: "Real Location Photo (Wikimedia Commons)",
    coords: "30.3752° N, 78.0811° E",
  },
  {
    src: "/images/destinations/panchkula-morni-hills.jpg",
    alt: "Morni Hills and Shivalik Foothills in Panchkula, Haryana",
    place: "Morni Foothills · Panchkula, Haryana",
    source: "Real Location Photo (Wikimedia Commons)",
    coords: "30.6942° N, 76.8606° E",
  },
] as const;

export function HeroLivePhotoBackdrop() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % LIVE_HERO_SLIDES.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, []);

  const current = LIVE_HERO_SLIDES[index];

  return (
    <>
      {LIVE_HERO_SLIDES.map((slide, i) => (
        <Image
          key={slide.src}
          src={slide.src}
          alt={slide.alt}
          fill
          priority={i === 0}
          sizes="100vw"
          className={`object-cover object-center transition-opacity duration-1000 ${
            i === index ? "opacity-100" : "opacity-0"
          }`}
        />
      ))}

      {/* Directional contrast scrim focused behind left text so real landscape remains bright & vivid */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#0C1611]/90 via-[#0C1611]/30 to-[#0C1611]/15"
      />
      <div
        aria-hidden="true"
        className="hidden sm:block absolute inset-0 bg-gradient-to-r from-[#0C1611]/82 via-[#0C1611]/38 to-transparent"
      />

      {/* Live Location Tag + Slide Switcher in top-right */}
      <div className="absolute right-4 top-4 z-20 flex flex-col items-end gap-2 sm:right-6 sm:top-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#E2C188]/45 bg-[#0C1611]/78 px-3 py-1.5 text-[10.5px] font-medium text-[#FCFAF6] backdrop-blur-md">
          <Camera className="h-3.5 w-3.5 text-[#E2C188]" />
          <span className="font-semibold text-[#E2C188]">Live Location Photo</span>
          <span className="hidden text-[#F7F3EA]/60 sm:inline">·</span>
          <span className="hidden sm:inline">{current.place}</span>
        </div>

        <div className="flex items-center gap-1.5 rounded-full border border-[#FCFAF6]/20 bg-[#0C1611]/65 px-2.5 py-1 backdrop-blur-md">
          <span className="mr-1 hidden text-[10px] text-[#F7F3EA]/80 md:inline">
            {current.source}
          </span>
          {LIVE_HERO_SLIDES.map((s, i) => (
            <button
              key={s.src}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`View real location photo: ${s.place}`}
              className={`h-2 rounded-full transition-all ${
                i === index
                  ? "w-5 bg-[#E2C188]"
                  : "w-2 bg-[#FCFAF6]/45 hover:bg-[#FCFAF6]/80"
              }`}
            />
          ))}
        </div>
      </div>
    </>
  );
}
