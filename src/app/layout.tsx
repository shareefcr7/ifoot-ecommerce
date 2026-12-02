import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import { introHeadScript } from "@/frontend/components/intro";
import { brand } from "@/lib/config";
import "./globals.css";

const serif = Cormorant_Garamond({ variable: "--font-cormorant", subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"] });
const sans = Manrope({ variable: "--font-manrope", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(brand.siteUrl),
  title: { default: `${brand.name} — ${brand.tagline}`, template: `%s | ${brand.name}` },
  description: "Handmade ladies' footwear, wedding chappals and heels from iFoot, crafted in Faroke, Kozhikode, Kerala since 2010. Order easily on WhatsApp.",
  openGraph: { siteName: brand.name, type: "website", locale: "en_IN", images: ["/images/editorial/high-heels-001-wide.webp"] },
  twitter: { card: "summary_large_image" },
  icons: { icon: "/brand/logo-mark.png" },
};

export const viewport: Viewport = { themeColor: "#171313" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" data-scroll-behavior="smooth" className={`${serif.variable} ${sans.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: introHeadScript }} />
      </head>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
