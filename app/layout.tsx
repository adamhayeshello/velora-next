import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import type { ReactNode } from "react";
import AnnouncementBar from "@/components/AnnouncementBar";
import CartDrawer from "@/components/CartDrawer";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import SearchOverlay from "@/components/SearchOverlay";
import SmoothScroll from "@/components/SmoothScroll";
import Toast from "@/components/Toast";
import { StoreProvider } from "@/lib/store";
import "./globals.css";

const serif = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-serif", display: "swap" });
const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://velora-next-gamma.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "VÉLORA — The Art of Fragrance", template: "%s · VÉLORA" },
  description: "Fine fragrances composed with amber, rare woods and luminous florals. Spray the bottle, live the minutes — notes, projection and longevity unfold hour by hour.",
  openGraph: { title: "VÉLORA — The Art of Fragrance", description: "Scent. Warmth. A Signature.", type: "website", images: ["/images-v3/amber-hours.webp"] },
  twitter: { card: "summary_large_image", title: "VÉLORA — The Art of Fragrance", description: "Scent. Warmth. A Signature." },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "VÉLORA",
  slogan: "The Art of Fragrance",
  url: siteUrl,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <StoreProvider>
          <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-espresso focus:px-4 focus:py-2 focus:text-ivory">Skip to content</a>
          <AnnouncementBar />
          <Header />
          <SmoothScroll />
          <main id="main">{children}</main>
          <Footer />
          <CartDrawer />
          <SearchOverlay />
          <Toast />
        </StoreProvider>
      </body>
    </html>
  );
}
