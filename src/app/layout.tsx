import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Cormorant_Garamond } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ValeraMotionProvider } from "@/components/MotionPrimitives";
import { HouseConciergeWidget } from "@/components/HouseConciergeWidget";
import { StructuredData } from "@/components/StructuredData";
import { BRAND } from "@/lib/brand";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
});

const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-serif",
});

export const metadata: Metadata = {
  metadataBase: new URL(BRAND.siteUrl),
  title: `${BRAND.brandName} | Verified Plots & Land Across Noida, Jewar, Bihar & Uttarakhand`,
  description:
    "Explore verified freehold plots, RERA parcels, farmland, and Noida Expressway commercial land by The House of Luxmi & Raadha. Transparent registry, road-width & ROI checks before you visit.",
  alternates: {
    canonical: BRAND.siteUrl,
  },
  manifest: "/manifest.json",
  openGraph: {
    url: BRAND.siteUrl,
    title: `${BRAND.brandName} — ${BRAND.tagline}`,
    description:
      "Verified residential plots, farmland, Jewar Airport plots, Noida Expressway land & Uttarakhand freehold parcels with clear hold-cost and break-even arithmetic.",
    siteName: BRAND.brandName,
    type: "website",
    locale: "en_IN",
    images: [
      {
        url: "/media/hero-sunrise-river-land-poster.jpg",
        width: 1200,
        height: 630,
        alt: `${BRAND.brandName} — Verified Land & Legacy Holdings`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${BRAND.brandName} | Land. Love. Legacy.`,
    description: BRAND.quote,
    images: ["/media/hero-sunrise-river-land-poster.jpg"],
  },
};

const REAL_ESTATE_AGENT_LD = {
  "@context": "https://schema.org",
  "@type": ["RealEstateAgent", "LocalBusiness"],
  name: BRAND.brandName,
  alternateName: ["The HOLR", BRAND.shortName],
  legalName: BRAND.legalName,
  url: BRAND.siteUrl,
  image: `${BRAND.siteUrl.replace(/\/$/, "")}/media/hero-sunrise-river-land-poster.jpg`,
  description: `${BRAND.descriptor}. ${BRAND.quote}`,
  slogan: BRAND.tagline,
  email: BRAND.advisoryEmail,
  address: {
    "@type": "PostalAddress",
    streetAddress: "AG-51, Sector 144",
    addressLocality: "Noida",
    addressRegion: "UP",
    postalCode: "201306",
    addressCountry: "IN",
  },
  areaServed: [
    "Noida",
    "Jewar",
    "Yamuna Expressway",
    "Gurugram",
    "Garhmukteshwar",
    "Vrindavan",
    "Bihar",
    "Munger",
    "Gaya Ji",
    "Bodh Gaya",
    "Uttarakhand",
    "Dehradun",
    "Rishikesh",
    "Haridwar",
    "Jim Corbett",
    "Panchkula",
    "Goa",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="light" className={`${sans.variable} ${serif.variable}`}>
      <body className="relative min-h-screen bg-[#F7F3EA] text-[#172820] antialiased">
        <StructuredData data={REAL_ESTATE_AGENT_LD} />
        <ThemeProvider>
          <ValeraMotionProvider>
            <div className="relative z-10 flex min-h-screen flex-col">
              <Navbar />
              <main className="flex-1">{children}</main>
              <Footer />
              <HouseConciergeWidget />
            </div>
          </ValeraMotionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
