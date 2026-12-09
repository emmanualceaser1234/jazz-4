"use client";
import { useEffect, useLayoutEffect, useState, type RefObject } from "react";
import gsap from "gsap";

export const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export function useMedia(query: string, initial = false) {
  const [match, setMatch] = useState(initial);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const update = () => setMatch(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [query]);
  return match;
}

export const useFinePointer = () => useMedia("(hover: hover) and (pointer: fine)");

/** Pulls an element towards the pointer while hovered. */
export function useMagnetic(ref: RefObject<HTMLElement | null>, strength = 0.28) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const xTo = gsap.quickTo(el, "x", { duration: 0.55, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.55, ease: "power3.out" });
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * strength);
      yTo((e.clientY - (r.top + r.height / 2)) * strength);
    };
    const leave = () => {
      xTo(0);
      yTo(0);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      gsap.killTweensOf(el);
      gsap.set(el, { clearProps: "x,y" });
    };
  }, [ref, strength]);
}

/**
 * Writes pointer position into CSS variables on hover:
 * --gx / --gy (percent, for spotlights and glare) and, with tilt, --rx / --ry (degrees).
 */
export function usePointerVars(ref: RefObject<HTMLElement | null>, tilt = 0) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      el.style.setProperty("--gx", `${(px * 100).toFixed(2)}%`);
      el.style.setProperty("--gy", `${(py * 100).toFixed(2)}%`);
      if (tilt) {
        el.style.setProperty("--rx", `${((0.5 - py) * tilt).toFixed(2)}deg`);
        el.style.setProperty("--ry", `${((px - 0.5) * tilt).toFixed(2)}deg`);
      }
    };
    const leave = () => {
      el.style.setProperty("--rx", "0deg");
      el.style.setProperty("--ry", "0deg");
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [ref, tilt]);
}

/** Runs a list of timed steps while `active` is true, looping. Cleans up when inactive. */
export function useSequence(active: boolean, steps: [number, () => void][], loop = true, deps: unknown[] = []) {
  useEffect(() => {
    if (!active) return;
    let cancelled = false;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const run = () => {
      let t = 0;
      steps.forEach(([delay, fn], i) => {
        t += delay;
        timers.push(
          setTimeout(() => {
            if (cancelled) return;
            fn();
            if (loop && i === steps.length - 1) run();
          }, t)
        );
      });
    };
    run();
    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, loop, ...deps]);
}

/** Types text out character by character while `on` is true. */
export function useTyped(text: string, on: boolean, speed = 26) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!on) {
      setN(0);
      return;
    }
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setN(i);
      if (i >= text.length) clearInterval(id);
    }, speed);
    return () => clearInterval(id);
  }, [on, text, speed]);
  return text.slice(0, n);
}
