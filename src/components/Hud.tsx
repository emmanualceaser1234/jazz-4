"use client";
import { Fragment, useEffect, useRef, useState, type CSSProperties } from "react";
import { useActiveIndex, useEngine, useLang } from "@/lib/context";
import { useMedia } from "@/lib/hooks";
import { CHAPTERS, CHAPTER_COUNT, indexOf } from "@/content/site";
import { RollText } from "./ui/Button";
import { Orb } from "./ui/Visuals";
import { Digit } from "./ui/Digit";
import { usePolicyLinks } from "./PolicyLinks";

const pad = (n: number) => String(n).padStart(2, "0");
const SP = 64;

function Ruler({ index }: { index: number }) {
  const engine = useEngine();
  const { copy, rtl } = useLang();
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);

  useEffect(
    () =>
      engine.onProgress((c) => {
        const v = Math.max(0, c);
        if (track.current) track.current.style.transform = `translate3d(${(rtl ? 1 : -1) * v * SP}px,0,0)`;
        if (bar.current) bar.current.style.transform = `scaleX(${v / (CHAPTER_COUNT - 1)})`;
      }),
    [engine, rtl]
  );

  return (
    <nav className="hud-ruler" aria-label={copy.nav.chaptersLabel}>
      <div className="ruler-window">
        <div className="ruler-track" ref={track}>
          {CHAPTERS.map((c, i) => (
            <Fragment key={c.id}>
              <button
                type="button"
                className={`ruler-major ${i === index ? "is-active" : ""}`}
                style={{ insetInlineStart: i * SP }}
                onClick={() => engine.goTo(i)}
                aria-label={copy.nav.chapters[i]}
                aria-current={i === index ? "step" : undefined}
                tabIndex={Math.abs(i - index) <= 1 ? 0 : -1}
              >
                <span className="ruler-tip">{copy.nav.chapters[i]}</span>
              </button>
              {i < CHAPTER_COUNT - 1 &&
                [1, 2, 3, 4].map((k) => (
                  <span key={k} className="ruler-minor" style={{ insetInlineStart: i * SP + (k * SP) / 5 }} aria-hidden />
                ))}
            </Fragment>
          ))}
        </div>
        <span className="ruler-needle" aria-hidden />
      </div>
      <div className="ruler-label" key={index} aria-live="polite">
        <span className="ruler-num">{pad(index + 1)}</span>
        <span>{copy.nav.chapters[index]}</span>
      </div>
      <span className="ruler-bar" aria-hidden>
        <span ref={bar} />
      </span>
    </nav>
  );
}

function Menu({ index }: { index: number }) {
  const engine = useEngine();
  const { copy } = useLang();
  const links = usePolicyLinks();
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <div className="hud-menu" ref={wrap} data-no-swipe>
      <button
        type="button"
        className={`glass hud-pill hud-burger ${open ? "is-open" : ""}`}
        aria-expanded={open}
        aria-controls="hud-menu-panel"
        onClick={() => setOpen((o) => !o)}
      >
        <span className="burger" aria-hidden>
          <i />
          <i />
        </span>
        <span className="burger-label">
          <RollText text={open ? copy.nav.close : copy.nav.menu} />
        </span>
      </button>
      <div id="hud-menu-panel" className={`glass menu-panel ${open ? "is-open" : ""}`} inert={!open}>
        <p className="menu-head">{copy.nav.chaptersLabel}</p>
        <ol className="menu-list">
          {copy.nav.chapters.map((name, i) => (
            <li key={i} style={{ "--i": i } as CSSProperties}>
              <button
                type="button"
                className={i === index ? "is-active" : ""}
                onClick={() => {
                  engine.goTo(i);
                  setOpen(false);
                }}
              >
                <span className="menu-num">{pad(i + 1)}</span>
                <span className="menu-name">{name}</span>
                <span className="menu-line" aria-hidden />
              </button>
            </li>
          ))}
        </ol>
        <p className="menu-head">{copy.nav.policiesLabel}</p>
        <ul className="menu-links">
          {links.map((l) => (
            <li key={l.label}>
              <a href={l.href} className="tlink" onClick={() => setOpen(false)}>
                <RollText text={l.label} />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function Hud({ ready }: { ready: boolean }) {
  const engine = useEngine();
  const { copy, lang, setLang } = useLang();
  const index = useActiveIndex();
  const touch = useMedia("(pointer: coarse)");
  const n = index + 1;
  const mayaStart = indexOf("maya");
  const inMaya = index >= mayaStart && index <= indexOf("everyone");
  const isEnd = index === CHAPTER_COUNT - 1;

  useEffect(() => {
    // scoped to the HUD and cursor: a variable on <html> would restyle the whole page
    document.querySelectorAll<HTMLElement>(".hud, .cursor-ring").forEach((el) => el.style.setProperty("--hud-accent", CHAPTERS[index].accent));
  }, [index]);

  return (
    <div className={`hud ${ready ? "is-ready" : ""} ${isEnd ? "is-end" : ""}`}>
      <button type="button" className="hud-logo" onClick={() => engine.goTo(0)} aria-label={copy.nav.home} data-cursor="">
        <span className="hud-word" aria-hidden dir="ltr">
          {Array.from("Jazz").map((c, i) => (
            <span key={i} style={{ "--i": i } as CSSProperties}>
              {c}
            </span>
          ))}
        </span>
        <span className="hud-badge">18+</span>
      </button>

      <Ruler index={index} />

      <div className="hud-right" data-no-swipe>
        <button
          type="button"
          className="glass hud-pill hud-lang"
          onClick={() => setLang(lang === "en" ? "ar" : "en")}
          aria-label={copy.nav.switchLabel}
          lang={lang === "en" ? "ar" : "en"}
        >
          <span className="lang-globe" aria-hidden />
          <RollText text={copy.nav.switchTo} />
        </button>
        <Menu index={index} />
      </div>

      <div className="hud-counter" aria-hidden dir="ltr">
        <span className="ctr-num">
          <Digit value={Math.floor(n / 10)} />
          <Digit value={n % 10} />
        </span>
        <span className="ctr-total">/ {pad(CHAPTER_COUNT)}</span>
      </div>

      <button
        type="button"
        className={`glass hud-hint ${index === 0 ? "is-on" : ""}`}
        onClick={() => engine.next()}
        tabIndex={index === 0 ? 0 : -1}
        aria-hidden={index !== 0}
      >
        <span className="hint-dot" aria-hidden />
        <span>{touch ? copy.nav.swipe : copy.nav.scroll}</span>
      </button>

      <button
        type="button"
        className={`hud-maya ${inMaya ? "is-hidden" : ""}`}
        onClick={() => engine.goTo(mayaStart)}
        aria-label={copy.nav.askMaya}
        tabIndex={inMaya ? -1 : 0}
      >
        <span className="glass hud-maya-label">{copy.nav.askMaya}</span>
        <Orb size={46} />
      </button>
    </div>
  );
}
