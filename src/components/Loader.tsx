"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useCopy } from "@/lib/context";
import { Orb } from "./ui/Visuals";
import { SplitChars } from "./ui/Split";
import { Digit } from "./ui/Digit";

/** Opening loader: a rolling counter, then a wipe that reveals the first chapter. */
export function Loader({ onReveal, onDone }: { onReveal: () => void; onDone: () => void }) {
  const copy = useCopy();
  const root = useRef<HTMLDivElement>(null);
  const [value, setValue] = useState(0);
  const [gone, setGone] = useState(false);
  const cbs = useRef({ onReveal, onDone });
  cbs.current = { onReveal, onDone };

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cancelled = false;
    let fontsReady = false;
    let v = 0;
    const timers: ReturnType<typeof setTimeout>[] = [];
    (document.fonts?.ready ?? Promise.resolve()).then(() => (fontsReady = true));
    const minEnd = performance.now() + (reduced ? 300 : 1900);

    const ctx = gsap.context(() => {
      gsap.from(".ld-word .ci", { yPercent: 110, duration: 1.1, ease: "expo.out", stagger: 0.07, delay: 0.1 });
      gsap.from(".ld-fade", { autoAlpha: 0, y: 12, duration: 0.9, ease: "power3.out", delay: 0.35, stagger: 0.1 });
    }, root);

    const finish = () => {
      if (cancelled) return;
      const tl = gsap.timeline({ onComplete: () => { setGone(true); cbs.current.onDone(); } });
      tl.to(root.current!.querySelectorAll(".ld-word .ci"), { yPercent: -110, duration: 0.7, ease: "power3.in", stagger: 0.05 }, 0.25)
        .to(root.current!.querySelectorAll(".ld-fade, .ld-count"), { autoAlpha: 0, y: -20, duration: 0.5, ease: "power2.in" }, 0.25)
        .to(root.current!.querySelector(".ld-orb"), { scale: 0, duration: 0.6, ease: "back.in(2)" }, 0.3)
        .add(() => cbs.current.onReveal(), 0.75)
        .to(root.current, { clipPath: "inset(0% 0% 100% 0%)", duration: 1.05, ease: "expo.inOut" }, 0.7);
    };

    const step = () => {
      if (cancelled) return;
      const cap = fontsReady ? 100 : 86;
      const remaining = Math.max(0, minEnd - performance.now());
      const inc = remaining > 0 ? 4 + Math.random() * 13 : 18 + Math.random() * 20;
      v = Math.min(cap, Math.round(v + inc));
      setValue(v);
      if (v >= 100 && performance.now() >= minEnd) {
        timers.push(setTimeout(finish, 380));
        return;
      }
      timers.push(setTimeout(step, 110 + Math.random() * 150));
    };
    timers.push(setTimeout(step, 250));

    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
      ctx.revert();
    };
  }, []);

  if (gone) return null;
  const hundreds = Math.floor(value / 100);
  const tens = Math.floor((value % 100) / 10);
  const ones = value % 10;

  return (
    <div ref={root} className="loader" role="status" aria-live="polite" aria-label={`${copy.loader.loading} ${value}%`}>
      <div className="ld-center">
        <Orb size={84} className="ld-orb" talking />
        <SplitChars text="Jazz" className="ld-word" />
        <p className="ld-tag ld-fade">{copy.loader.tagline} · 18+</p>
      </div>
      <div className="ld-count" aria-hidden dir="ltr">
        <span className={`ld-h ${hundreds ? "is-on" : ""}`}>
          <Digit value={hundreds} />
        </span>
        <Digit value={tens} />
        <Digit value={ones} />
        <span className="ld-pct">%</span>
      </div>
      <div className="ld-meta ld-fade" aria-hidden>
        <span>{copy.loader.loading}</span>
        <span className="ld-bar">
          <i style={{ transform: `scaleX(${value / 100})` }} />
        </span>
      </div>
    </div>
  );
}
