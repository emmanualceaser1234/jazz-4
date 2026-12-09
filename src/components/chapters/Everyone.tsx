"use client";
import { useRef, useState, type CSSProperties } from "react";
import { Chapter } from "../Chapter";
import { Split } from "../ui/Split";
import { Orb } from "../ui/Visuals";
import { useLang } from "@/lib/context";
import { usePointerVars, useMedia } from "@/lib/hooks";
import type { ChapterBuilder } from "@/lib/anim";

const glyphs = [
  // the shy one: a small speech bubble
  <svg key="0" viewBox="0 0 64 64" aria-hidden>
    <path d="M14 16h36a6 6 0 0 1 6 6v16a6 6 0 0 1-6 6H30l-10 8v-8h-6a6 6 0 0 1-6-6V22a6 6 0 0 1 6-6Z" />
    <circle cx="24" cy="30" r="2.4" className="fill" />
    <circle cx="32" cy="30" r="2.4" className="fill" />
    <circle cx="40" cy="30" r="2.4" className="fill" />
  </svg>,
  // the overthinker: a tangled scribble
  <svg key="1" viewBox="0 0 64 64" aria-hidden>
    <path d="M10 40c6-14 14-22 20-18s-8 18-2 20 18-26 24-20-10 18-4 22 6-6 6-6" />
  </svg>,
  // back after a break: sunrise
  <svg key="2" viewBox="0 0 64 64" aria-hidden>
    <path d="M8 44h48M18 44a14 14 0 0 1 28 0" />
    <path d="M32 18v6M14 26l4 4M50 26l-4 4M8 36h4M52 36h4" />
  </svg>,
  // the busy one: clock
  <svg key="3" viewBox="0 0 64 64" aria-hidden>
    <circle cx="32" cy="33" r="20" />
    <path d="M32 21v12l8 6M26 8h12" />
  </svg>,
];

function PersonaCard({ i, name, front, back, helps }: { i: number; name: string; front: string; back: string; helps: string }) {
  const ref = useRef<HTMLButtonElement>(null);
  usePointerVars(ref, 14);
  const [flipped, setFlipped] = useState(false);
  return (
    <div className="persona" style={{ "--i": i } as CSSProperties}>
      <button
        ref={ref}
        type="button"
        className={`persona-card ${flipped ? "is-flipped" : ""}`}
        onClick={() => setFlipped((f) => !f)}
        aria-pressed={flipped}
        data-cursor="Maya"
      >
        <span className="persona-inner">
          <span className="persona-face persona-front">
            <span className="persona-glyph">{glyphs[i]}</span>
            <span className="persona-name">{name}</span>
            <span className="persona-text">{front}</span>
            <span className="persona-num">0{i + 1}</span>
          </span>
          <span className="persona-face persona-back">
            <span className="persona-help">
              <Orb size={26} />
              {helps}
            </span>
            <span className="persona-text">{back}</span>
          </span>
        </span>
      </button>
    </div>
  );
}

const build: ChapterBuilder = (tl, root, { rtl }) => {
  const R = rtl ? -1 : 1;
  const cards = Array.from(root.querySelectorAll<HTMLElement>(".persona"));
  const mid = (cards.length - 1) / 2;
  cards.forEach((c, i) => {
    const o = (i - mid) * R;
    tl.fromTo(
      c,
      { y: 220, x: -o * 60, rotate: o * 10, autoAlpha: 0 },
      { y: 0, x: 0, rotate: 0, autoAlpha: 1, duration: 0.55, ease: "power3.out" },
      0.36 + i * 0.06
    );
    tl.to(c, { y: -160, rotate: -o * 6, autoAlpha: 0, duration: 0.38, ease: "power2.in" }, 1.0 + i * 0.03);
  });
};

export function Everyone() {
  const { copy } = useLang();
  const e = copy.everyone;
  const touch = useMedia("(hover: none)");
  return (
    <Chapter index={3} label={copy.nav.chapters[3]} className="everyone" build={build}>
      <div className="stack">
        <div className="copy center">
          <p className="eyebrow" data-anim="up">
            <Orb size={16} />
            {e.eyebrow}
          </p>
          <h2 className="title title-md" data-anim="title">
            <Split text={e.title} />
          </h2>
          <p className="body" data-anim="up" data-d="0.05">
            {e.body}
          </p>
        </div>
        <div className="persona-row">
          {e.personas.map((p, i) => (
            <PersonaCard key={p.name} i={i} name={p.name} front={p.front} back={p.back} helps={e.mayaHelps} />
          ))}
        </div>
        <div className="everyone-foot" data-anim="up" data-d="0.15">
          <p className="tagline">
            <Split text={e.tagline} />
          </p>
          <p className="hint">{touch ? e.hintTouch : e.hint}</p>
        </div>
      </div>
    </Chapter>
  );
}
