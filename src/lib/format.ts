import type { AssetClass } from "./types";

/**
 * Formats an INR amount cleanly into Lakhs (L) or Crores (Cr) for wealth displays.
 */
export function formatInrCompact(amount: number): string {
  if (!Number.isFinite(amount)) return "₹0";
  const abs = Math.abs(amount);
  const sign = amount < 0 ? "-" : "";

  if (abs >= 10_000_000) {
    const cr = abs / 10_000_000;
    return `${sign}₹${cr >= 100 ? cr.toFixed(0) : cr.toFixed(2).replace(/\.00$/, "")} Cr`;
  }
  if (abs >= 100_000) {
    const lakhs = abs / 100_000;
    return `${sign}₹${lakhs >= 100 ? lakhs.toFixed(0) : lakhs.toFixed(1).replace(/\.0$/, "")} L`;
  }
  return `${sign}₹${Math.round(abs).toLocaleString("en-IN")}`;
}

export function formatInrFull(amount: number): string {
  if (!Number.isFinite(amount)) return "₹0";
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

export const ASSET_CLASS_META: Record<
  AssetClass,
  {
    color: string;
    bgTint: string;
    borderTint: string;
    badgeText: string;
    shortDesc: string;
  }
> = {
  Residential: {
    color: "#10b981",
    bgTint: "rgba(16, 185, 129, 0.14)",
    borderTint: "rgba(16, 185, 129, 0.35)",
    badgeText: "#34d399",
    shortDesc: "Luxury apartments & managed co-living with steady rental yield",
  },
  Plot: {
    color: "#f59e0b",
    bgTint: "rgba(245, 158, 11, 0.14)",
    borderTint: "rgba(245, 158, 11, 0.35)",
    badgeText: "#fbbf24",
    shortDesc: "NA-approved urban growth corridor plots for capital appreciation",
  },
  "Agriculture Land": {
    color: "#84cc16",
    bgTint: "rgba(132, 204, 22, 0.14)",
    borderTint: "rgba(132, 204, 22, 0.35)",
    badgeText: "#a3e635",
    shortDesc: "Managed farmland, agro-forestry & peri-urban land banking",
  },
  Commercial: {
    color: "#38bdf8",
    bgTint: "rgba(56, 189, 248, 0.14)",
    borderTint: "rgba(56, 189, 248, 0.35)",
    badgeText: "#7dd3fc",
    shortDesc: "Grade-A office floors & high-street retail with MNC leases",
  },
  Warehouse: {
    color: "#a855f7",
    bgTint: "rgba(168, 85, 247, 0.14)",
    borderTint: "rgba(168, 85, 247, 0.35)",
    badgeText: "#c084fc",
    shortDesc: "Grade-A logistics parks & cold-chain industrial hubs",
  },
};
