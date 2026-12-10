"use client";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent } from "react";
import gsap from "gsap";
import { Chapter } from "../Chapter";
import { Split } from "../ui/Split";
import { Button } from "../ui/Button";
import { Portrait, DemoTag } from "../ui/Visuals";
import { IconHeart, IconX, IconPin, IconSparkle } from "../ui/Icons";
import { useChapterActive, useEngine, useLang } from "@/lib/context";
import { indexOf } from "@/content/site";

function Deck() {
  const { copy } = useLang();
  const engine = useEngine();
  const d = copy.discover;
  const profiles = d.profiles;
  const n = profiles.length;
  const active = useChapterActive();
  const [top, setTop] = useState(0);
  const [matched, setMatched] = useState(false);
  const [manual, setManual] = useState(false);
  const busy = useRef(false);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const drag = useRef<{ x0: number; y0: number; dx: number; id: number; axis: "" | "x" | "y" } | null>(null);
  const topIdx = top % n;

  const swipe = (dir: 1 | -1) => {
    if (busy.current || matched) return;
    const el = cards.current[topIdx];
    if (!el) return;
    busy.current = true;
    const mutual = profiles[topIdx].mutual;
    gsap.set(el, { transition: "none" });
    gsap.to(el, {
      x: dir * (el.offsetWidth * 1.5),
      y: -40,
      rotate: dir * 22,
      "--drag": dir,
      autoAlpha: 0,
      duration: 0.55,
      ease: "power2.in",
      onComplete: () => {
        setTop((t) => t + 1);
        if (dir === 1 && mutual) setMatched(true);
        setTimeout(() => {
          gsap.set(el, { clearProps: "x,y,rotate,opacity,visibility,transition,--drag" });
          busy.current = false;
        }, 60);
      },
    });
  };

  // autoplay: pass on most profiles, like the mutual one to show a match
  useEffect(() => {
    if (!active || manual) return;
    const t = setTimeout(
      () => {
        if (matched) setMatched(false);
        else swipe(profiles[topIdx].mutual ? 1 : -1);
      },
      matched ? 3800 : 1700
    );
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, manual, matched, top]);

  useEffect(() => {
    if (!active) {
      setManual(false);
      setMatched(false);
    }
  }, [active]);

  const onDown = (e: RPointerEvent<HTMLDivElement>) => {
    if (busy.current || matched) return;
    setManual(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    gsap.set(e.currentTarget, { transition: "none" });
    drag.current = { x0: e.clientX, y0: e.clientY, dx: 0, id: e.pointerId, axis: "" };
  };
  const onMove = (e: RPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x0;
    if (!d.axis) {
      const dy = e.clientY - d.y0;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return;
      // vertical drags belong to the page (they move between chapters), sideways ones to the card
      d.axis = Math.abs(dx) >= Math.abs(dy) ? "x" : "y";
    }
    if (d.axis !== "x") return;
    d.dx = dx;
    gsap.set(e.currentTarget, { x: dx, rotate: dx * 0.06, "--drag": Math.max(-1, Math.min(1, dx / 120)) });
  };
  const onUp = (e: RPointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    const dx = drag.current.dx;
    drag.current = null;
    if (Math.abs(dx) > 100) swipe(dx > 0 ? 1 : -1);
    else {
      const el = e.currentTarget;
      gsap.to(el, {
        x: 0,
        rotate: 0,
        "--drag": 0,
        duration: 0.7,
        ease: "elastic.out(1, 0.5)",
        onComplete: () => gsap.set(el, { clearProps: "x,rotate,transition,--drag" }),
      });
    }
  };

  const aanya = profiles.find((p) => p.mutual)!;

  return (
    <div className="deck-wrap">
      <div className="deck">
        {profiles.map((p, i) => {
          const pos = (i - topIdx + n) % n;
          const isTop = pos === 0;
          return (
            <div
              key={p.name}
              ref={(el) => {
                cards.current[i] = el;
              }}
              className={`dcard pos-${Math.min(pos, 3)}`}
              aria-hidden={!isTop}
              onPointerDown={isTop ? onDown : undefined}
              onPointerMove={isTop ? onMove : undefined}
              onPointerUp={isTop ? onUp : undefined}
              onPointerCancel={isTop ? onUp : undefined}
              data-cursor={isTop ? d.drag : undefined}
            >
              <Portrait who={p.key} />
              <span className="stamp stamp-like">{d.like}</span>
              <span className="stamp stamp-pass">{d.pass}</span>
              <div className="dcard-info">
                <strong>
                  {p.name}, {p.age}
                </strong>
                <span className="dcard-area">
                  <IconPin />
                  {p.area}
                </span>
                <span className="dcard-tags">
                  {p.interests.map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </span>
              </div>
            </div>
          );
        })}

        <div className={`match ${matched ? "is-on" : ""}`} aria-live="polite">
          <div className="match-burst" aria-hidden>
            {Array.from({ length: 14 }, (_, i) => (
              <i key={i} style={{ "--a": `${(i / 14) * 360}deg`, "--d": `${70 + (i % 3) * 26}px` } as CSSProperties} />
            ))}
          </div>
          <div className="match-pair" aria-hidden>
            <Portrait who="you" className="mp-l" />
            <Portrait who={aanya.key} className="mp-r" />
            <span className="match-heart">
              <IconHeart />
            </span>
          </div>
          <p className="match-title">{matched ? d.match.title : ""}</p>
          <p className="match-body">{d.match.body}</p>
          <div className="match-actions">
            <Button size="sm" icon={<IconSparkle />} onClick={() => engine.goTo(indexOf("maya"))}>
              {d.match.cta}
            </Button>
            <button
              type="button"
              className="tlink"
              onClick={() => {
                setManual(true);
                setMatched(false);
              }}
            >
              {d.match.again}
            </button>
          </div>
        </div>
      </div>

      <div className="deck-actions">
        <button
          type="button"
          className="round-btn pass"
          aria-label={d.pass}
          onClick={() => {
            setManual(true);
            swipe(-1);
          }}
          data-cursor={d.pass}
        >
          <IconX />
        </button>
        <button
          type="button"
          className="round-btn like"
          aria-label={d.like}
          onClick={() => {
            setManual(true);
            swipe(1);
          }}
          data-cursor={d.like}
        >
          <IconHeart />
        </button>
      </div>
      <p className="hint deck-hint">{d.hint}</p>
    </div>
  );
}

function LikesTabs() {
  const { copy } = useLang();
  const d = copy.discover;
  const [tab, setTab] = useState(0);
  const p = d.profiles;
  const lists = [
    [p[1], p[2]],
    [p[1], p[3]],
  ];
  return (
    <div className="likes glass-card">
      <div className="seg seg-sm" role="tablist" style={{ "--seg-i": tab } as CSSProperties}>
        <span className="seg-thumb" aria-hidden />
        {[d.tabs.sent, d.tabs.received].map((t, i) => (
          <button key={t} type="button" role="tab" aria-selected={tab === i} onClick={() => setTab(i)}>
            {t}
          </button>
        ))}
      </div>
      <ul className="likes-list" key={tab}>
        {lists[tab].map((x, i) => (
          <li key={x.name} style={{ "--i": i } as CSSProperties}>
            <Portrait who={x.key} />
            <span>
              {x.name}, {x.age}
            </span>
            {x.mutual && (
              <span className="likes-mutual">
                <IconHeart />
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Discover() {
  const { copy } = useLang();
  const d = copy.discover;
  return (
    <Chapter index={5} label={copy.nav.chapters[5]} className="discover">
      <div className="split">
        <div className="copy">
          <p className="eyebrow" data-anim="up">
            {d.eyebrow}
          </p>
          <h2 className="title" data-anim="title">
            <Split text={d.title} />
          </h2>
          <p className="body" data-anim="up" data-d="0.05">
            {d.body}
          </p>
          <div data-anim="up" data-d="0.1" className="hide-short">
            <LikesTabs />
          </div>
          <div data-anim="up" data-d="0.16">
            <DemoTag>{copy.hero.demo}</DemoTag>
          </div>
        </div>
        <div className="visual" data-anim="visual">
          <Deck />
        </div>
      </div>
    </Chapter>
  );
}
