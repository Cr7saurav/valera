import { useId } from "react";

export function BrandLogo({
  size = 42,
  showWordmark = true,
  subtitle = "Land. Love. Legacy.",
  onDark = false,
}: {
  size?: number;
  showWordmark?: boolean;
  subtitle?: string;
  onDark?: boolean;
}) {
  const uid = useId().replace(/:/g, "");
  const goldGradId = `lrCrestGold-${uid}`;
  const goldSoftId = `lrCrestSoft-${uid}`;
  const velvetBgId = `lrVelvetBg-${uid}`;

  return (
    <div className="inline-flex min-w-0 max-w-full items-center gap-3 sm:gap-3.5">
      {/* Bespoke Interlocking L & R Heritage Crest */}
      <svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 drop-shadow-[0_2px_10px_rgba(16,28,22,0.22)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={velvetBgId} x1="12" y1="8" x2="108" y2="112" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1A3025" />
            <stop offset="55%" stopColor="#101E17" />
            <stop offset="100%" stopColor="#0A140F" />
          </linearGradient>
          <linearGradient id={goldGradId} x1="16" y1="14" x2="106" y2="106" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F5E2B3" />
            <stop offset="40%" stopColor="#D7B472" />
            <stop offset="72%" stopColor="#A67E42" />
            <stop offset="100%" stopColor="#E6C98C" />
          </linearGradient>
          <linearGradient id={goldSoftId} x1="30" y1="26" x2="90" y2="94" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ECD59F" />
            <stop offset="100%" stopColor="#C19A5B" />
          </linearGradient>
        </defs>

        {/* Outer Chamfered Seal & Brushed Champagne Frame */}
        <path
          d="M30 8 H90 L112 30 V90 L90 112 H30 L8 90 V30 Z"
          fill={`url(#${velvetBgId})`}
          stroke={`url(#${goldGradId})`}
          strokeWidth="2.5"
        />

        {/* Delicate Inner Recessed Filigree Hairline */}
        <path
          d="M33 14.5 H87 L105.5 33 V87 L87 105.5 H33 L14.5 87 V33 Z"
          stroke={`url(#${goldGradId})`}
          strokeOpacity="0.45"
          strokeWidth="0.9"
        />

        {/* Subtle Cardinal Diamond Ticks (12, 6 o'clock crown flourish) */}
        <path d="M60 11 L63.2 14.5 L60 18 L56.8 14.5 Z" fill={`url(#${goldGradId})`} />
        <path d="M60 102 L63.2 105.5 L60 109 L56.8 105.5 Z" fill={`url(#${goldGradId})`} />

        {/* Architectural Serif L (Champagne Metallic) with subtle footed serifs */}
        <path
          d="M31 33 H44.5 V35.2 H41.2 V82 H55.8 C59.2 82 61.5 79.6 62.6 75.5 H64.8 L63.6 86 H31 V83.8 H34.5 V35.2 H31 V33 Z"
          fill={`url(#${goldGradId})`}
        />

        {/* Flowing Horizon Hairline Uniting L & R */}
        <path
          d="M28 92.5 H92"
          stroke={`url(#${goldSoftId})`}
          strokeOpacity="0.5"
          strokeWidth="0.85"
        />

        {/* Sculpted Serif R (Porcelain Ivory with refined bowl & sweeping leg) */}
        <path
          d="M55 33 H75.5 C84.5 33 89.5 38.2 89.5 46.2 C89.5 53.1 84.8 57.6 77.6 59.1 L88.2 82.8 L92 83.8 V86 H79.2 L68.8 60.4 H65 V83.8 H68.4 V86 H55 V83.8 H58.2 V35.2 H55 V33 Z M65 36.2 V57.4 H74 C79.5 57.4 82.4 53.9 82.4 46.8 C82.4 39.8 79.5 36.2 74 36.2 H65 Z"
          fill="#FCFAF6"
        />
      </svg>

      {showWordmark && (
        <div className="min-w-0 leading-none">
          <div className="flex items-center gap-1.5">
            <span
              className={`block text-[8.5px] font-semibold tracking-[0.28em] uppercase sm:text-[9.5px] ${
                onDark
                  ? "text-[#E2C188]"
                  : "text-[#8B6D43] [[data-theme=dark]_&]:text-[#E2C188]"
              }`}
            >
              The House of
            </span>
            <span
              aria-hidden="true"
              className={`hidden h-px w-5 sm:inline-block ${
                onDark
                  ? "bg-[#C5A373]/45"
                  : "bg-[#947347]/45 [[data-theme=dark]_&]:bg-[#C5A373]/45"
              }`}
            />
          </div>

          <span
            className={`font-display mt-0.5 block truncate text-[13.5px] font-semibold tracking-[0.12em] uppercase sm:text-[18px] sm:tracking-[0.14em] xl:text-[20px] ${
              onDark
                ? "!text-[#FCFAF6]"
                : "text-[#172820] [[data-theme=dark]_&]:text-[#FCFAF6]"
            }`}
          >
            Luxmi &amp; Raadha
          </span>

          {subtitle && (
            <div className="mt-1 hidden items-center gap-2 xl:flex">
              <span
                className={`text-[9px] font-medium tracking-[0.22em] uppercase ${
                  onDark
                    ? "text-[#F7F3EA]/72"
                    : "text-[#5C5349] [[data-theme=dark]_&]:text-[#E2C188]/80"
                }`}
              >
                {subtitle}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export const ValeraLogo = BrandLogo;
