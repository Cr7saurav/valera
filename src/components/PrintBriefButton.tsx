"use client";

import { Printer } from "lucide-react";

export function PrintBriefButton({ label = "Print / Redacted Brief" }: { label?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#172820]/20 bg-[#FCFAF6] px-3.5 text-xs font-semibold text-[#172820] hover:border-[#947347]"
    >
      <Printer className="h-3.5 w-3.5" />
      {label}
    </button>
  );
}
