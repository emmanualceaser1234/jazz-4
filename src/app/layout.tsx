import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Inter, JetBrains_Mono, Caveat, IBM_Plex_Sans_Arabic, Amiri, Aref_Ruqaa } from "next/font/google";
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
  title: "Jazz · Dating for adults, with Maya to help you say hello",
  description:
    "Jazz is an 18+ dating app. Discover people nearby, match when you both like each other, chat and make plans, with Maya to help you start the conversation.",
  openGraph: {
    title: "Jazz · Dating for adults",
    description: "Discover people nearby, match when you both like each other, and start a conversation. Maya can help with the first message.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0b0810",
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
