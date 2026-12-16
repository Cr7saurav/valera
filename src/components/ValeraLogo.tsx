import { useId } from "react";

export function ValeraLogo({
  size = 40,
  showWordmark = true,
  subtitle = "Sovereign Real Estate",
}: {
  size?: number;
  showWordmark?: boolean;
  subtitle?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const shieldId = `valeraShieldBg-${uid}`;
  const goldId = `valeraGoldGrad-${uid}`;
  const emeraldId = `valeraEmeraldGrad-${uid}`;

  return (
    <div className="inline-flex items-center gap-3">
      <svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 drop-shadow-[0_4px_14px_rgba(217,182,100,0.22)] transition-transform duration-300 group-hover:scale-105"
        aria-hidden="true"
      >
        <defs>
          <linearGradient
            id={shieldId}
            x1="12"
            y1="12"
            x2="108"
            y2="108"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#0D2019" />
            <stop offset="55%" stopColor="#07120E" />
            <stop offset="100%" stopColor="#050A08" />
          </linearGradient>
          <linearGradient
            id={goldId}
            x1="20"
            y1="18"
            x2="100"
            y2="102"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#F6E3AF" />
            <stop offset="48%" stopColor="#D9B664" />
            <stop offset="100%" stopColor="#A68232" />
          </linearGradient>
          <linearGradient
            id={emeraldId}
            x1="36"
            y1="26"
            x2="84"
            y2="92"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
        </defs>

        <path
          d="M26 10 H94 L110 26 V94 L94 110 H26 L10 94 V26 Z"
          fill={`url(#${shieldId})`}
          stroke={`url(#${goldId})`}
          strokeWidth="3.2"
        />
        <path
          d="M30 16 H90 L104 30 V90 L90 104 H30 L16 90 V30 Z"
          stroke="#10B981"
          strokeOpacity="0.28"
          strokeWidth="1.2"
        />
        <path
          d="M32 34 L46 34 L60 76 L54 90 L32 34 Z"
          fill={`url(#${goldId})`}
        />
        <path
          d="M88 34 L74 34 L60 76 L66 90 L88 34 Z"
          fill={`url(#${goldId})`}
          fillOpacity="0.88"
        />
        <path
          d="M60 76 L66 90 L60 96 L54 90 Z"
          fill={`url(#${emeraldId})`}
        />
        <path
          d="M60 24 L67 33 L60 40 L53 33 Z"
          fill={`url(#${emeraldId})`}
        />
        <path
          d="M38 46 H49 M71 46 H82 M42 58 H52 M68 58 H78"
          stroke="#07120E"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>

      {showWordmark && (
        <div className="whitespace-nowrap">
          <span className="block text-[15px] font-bold tracking-[0.24em] text-white">
            VALERA
          </span>
          <span className="block text-[9px] font-semibold uppercase tracking-[0.2em] text-emerald-400">
            {subtitle}
          </span>
        </div>
      )}
    </div>
  );
}
