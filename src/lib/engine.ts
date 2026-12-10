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
 *
 * Input is never blocked: the wheel, trackpad and swipes move freely across as many chapters
 * as the visitor scrolls, and once input goes quiet the engine settles on a whole chapter in
 * the direction of travel. Scrolling during the intro skips it.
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

/** Wheel distance, in viewport heights, that moves one chapter. */
const WHEEL_SPAN = 0.8;
/** Drag distance, in viewport heights, that moves one chapter. */
const TOUCH_SPAN = 0.85;
/** Quiet time after the last wheel event before settling on a chapter. */
const SETTLE_MS = 160;
/** Wheel travel that counts as intent to move on (smaller jitters settle back). */
const INTENT_PX = 24;

export class Engine {
  readonly count: number;
  current = -1;
  target = -1;
  /** The whole chapter the engine is settling on. */
  rest = 0;
  /** True until the intro starts; nothing moves behind the loader. */
  locked = true;
  /** External pause, e.g. while the language curtain covers the page. */
  hold = false;
  reduced = false;

  private chapters = new Map<number, ChapterRegistration>();
  /** Last visibility / pointer / inert state written per chapter, so frames skip redundant DOM writes. */
  private applied = new WeakMap<ChapterRegistration, string>();
  private progressListeners = new Set<ProgressListener>();
  private indexListeners = new Set<IndexListener>();
  private index = 0;
  private activeIndex = -1;
  private lastApplied = Number.NaN;
  private snapTimer: ReturnType<typeof setTimeout> | undefined;
  private wheelPx = 0;
  private wheelDir = 0;
  private touch: { y0: number; y: number; t0: number; start: number; x0: number; ignore: boolean; axis: "" | "x" | "y" } | null = null;
  private introTween: gsap.core.Tween | null = null;
  private introDone: (() => void) | undefined;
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
    if (this.introTween) this.endIntro();
    clearTimeout(this.snapTimer);
    this.wheelPx = 0;
    this.settle(i);
    if (opts.immediate) this.current = this.target;
  }

  /** Next and previous are measured from where the page is heading, so rapid presses chain. */
  next() {
    this.goTo(Math.floor(this.target + 0.02) + 1);
  }

  prev() {
    this.goTo(Math.ceil(this.target - 0.02) - 1);
  }

  /** Plays the first entrance (current: -1 -> 0) after the loader. */
  playIntro(onComplete?: () => void) {
    this.introTween?.kill();
    this.current = -1;
    this.introDone = onComplete;
    this.introTween = gsap.to(this, {
      current: 0,
      duration: this.reduced ? 0.6 : 1.4,
      ease: "power3.out",
      onComplete: () => this.endIntro(),
    });
  }

  /** Finishes the intro, either when it completes or as soon as the visitor scrolls. */
  private endIntro() {
    if (!this.introTween) return;
    this.introTween.kill();
    this.introTween = null;
    this.target = 0;
    this.rest = 0;
    this.locked = false;
    const done = this.introDone;
    this.introDone = undefined;
    done?.();
  }

  /** Whether input may move the page now; scrolling during the intro skips it. */
  private takeInput() {
    if (this.hold) return false;
    if (this.introTween) {
      this.endIntro();
      return true;
    }
    return !this.locked;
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
      const k = 1 - Math.exp(-dt * (this.reduced ? 16 : 7));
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
    const interactive = Math.abs(p) < 0.3;
    const inert = Math.abs(p) >= 0.5;
    const state = `${+visible}${+interactive}${+inert}`;
    if (this.applied.get(reg) !== state) {
      this.applied.set(reg, state);
      const root = reg.root;
      root.style.visibility = visible ? "visible" : "hidden";
      root.style.pointerEvents = interactive ? "auto" : "none";
      root.toggleAttribute("inert", inert);
    }
    if (visible || reg.tl.time() !== (p < 0 ? 0 : 2)) {
      reg.tl.time(clamp(p, -1, 1) + 1);
    }
  }

  /* ---------- input ---------- */

  private scheduleSnap(delay: number) {
    clearTimeout(this.snapTimer);
    this.snapTimer = setTimeout(this.snap, delay);
  }

  private settle(i: number) {
    this.rest = clamp(Math.round(i), 0, this.count - 1);
    this.target = this.rest;
  }

  /** Settles on a whole chapter once the wheel goes quiet, in the direction of travel. */
  private snap = () => {
    const t = this.target;
    const dir = Math.abs(this.wheelPx) > INTENT_PX ? this.wheelDir : 0;
    this.wheelPx = 0;
    this.settle(dir > 0 ? Math.ceil(t - 0.02) : dir < 0 ? Math.floor(t + 0.02) : Math.round(t));
  };

  private onWheel = (e: WheelEvent) => {
    if (e.ctrlKey) return; // pinch-zoom on trackpads
    e.preventDefault();
    if (!this.takeInput()) return;
    let d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    if (e.deltaMode === 1) d *= 16;
    else if (e.deltaMode === 2) d *= window.innerHeight;
    d = clamp(d, -240, 240);
    if (Math.abs(d) > 1) this.wheelDir = Math.sign(d);
    this.wheelPx += d;
    this.target = clamp(this.target + d / (window.innerHeight * WHEEL_SPAN), 0, this.count - 1);
    this.scheduleSnap(SETTLE_MS);
  };

  /*
   * Touch: the first ~8px decide the axis. Vertical drags move between chapters anywhere on the
   * page (demos included); horizontal drags are left to the element under the finger, such as
   * the Discover card. Only [data-no-swipe] areas (the HUD) opt out completely.
   */
  private onTouchStart = (e: TouchEvent) => {
    if (e.touches.length > 1) {
      this.touch = null;
      return;
    }
    const t = e.touches[0];
    const el = e.target as Element | null;
    const ignore = !!el?.closest?.("[data-no-swipe]");
    this.touch = { y0: t.clientY, y: t.clientY, x0: t.clientX, t0: performance.now(), start: this.target, ignore, axis: "" };
  };

  private onTouchMove = (e: TouchEvent) => {
    const t = this.touch;
    if (!t || t.ignore || e.touches.length > 1 || this.hold) return;
    const p = e.touches[0];
    const dx = p.clientX - t.x0;
    const dy = t.y0 - p.clientY;
    if (!t.axis) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return;
      t.axis = Math.abs(dy) > Math.abs(dx) ? "y" : "x";
      if (t.axis === "x" || !this.takeInput()) {
        t.ignore = true;
        return;
      }
      clearTimeout(this.snapTimer);
      t.start = this.target;
    }
    if (e.cancelable) e.preventDefault();
    t.y = p.clientY;
    this.target = clamp(t.start + dy / (window.innerHeight * TOUCH_SPAN), 0, this.count - 1);
  };

  private onTouchEnd = () => {
    const t = this.touch;
    this.touch = null;
    if (!t || t.ignore || t.axis !== "y" || this.hold) return;
    const dy = t.y0 - t.y;
    const v = dy / Math.max(1, performance.now() - t.t0);
    if (Math.abs(dy) > 40 || Math.abs(v) > 0.3) {
      this.goTo(dy > 0 ? Math.ceil(this.target - 0.02) : Math.floor(this.target + 0.02));
    } else {
      this.goTo(t.start);
    }
  };

  private onKey = (e: KeyboardEvent) => {
    if (e.altKey || e.metaKey || e.ctrlKey) return;
    const el = e.target as HTMLElement | null;
    const tag = el?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el?.isContentEditable) return;
    const onControl = tag === "BUTTON" || tag === "A" || el?.getAttribute("role") === "switch";
    let go: () => void;
    switch (e.key) {
      case "ArrowDown":
      case "PageDown":
        go = () => this.next();
        break;
      case "ArrowUp":
      case "PageUp":
        go = () => this.prev();
        break;
      case " ":
        if (onControl) return;
        go = e.shiftKey ? () => this.prev() : () => this.next();
        break;
      case "Home":
        go = () => this.goTo(0);
        break;
      case "End":
        go = () => this.goTo(this.count - 1);
        break;
      default:
        return;
    }
    e.preventDefault();
    if (this.takeInput()) go();
  };

  /** Keyboard users tabbing into another chapter are taken to it. */
  private onFocus = (e: FocusEvent) => {
    if (this.locked || this.hold) return;
    const el = e.target as Element | null;
    const host = el?.closest?.("[data-chapter]") as HTMLElement | null;
    if (!host) return;
    const i = Number(host.dataset.chapter);
    if (!Number.isNaN(i) && i !== Math.round(this.target)) this.goTo(i);
  };
}
