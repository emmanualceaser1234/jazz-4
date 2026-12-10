import { ImageResponse } from "next/og";

// Social share card, generated at build time (shared by / and /ar).
export const alt = "Jazz · Dating for adults, with Maya to help you say hello";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// soft CMYK glows, layered on one background (fading to the base colour, not to transparent white)
const BASE = "#fdf7f3";
const FADE = "rgba(253, 247, 243, 0)";
const GLOWS = [
  `radial-gradient(circle at 8% 6%, rgba(255, 92, 170, 0.5) 0%, ${FADE} 42%)`,
  `radial-gradient(circle at 94% 88%, rgba(64, 200, 255, 0.5) 0%, ${FADE} 40%)`,
  `radial-gradient(circle at 36% 112%, rgba(255, 226, 80, 0.6) 0%, ${FADE} 38%)`,
].join(", ");

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ position: "relative", width: "100%", height: "100%", display: "flex", backgroundColor: BASE, backgroundImage: GLOWS }}>
        <div style={{ position: "relative", display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 96px", width: "100%" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div style={{ width: 64, height: 64, borderRadius: 64, backgroundImage: "linear-gradient(135deg, #8f6bff, #ff4fb4 45%, #ffe14d 70%, #2cc6ff)" }} />
            <div style={{ display: "flex", fontSize: 30, padding: "6px 18px", borderRadius: 40, border: "2px solid rgba(22,18,31,0.25)", color: "#16121f" }}>18+</div>
          </div>
          <div style={{ display: "flex", fontSize: 190, lineHeight: 1, letterSpacing: -6, color: "#16121f", marginTop: 26 }}>Jazz</div>
          <div style={{ display: "flex", fontSize: 50, color: "#16121f", marginTop: 18, maxWidth: 900, lineHeight: 1.15 }}>
            Say hello to someone nearby.
          </div>
          <div style={{ display: "flex", fontSize: 30, color: "rgba(22,18,31,0.7)", marginTop: 18, maxWidth: 860, lineHeight: 1.35 }}>
            Discover people nearby, match when you both like each other, and let Maya help with the first message.
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
