"use client";
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import gsap from "gsap";
import { ChapterActiveContext, useEngine, useLang } from "@/lib/context";
import { buildBase, type ChapterBuilder } from "@/lib/anim";
import { useIsoLayoutEffect } from "@/lib/hooks";
import { CHAPTERS } from "@/content/site";

interface Props {
  index: number;
  className?: string;
  children: ReactNode;
  /** Optional extra scrubbed motion, added after the shared data-anim motion. */
  build?: ChapterBuilder;
  label: string;
}

export function Chapter({ index, className, children, build, label }: Props) {
  const ref = useRef<HTMLElement>(null);
  const buildRef = useRef(build);
  buildRef.current = build;
  const engine = useEngine();
  const { rtl } = useLang();
  const [active, setActive] = useState(false);
  const meta = CHAPTERS[index];

  useIsoLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    let unregister = () => {};
    const ctx = gsap.context(() => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const opts = { rtl, reduced, mobile: window.innerWidth < 820 };
      const tl = gsap.timeline({ paused: true, defaults: { ease: "none" } });
      buildBase(tl, root, opts);
      if (!opts.reduced) buildRef.current?.(tl, root, opts);
      tl.set({}, {}, 2);
      unregister = engine.register({ index, root, tl, setActive });
    }, root);
    return () => {
      unregister();
      ctx.revert();
    };
  }, [engine, index, rtl]);

  return (
    <section
      ref={ref}
      id={meta.id}
      data-chapter={index}
      aria-label={label}
      className={`chapter ${className ?? ""}`}
      style={{ "--accent": meta.accent } as CSSProperties}
    >
      <ChapterActiveContext.Provider value={active}>{children}</ChapterActiveContext.Provider>
    </section>
  );
}
