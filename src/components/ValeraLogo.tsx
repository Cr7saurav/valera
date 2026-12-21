import { useId } from "react";
import { BRAND } from "@/lib/brand";

export function BrandLogo({
  size = 38,
  showWordmark = true,
  subtitle = "Munger Origin • Land Advisory",
  onDark = false,
}: {
  size?: number;
  showWordmark?: boolean;
  subtitle?: string;
  onDark?: boolean;
}) {
  const uid = useId().replace(/:/g, "");
  const brassId = `lrBrassGrad-${uid}`;

  return (
    <div className="inline-flex min-w-0 max-w-full items-center gap-2 sm:gap-3">
      <svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={brassId} x1="20" y1="18" x2="100" y2="102" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#C5A373" />
            <stop offset="100%" stopColor="#947347" />
          </linearGradient>
        </defs>

        <path
          d="M28 10 H92 L110 28 V92 L92 110 H28 L10 92 V28 Z"
          fill="#172820"
          stroke={`url(#${brassId})`}
          strokeWidth="3"
        />
        <path
          d="M34 34 H44 V78 H62 V86 H34 V34 Z"
          fill={`url(#${brassId})`}
        />
        <path
          d="M58 34 H76 C84.5 34 89 39 89 47 C89 53.5 85 57.8 78.5 59.5 L90 86 H79.5 L69 60.8 H67 V86 H58 V34 Z M67 42 V53.5 H75 C78.8 53.5 80.5 51.4 80.5 47.7 C80.5 44 78.8 42 75 42 H67 Z"
          fill="#FCFAF6"
        />
      </svg>

      {showWordmark && (
        <div className="min-w-0 leading-none">
          <span
            className={`block text-[9px] font-semibold tracking-[0.22em] uppercase sm:text-[10px] ${
              onDark ? "text-[#C5A373]" : "text-[#745834] [[data-theme=dark]_&]:text-[#C5A373]"
            }`}
          >
            The House of
          </span>
          <span
            className={`font-display mt-0.5 block truncate text-[12.5px] font-semibold tracking-[0.06em] uppercase sm:text-base sm:tracking-[0.1em] xl:text-lg ${
              onDark ? "!text-[#FCFAF6]" : "text-[#172820] [[data-theme=dark]_&]:text-[#FCFAF6]"
            }`}
          >
            Luxmi &amp; Raadha
          </span>
          {subtitle && (
            <span
              className={`mt-0.5 hidden text-[9.5px] font-medium tracking-[0.13em] uppercase xl:block ${
                onDark ? "text-[#F7F3EA]/75" : "text-[#4C5851] [[data-theme=dark]_&]:text-[#F7F3EA]/75"
              }`}
            >
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export const ValeraLogo = BrandLogo;
