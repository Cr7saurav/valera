import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Cormorant_Garamond } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ThemeProvider } from "@/components/ThemeProvider";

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
  title: "Valera | Real Estate Asset Management & Wealth Creation",
  description:
    "Data-driven real estate asset management across Residential, Plots (100+ sq.yd), Agriculture Land, Commercial & Warehouses with satellite maps, EMI comparison & ROI.",
  manifest: "/manifest.json",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="dark" className={`${sans.variable} ${serif.variable}`}>
      <body className="relative min-h-screen bg-[var(--bg-primary)] antialiased">
        {/* Global fixed ambient luxury architectural background (visible in both Dark & Light mode) */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center bg-no-repeat opacity-35"
          style={{ backgroundImage: "url('/images/valera-bg.jpg')" }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(ellipse_at_top,rgba(5,10,8,0.35)_0%,rgba(5,10,8,0.78)_68%,rgba(5,10,8,0.92)_100%)] [[data-theme=light]_&]:bg-[radial-gradient(ellipse_at_top,rgba(245,248,246,0.68)_0%,rgba(245,248,246,0.88)_65%,rgba(245,248,246,0.96)_100%)]"
        />
        <ThemeProvider>
          <div className="relative z-10">
            <Navbar />
            <main>{children}</main>
            <Footer />
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
