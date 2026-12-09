import gsap from "gsap";

/**
 * Virtual scroll engine.
 *
 * The page never scrolls. Wheel, touch and keyboard input move a single `current`
 * value from 0 to count - 1. Chapter i is fully on screen when current === i.
 * Every chapter owns a paused GSAP timeline of duration 2:
 *   time 0 -> 1 is its entrance (current goes from i - 1 to i)
 *   time 1 -> 2 is its exit     (current goes from i to i + 1)
 * The engine scrubs those timelines every frame, so all motion is driven by input.
 */
export interface ChapterRegistration {
  index: number;
  root: HTMLElement;
  tl: gsap.core.Timeline;
  setActive: (active: boolean) => void;
}

type ProgressListener = (current: number) => void;
type IndexListener = (index: number) => void;

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export class Engine {
  readonly count: number;
  current = -1;
  target = -1;
  rest = 0;
  locked = true;
  reduced = false;

  private chapters = new Map<number, ChapterRegistration>();
  private progressListeners = new Set<ProgressListener>();
  private indexListeners = new Set<IndexListener>();
  private index = 0;
  private activeIndex = -1;
  private lastApplied = Number.NaN;
  private snapTimer: ReturnType<typeof setTimeout> | undefined;
  private cooldownUntil = 0;
  private touch: { y0: number; y: number; t0: number; start: number; x0: number; ignore: boolean } | null = null;
  private introTween: gsap.core.Tween | null = null;
  private mounted = false;

  constructor(count: number) {
    this.count = count;
  }

  /* ---------- registration & listeners ---------- */

  register(reg: ChapterRegistration) {
    this.chapters.set(reg.index, reg);
    this.applyChapter(reg);
    if (this.activeIndex === reg.index) reg.setActive(true);
    return () => {
      if (this.chapters.get(reg.index) === reg) this.chapters.delete(reg.index);
    };
  }

  onProgress(fn: ProgressListener) {
    this.progressListeners.add(fn);
    fn(this.current);
    return () => {
      this.progressListeners.delete(fn);
    };
  }

  onIndex(fn: IndexListener) {
    this.indexListeners.add(fn);
    fn(this.index);
    return () => {
      this.indexListeners.delete(fn);
    };
  }

  get currentIndex() {
    return this.index;
  }

  /* ---------- navigation ---------- */

  goTo(i: number, opts: { immediate?: boolean } = {}) {
    const next = clamp(Math.round(i), 0, this.count - 1);
    if (this.introTween) return;
    if (next !== this.rest) this.cooldownUntil = performance.now() + 420;
    this.rest = next;
    this.target = next;
    if (opts.immediate) this.current = next;
  }

  next() {
    this.goTo(this.rest + 1);
  }

  prev() {
    this.goTo(this.rest - 1);
  }

  /** Plays the first entrance (current: -1 -> 0) after the loader. */
  playIntro(onComplete?: () => void) {
    this.introTween?.kill();
    this.current = -1;
    this.introTween = gsap.to(this, {
      current: 0,
      duration: this.reduced ? 0.6 : 2.1,
      ease: "power3.out",
      onComplete: () => {
        this.introTween = null;
        this.target = 0;
        this.rest = 0;
        this.locked = false;
        onComplete?.();
      },
    });
  }

  /* ---------- lifecycle ---------- */

  mount() {
    if (this.mounted) return;
    this.mounted = true;
    this.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.addEventListener("wheel", this.onWheel, { passive: false });
    window.addEventListener("touchstart", this.onTouchStart, { passive: true });
    window.addEventListener("touchmove", this.onTouchMove, { passive: false });
    window.addEventListener("touchend", this.onTouchEnd);
    window.addEventListener("touchcancel", this.onTouchEnd);
    window.addEventListener("keydown", this.onKey);
    document.addEventListener("focusin", this.onFocus);
    gsap.ticker.add(this.tick);
  }

  destroy() {
    if (!this.mounted) return;
    this.mounted = false;
    window.removeEventListener("wheel", this.onWheel);
    window.removeEventListener("touchstart", this.onTouchStart);
    window.removeEventListener("touchmove", this.onTouchMove);
    window.removeEventListener("touchend", this.onTouchEnd);
    window.removeEventListener("touchcancel", this.onTouchEnd);
    window.removeEventListener("keydown", this.onKey);
    document.removeEventListener("focusin", this.onFocus);
    gsap.ticker.remove(this.tick);
    this.introTween?.kill();
    clearTimeout(this.snapTimer);
  }

  /* ---------- frame loop ---------- */

  private tick = (_time: number, deltaMs: number) => {
    if (!this.introTween) {
      const dt = Math.min(deltaMs, 64) / 1000;
      const k = 1 - Math.exp(-dt * (this.reduced ? 16 : 6.2));
      this.current += (this.target - this.current) * k;
      if (Math.abs(this.target - this.current) < 0.0004) this.current = this.target;
    }

    if (this.current !== this.lastApplied) {
      this.lastApplied = this.current;
      this.chapters.forEach((reg) => this.applyChapter(reg));
      this.progressListeners.forEach((fn) => fn(this.current));
    }

    const nearest = clamp(Math.round(this.current), 0, this.count - 1);
    if (nearest !== this.index) {
      this.index = nearest;
      this.indexListeners.forEach((fn) => fn(nearest));
    }

    const settled = Math.abs(this.current - nearest) < 0.22 ? nearest : -1;
    if (settled !== this.activeIndex) {
      this.chapters.get(this.activeIndex)?.setActive(false);
      this.activeIndex = settled;
      this.chapters.get(settled)?.setActive(true);
    }
  };

  private applyChapter(reg: ChapterRegistration) {
    const p = this.current - reg.index;
    const visible = Math.abs(p) < 0.999;
    const root = reg.root;
    root.style.visibility = visible ? "visible" : "hidden";
    root.style.pointerEvents = Math.abs(p) < 0.3 ? "auto" : "none";
    root.toggleAttribute("inert", Math.abs(p) >= 0.5);
    if (visible || reg.tl.time() !== (p < 0 ? 0 : 2)) {
      reg.tl.time(clamp(p, -1, 1) + 1);
    }
  }

  /* ---------- input ---------- */

  private scheduleSnap(delay: number) {
    clearTimeout(this.snapTimer);
    this.snapTimer = setTimeout(this.snap, delay);
  }

  private snap = () => {
    const delta = this.target - this.rest;
    let s = this.rest;
    if (delta > 0.06) s = this.rest + 1;
    else if (delta < -0.06) s = this.rest - 1;
    this.goTo(s);
  };

  private nudge(amount: number) {
    const min = Math.max(0, this.rest - 1);
    const max = Math.min(this.count - 1, this.rest + 1);
    this.target = clamp(this.target + amount, min, max);
  }

  private onWheel = (e: WheelEvent) => {
    if (e.ctrlKey) return; // pinch-zoom on trackpads
    e.preventDefault();
    if (this.locked) return;
    let d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    if (e.deltaMode === 1) d *= 16;
    else if (e.deltaMode === 2) d *= window.innerHeight;
    d = clamp(d, -160, 160);
    const now = performance.now();
    if (now < this.cooldownUntil) {
      // swallow the momentum tail that follows a completed step
      if (Math.abs(d) < 50) this.cooldownUntil = now + 140;
      return;
    }
    this.nudge(d / (window.innerHeight * 0.75));
    this.scheduleSnap(150);
  };

  private onTouchStart = (e: TouchEvent) => {
    if (this.locked || e.touches.length > 1) return;
    const t = e.touches[0];
    const el = e.target as Element | null;
    this.touch = {
      y0: t.clientY,
      y: t.clientY,
      x0: t.clientX,
      t0: performance.now(),
      start: this.target,
      ignore: !!el?.closest?.("[data-no-swipe]"),
    };
  };

  private onTouchMove = (e: TouchEvent) => {
    if (!this.touch || this.touch.ignore || e.touches.length > 1) return;
    if (e.cancelable) e.preventDefault();
    const y = e.touches[0].clientY;
    this.touch.y = y;
    const dy = this.touch.y0 - y;
    const min = Math.max(0, this.rest - 1);
    const max = Math.min(this.count - 1, this.rest + 1);
    this.target = clamp(this.touch.start + dy / (window.innerHeight * 0.9), min, max);
    clearTimeout(this.snapTimer);
  };

  private onTouchEnd = () => {
    const t = this.touch;
    this.touch = null;
    if (!t || t.ignore || this.locked) return;
    const dy = t.y0 - t.y;
    const dt = Math.max(1, performance.now() - t.t0);
    const v = dy / dt;
    if (Math.abs(dy) > 50 || Math.abs(v) > 0.35) this.goTo(this.rest + Math.sign(dy));
    else this.goTo(this.rest);
  };

  private onKey = (e: KeyboardEvent) => {
    if (this.locked || e.altKey || e.metaKey || e.ctrlKey) return;
    const el = e.target as HTMLElement | null;
    const tag = el?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el?.isContentEditable) return;
    const onControl = tag === "BUTTON" || tag === "A" || el?.getAttribute("role") === "switch";
    switch (e.key) {
      case "ArrowDown":
      case "PageDown":
        e.preventDefault();
        this.next();
        break;
      case "ArrowUp":
      case "PageUp":
        e.preventDefault();
        this.prev();
        break;
      case " ":
        if (onControl) return;
        e.preventDefault();
        if (e.shiftKey) this.prev();
        else this.next();
        break;
      case "Home":
        e.preventDefault();
        this.goTo(0);
        break;
      case "End":
        e.preventDefault();
        this.goTo(this.count - 1);
        break;
    }
  };

  /** Keyboard users tabbing into another chapter are taken to it. */
  private onFocus = (e: FocusEvent) => {
    if (this.locked) return;
    const el = e.target as Element | null;
    const host = el?.closest?.("[data-chapter]") as HTMLElement | null;
    if (!host) return;
    const i = Number(host.dataset.chapter);
    if (!Number.isNaN(i) && i !== this.rest) this.goTo(i);
  };
}
