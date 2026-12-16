"use client";

import dynamic from "next/dynamic";

export const DynamicPropertyMap = dynamic(
  () => import("./PropertyMap").then((mod) => mod.PropertyMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[520px] w-full items-center justify-center rounded-2xl border border-white/10 bg-[#091310] text-sm text-zinc-400">
        Loading geospatial asset map...
      </div>
    ),
  }
);
