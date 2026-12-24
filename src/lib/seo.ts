import { BRAND } from "@/lib/brand";
import {
  DEFAULT_DESTINATIONS,
  DESTINATION_RESEARCH,
  matchesDestination,
  type DestinationRecord,
} from "@/lib/placeTaxonomy";
import type { Property } from "@/lib/types";

export interface FaqItem {
  question: string;
  answer: string;
}

export function getCanonicalBase(): string {
  return BRAND.siteUrl.replace(/\/$/, "");
}

export function absoluteUrl(path: string): string {
  const base = getCanonicalBase();
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${base}${normalized}`;
}

export function inferTitleType(property: Property): string {
  const raw = `${property.titleStatus || ""} ${property.reraOrApprovalId || ""}`.toLowerCase();
  if (raw.includes("freehold")) return "Freehold";
  if (raw.includes("rera")) return "RERA-Approved";
  if (raw.includes("authority") || raw.includes("yeida") || raw.includes("noida authority") || raw.includes("mdda") || raw.includes("hrda") || raw.includes("harera")) {
    return "Authority-Allotted";
  }
  return property.titleStatus?.split("•")[0]?.trim() || "Verified Clear-Title";
}

export function extractRoadWidth(property: Property): string {
  const blob = `${property.summary || ""} ${property.projectUniqueness || ""} ${(property.highlights || []).join(" ")} ${property.connectivity.map((c) => c.label).join(" ")}`;
  const match = blob.match(/(\d+(?:\.\d+)?)\s*(?:m|meter|metre|ft|feet)\s*(?:wide\s*)?(?:road|approach|frontage|sector road|avenue)/i);
  if (match) return match[0].trim();
  const roadMatch = blob.match(/(\d+)\s*(?:m|ft)\s*road/i);
  if (roadMatch) return roadMatch[0].trim();
  if (property.assetClass === "Plot" || property.assetClass === "Agriculture Land") {
    return "Verify exact approach road width on site before token";
  }
  return "Wide sector / expressway access road";
}

export function findDestinationForProperty(property: Property): DestinationRecord | null {
  for (const dest of DEFAULT_DESTINATIONS) {
    if (matchesDestination(property, dest.slug)) {
      return dest;
    }
  }
  return null;
}

export function buildDestinationFaqs(
  destination: DestinationRecord,
  parcelCount: number
): FaqItem[] {
  const research = DESTINATION_RESEARCH[destination.slug];
  const registryNote =
    research?.localUnitsAndRegistryNote ||
    destination.planningAndRestrictionsNote ||
    "Verify mutation, land-use conversion, and statutory approvals before executing a registry deed.";
  const priceNote =
    research?.priceTrendSummary ||
    `Active pricing in ${destination.name}, ${destination.state} depends on exact approach road width, zoning classification, and title clarity.`;

  return [
    {
      question: `Are there verified freehold or RERA plots available in ${destination.name}, ${destination.state}?`,
      answer:
        parcelCount > 0
          ? `The House of Luxmi & Raadha currently tracks ${parcelCount} published ${parcelCount === 1 ? "parcel" : "parcels"} in ${destination.name}, ${destination.state}. Every listing is screened for approach road width, statutory approvals, and clear title status before you schedule a site visit.`
          : `We currently list 0 open verified parcels in ${destination.name}, ${destination.state} because we never publish unverified plots. You can register your interest to be notified as soon as title-checked freehold or authority parcels open.`,
    },
    {
      question: `What are the local land registry rules and planning checks in ${destination.name}?`,
      answer: registryNote,
    },
    {
      question: `How is ${destination.name} connected by highways, airports, or rail?`,
      answer: destination.approachAndAccessNote,
    },
    {
      question: `What are the current land price trends in ${destination.name} (2025–2026)?`,
      answer: priceNote,
    },
  ];
}

export function buildParcelFaqs(property: Property): FaqItem[] {
  const titleType = inferTitleType(property);
  const topConnectivity = property.connectivity
    .slice(0, 3)
    .map((c) => `${c.label} (${c.distance})`)
    .join(", ");

  const faqs: FaqItem[] = [
    {
      question: `What is the title and approval status of ${property.title}?`,
      answer: `${property.title} in ${property.microMarket}, ${property.city} carries ${titleType} status (${property.titleStatus}) with approval reference ${property.reraOrApprovalId}. Buyers should inspect final mutation/sub-lease extracts and demarcation on site prior to booking.`,
    },
    {
      question: `What plot or unit sizes are available at ${property.title}?`,
      answer: `Available configurations at ${property.title} cover ${property.areaDisplay}${property.unitConfigurations ? ` (${property.unitConfigurations})` : ""}. Minimum entry begins around ₹${property.minInvestmentInr.toLocaleString("en-IN")} (est. rate ₹${property.entryRateInr.toLocaleString("en-IN")}/${property.unitLabel}).`,
    },
    {
      question: `How well connected is ${property.microMarket}, ${property.city} to major landmarks?`,
      answer: topConnectivity
        ? `${property.title} offers proximity to ${topConnectivity}. Always verify peak-hour drive times during your live site walk-through with The House of Luxmi & Raadha.`
        : `${property.title} is situated in ${property.microMarket}, ${property.city}, ${property.state} (Lat ${property.latitude.toFixed(4)}, Lng ${property.longitude.toFixed(4)}). Request a site briefing for exact road approach measurements.`,
    },
    {
      question: `How do I book a site visit or verify registry charges for ${property.title}?`,
      answer: `${property.allInChargesNote || "Stamp duty, registration, and statutory charges vary by state and buyer deed category."} You can model full entry and holding costs in our ROI Lab and book an advisor-led site visit directly through The House of Luxmi & Raadha (AG-51, Sector 144, Noida).`,
    },
  ];

  return faqs;
}

export function buildBreadcrumbJsonLd(
  items: { name: string; url: string }[]
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function buildFaqJsonLd(faqs: FaqItem[]): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}
