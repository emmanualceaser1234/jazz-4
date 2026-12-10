import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Inter, JetBrains_Mono, Caveat, IBM_Plex_Sans_Arabic, Amiri, Aref_Ruqaa } from "next/font/google";
import { SITE_URL, pageMetadata } from "@/content/seo";
import "./globals.css";
import "./hud.css";
import "./chapters.css";

const display = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-display" });
const sans = Inter({ subsets: ["latin"], variable: "--font-sans" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });
const hand = Caveat({ subsets: ["latin"], weight: ["500", "700"], variable: "--font-hand", preload: false });
const arSans = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "500", "600"], variable: "--font-ar", preload: false });
const arDisplay = Amiri({ subsets: ["arabic"], weight: ["400", "700"], variable: "--font-ar-display", preload: false });
const arHand = Aref_Ruqaa({ subsets: ["arabic"], weight: ["400", "700"], variable: "--font-ar-hand", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: "Jazz",
  // English defaults; each page (/ and /ar) sets its own title, description, canonical and hreflang
  ...pageMetadata("en"),
  robots: { index: true, follow: true },
  formatDetection: { telephone: false, address: false, email: false },
};

export const viewport: Viewport = {
  themeColor: "#fdf7f3",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const noscriptCss = `<style>
html,body{overflow:auto!important;touch-action:auto!important;height:auto!important}
.stage{position:relative!important}
.chapter{position:relative!important;visibility:visible!important;min-height:100vh}
.loader,.hud,.curtain,.bg-canvas{display:none!important}
</style>`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const fonts = [display, sans, mono, hand, arSans, arDisplay, arHand].map((f) => f.variable).join(" ");
  return (
    <html lang="en" dir="ltr" className={fonts} suppressHydrationWarning>
      <body>
        {children}
        <noscript dangerouslySetInnerHTML={{ __html: noscriptCss }} />
      </body>
    </html>
  );
}
