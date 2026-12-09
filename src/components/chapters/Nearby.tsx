"use client";
import { useState, type CSSProperties } from "react";
import { Chapter } from "../Chapter";
import { Split } from "../ui/Split";
import { Portrait } from "../ui/Visuals";
import { TiltCard } from "../ui/TiltCard";
import { IconEye, IconPin } from "../ui/Icons";
import { useLang } from "@/lib/context";
import type { PortraitKey } from "@/content/site";

/** Map positions are physical (maps are not mirrored for right-to-left). */
const AREAS: { x: number; y: number; r: number; people: PortraitKey[] }[] = [
  { x: 26, y: 30, r: 15, people: ["a", "c"] },
  { x: 72, y: 24, r: 13, people: ["b"] },
  { x: 76, y: 70, r: 16, people: ["d", "a", "b"] },
  { x: 22, y: 74, r: 12, people: ["c"] },
];
const YOU = { x: 50, y: 50, r: 19 };

function MapCard({ visible }: { visible: boolean }) {
  const { copy } = useLang();
  const n = copy.nearby;
  return (
    <TiltCard className={`map-card ${visible ? "" : "is-hidden"}`} tilt={8}>
      <svg className="map-svg" viewBox="0 0 600 440" preserveAspectRatio="xMidYMid slice" aria-hidden>
        <defs>
          <pattern id="grid" width="28" height="28" patternUnits="userSpaceOnUse">
            <path d="M28 0H0V28" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="600" height="440" fill="url(#grid)" />
        <path className="map-water" d="M420 0 C 470 60, 560 70, 600 60 L600 0 Z" />
        <path className="map-water" d="M300 250 c 30 -24 80 -10 84 20 s -40 50 -76 36 -30 -38 -8 -56 Z" />
        <path className="map-park" d="M60 380 c 20 -40 90 -50 120 -20 s 10 60 -40 70 -100 -10 -80 -50 Z" />
        <g className="map-roads">
          <path d="M-10 120 C 120 140, 220 60, 330 110 S 520 200, 620 160" />
          <path d="M80 -10 C 110 120, 180 220, 170 450" />
          <path d="M-10 300 C 140 280, 260 340, 400 330 S 560 380, 620 420" />
          <path d="M470 -10 C 440 120, 520 260, 470 450" />
          <path className="minor" d="M-10 210 C 160 200, 420 230, 620 250" />
          <path className="minor" d="M300 -10 C 290 140, 320 300, 280 450" />
        </g>
      </svg>

      {AREAS.map((a, i) => (
        <div
          key={i}
          className="area"
          style={{ left: `${a.x}%`, top: `${a.y}%`, "--r": a.r, "--i": i } as CSSProperties}
        >
          <span className="area-glow" />
          <span className="area-people">
            {a.people.map((p, k) => (
              <Portrait key={k} who={p} />
            ))}
          </span>
          <span className="area-label">{n.areas[i + 1]}</span>
        </div>
      ))}

      <div className="area area-you" style={{ left: `${YOU.x}%`, top: `${YOU.y}%`, "--r": YOU.r } as CSSProperties}>
        <span className="radar" />
        <span className="area-glow" />
        <span className="you-ring">
          <Portrait who="you" />
        </span>
        <span className="area-label">
          {visible ? `${n.you} · ${n.areas[0]}` : n.hidden}
        </span>
      </div>

      <span className="map-chip glass">
        <IconPin />
        {n.broad}
      </span>
    </TiltCard>
  );
}

export function Nearby() {
  const { copy } = useLang();
  const n = copy.nearby;
  const [visible, setVisible] = useState(true);
  return (
    <Chapter index={6} label={copy.nav.chapters[6]} className="nearby">
      <div className="split reverse">
        <div className="copy">
          <p className="eyebrow" data-anim="up">
            {n.eyebrow}
          </p>
          <h2 className="title" data-anim="title">
            <Split text={n.title} />
          </h2>
          <p className="body" data-anim="up" data-d="0.05">
            {n.body}
          </p>
          <div className="glass-card vis-card" data-anim="up" data-d="0.1" data-no-swipe>
            <div className="vis-row">
              <span className="vis-ic">
                <IconEye />
              </span>
              <span className="vis-text">
                <strong id="vis-label">{n.toggle}</strong>
                <small key={String(visible)}>{visible ? n.on : n.off}</small>
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={visible}
                aria-labelledby="vis-label"
                className="switch switch-lg"
                onClick={() => setVisible((v) => !v)}
              >
                <span className="switch-knob" />
              </button>
            </div>
          </div>
          <div className="chip-row" data-anim="up" data-d="0.15">
            <span className="chip">{n.available}</span>
            <span className="chip">{n.broad}</span>
          </div>
        </div>
        <div className="visual" data-anim="visual">
          <MapCard visible={visible} />
        </div>
      </div>
    </Chapter>
  );
}
