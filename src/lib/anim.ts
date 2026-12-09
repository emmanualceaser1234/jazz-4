import gsap from "gsap";

export interface BuildOptions {
  rtl: boolean;
  reduced: boolean;
  mobile: boolean;
}

export type ChapterBuilder = (tl: gsap.core.Timeline, root: HTMLElement, opts: BuildOptions) => void;

const num = (el: Element, attr: string, fallback = 0) => {
  const v = parseFloat((el as HTMLElement).dataset[attr] ?? "");
  return Number.isFinite(v) ? v : fallback;
};

/**
 * Builds the shared enter (0 -> 1) and exit (1 -> 2) motion for a chapter from data attributes:
 *   data-anim="title"   split words rise through a mask
 *   data-anim="up"      fade and rise
 *   data-anim="fade"    fade only
 *   data-anim="visual"  large visual: rise, scale and un-tilt
 *   data-anim="x"       slide in from the inline end
 *   data-anim="stagger" direct children rise one after another
 *   data-anim="pop"     scale up from small
 * Optional data-d="0.1" delays an element within the entrance window.
 */
export function buildBase(tl: gsap.core.Timeline, root: HTMLElement, { rtl, reduced }: BuildOptions) {
  const R = rtl ? -1 : 1;
  const all = (sel: string) => Array.from(root.querySelectorAll<HTMLElement>(sel));

  if (reduced) {
    const els = all("[data-anim]");
    tl.fromTo(els, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 0.6);
    tl.to(els, { autoAlpha: 0, duration: 0.25 }, 1.05);
    return;
  }

  all('[data-anim="title"]').forEach((el) => {
    const d = num(el, "d");
    const words = el.querySelectorAll(".wi");
    tl.fromTo(
      words,
      { yPercent: 118, rotate: 6 * R, autoAlpha: 0 },
      { yPercent: 0, rotate: 0, autoAlpha: 1, duration: 0.42, ease: "power3.out", stagger: { amount: 0.2 } },
      0.36 + d
    );
    tl.to(
      words,
      { yPercent: -118, rotate: -4 * R, autoAlpha: 0, duration: 0.3, ease: "power2.in", stagger: { amount: 0.08 } },
      1.04
    );
  });

  all('[data-anim="up"]').forEach((el) => {
    const d = num(el, "d");
    tl.fromTo(el, { y: 64, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.42, ease: "power3.out" }, 0.48 + d);
    tl.to(el, { y: -48, autoAlpha: 0, duration: 0.3, ease: "power2.in" }, 1.02 + d * 0.4);
  });

  all('[data-anim="fade"]').forEach((el) => {
    const d = num(el, "d");
    tl.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, ease: "none" }, 0.5 + d);
    tl.to(el, { autoAlpha: 0, duration: 0.3, ease: "none" }, 1.05);
  });

  all('[data-anim="visual"]').forEach((el) => {
    const d = num(el, "d");
    tl.fromTo(
      el,
      { y: 160, scale: 0.9, rotateX: 18, autoAlpha: 0, transformPerspective: 1400 },
      { y: 0, scale: 1, rotateX: 0, autoAlpha: 1, duration: 0.62, ease: "power3.out" },
      0.3 + d
    );
    tl.to(el, { y: -140, scale: 0.94, rotateX: -10, autoAlpha: 0, duration: 0.42, ease: "power2.in" }, 1.0);
  });

  all('[data-anim="x"]').forEach((el) => {
    const d = num(el, "d");
    tl.fromTo(el, { x: 90 * R, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.5, ease: "power3.out" }, 0.42 + d);
    tl.to(el, { x: -60 * R, autoAlpha: 0, duration: 0.32, ease: "power2.in" }, 1.02);
  });

  all('[data-anim="pop"]').forEach((el) => {
    const d = num(el, "d");
    tl.fromTo(
      el,
      { scale: 0.6, autoAlpha: 0 },
      { scale: 1, autoAlpha: 1, duration: 0.45, ease: "back.out(1.7)" },
      0.5 + d
    );
    tl.to(el, { scale: 0.8, autoAlpha: 0, duration: 0.3, ease: "power2.in" }, 1.02);
  });

  all('[data-anim="stagger"]').forEach((el) => {
    const d = num(el, "d");
    const kids = Array.from(el.children);
    tl.fromTo(
      kids,
      { y: 56, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: 0.4, ease: "power3.out", stagger: { amount: 0.18 } },
      0.46 + d
    );
    tl.to(kids, { y: -40, autoAlpha: 0, duration: 0.28, ease: "power2.in", stagger: { amount: 0.08 } }, 1.02);
  });

  // keep the timeline exactly 2 units long
  tl.set({}, {}, 2);
}
