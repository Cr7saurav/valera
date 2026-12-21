import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Cormorant_Garamond } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ValeraMotionProvider } from "@/components/MotionPrimitives";
import { HouseConciergeWidget } from "@/components/HouseConciergeWidget";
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
  title: `${BRAND.brandName} | Find land for the life you have in mind`,
  description:
    "Explore residential plots, farmland, and Noida Sector 150 commercial opportunities. Rooted in Munger, Bihar, with clear cash-needed and break-even numbers before you plan a visit.",
  manifest: "/manifest.json",
  openGraph: {
    url: BRAND.siteUrl,
    title: `${BRAND.brandName} — ${BRAND.tagline}`,
    description:
      "Rooted in Munger, Bihar. Explore residential plots, farmland, and commercial land with clear hold-cost and break-even arithmetic.",
    siteName: BRAND.brandName,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${BRAND.brandName} | Land. Love. Legacy.`,
    description: BRAND.quote,
  },
};

const ORGANIZATION_LD = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: BRAND.brandName,
  alternateName: BRAND.shortName,
  url: BRAND.siteUrl,
  legalName: BRAND.legalName,
  description: `${BRAND.descriptor}. ${BRAND.quote}`,
  slogan: BRAND.tagline,
  address: {
    "@type": "PostalAddress",
    streetAddress: "Sector 144, Noida–Greater Noida Expressway",
    addressLocality: "Noida",
    addressRegion: "UP",
    postalCode: "201306",
    addressCountry: "IN",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="light" className={`${sans.variable} ${serif.variable}`}>
      <body className="relative min-h-screen bg-[#F7F3EA] text-[#172820] antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ORGANIZATION_LD) }}
        />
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
