"use client";
import { useEffect, useState, type CSSProperties } from "react";
import { Chapter } from "../Chapter";
import { Split } from "../ui/Split";
import { Orb, Phone, Portrait, DemoTag } from "../ui/Visuals";
import { IconCheck, IconSend, IconSparkle, IconArrow } from "../ui/Icons";
import { useChapterActive, useLang } from "@/lib/context";
import { useSequence, useTyped } from "@/lib/hooks";
import type { ChapterBuilder } from "@/lib/anim";

/*
 Demo steps:
 0 chat only · 1 Maya sheet opens · 2 member types a request · 3 Maya reads the public profile
 4 suggestions appear · 5 one is chosen · 6 it lands in the message box · 7 sent
*/
function OpenerDemo() {
  const { copy } = useLang();
  const d = copy.maya.demo;
  const active = useChapterActive();
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState(0);
  const [manual, setManual] = useState(false);
  const typed = useTyped(d.ask, step >= 2, 24);

  useEffect(() => {
    if (!active) {
      setStep(0);
      setManual(false);
      setPicked(0);
    }
  }, [active]);

  useSequence(
    active && !manual,
    [
      [500, () => setStep(1)],
      [500, () => setStep(2)],
      [d.ask.length * 24 + 500, () => setStep(3)],
      [1900, () => setStep(4)],
      [2300, () => setStep(5)],
      [1000, () => setStep(6)],
      [1900, () => setStep(7)],
      [3200, () => {
        setStep(0);
        setPicked((p) => (p + 1) % 3);
      }],
    ],
    true,
    [d.ask]
  );

  const choose = (i: number) => {
    setManual(true);
    setPicked(i);
    setStep(5);
    setTimeout(() => setStep(6), 650);
  };

  const sheetOpen = step >= 1 && step < 6;

  return (
    <div className="opener" data-no-swipe>
      <Phone className="opener-phone">
        <div className="chat-head">
          <span className="chat-back" aria-hidden>
            <IconArrow />
          </span>
          <Portrait who="a" className="chat-avatar" />
          <span className="chat-who">
            <strong>{d.name}</strong>
            <small>{d.meta}</small>
          </span>
          <button
            type="button"
            className="chat-maya"
            onClick={() => {
              setManual(true);
              setStep((s) => (s >= 1 && s < 6 ? 0 : 4));
            }}
            aria-label={d.sheet}
          >
            <Orb size="1.9em" />
          </button>
        </div>

        <div className="chat-body">
          <div className="sys-pill">
            <span className="sys-hearts" aria-hidden>
              ♥
            </span>
            {d.matched}
          </div>
          <div className={`bubble me sent ${step >= 7 ? "is-on" : ""}`}>{d.suggestions[picked]}</div>
        </div>

        <div className={`chat-input ${step === 6 ? "is-ready" : ""}`}>
          <span className={step >= 6 && step < 7 ? "is-filled" : ""}>{step === 6 ? d.suggestions[picked] : d.placeholder}</span>
          <button
            type="button"
            className="chat-send"
            aria-label={d.send}
            disabled={step !== 6}
            onClick={() => {
              setManual(true);
              setStep(7);
            }}
          >
            <IconSend />
          </button>
        </div>

        <div className={`maya-sheet ${sheetOpen ? "is-open" : ""}`}>
          <div className="sheet-grip" aria-hidden />
          <div className="sheet-head">
            <Orb size="1.7em" talking={step === 3} />
            <strong>{d.sheet}</strong>
          </div>
          <div className={`bubble me ask ${step >= 2 ? "is-on" : ""}`}>
            {typed}
            {step === 2 && <span className="caret" aria-hidden />}
          </div>
          <div className={`sheet-reading ${step >= 3 ? "is-on" : ""}`}>
            <span className={step === 3 ? "shimmer" : ""}>{d.reading}</span>
            <div className="sheet-chips">
              {d.interests.map((t, i) => (
                <span className="sheet-chip" key={t} style={{ "--i": i } as CSSProperties}>
                  {t}
                </span>
              ))}
            </div>
          </div>
          <div className={`sheet-sugs ${step >= 4 ? "is-on" : ""}`}>
            <p className="sheet-label">
              <IconSparkle />
              {d.suggestionsLabel}
            </p>
            {d.suggestions.map((s, i) => (
              <button
                type="button"
                key={s}
                className={`sug ${picked === i && step >= 5 ? "is-picked" : ""}`}
                style={{ "--i": i } as CSSProperties}
                onClick={() => choose(i)}
                tabIndex={step >= 4 && step < 6 ? 0 : -1}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className={`phone-toast ${step === 6 ? "is-on" : ""}`}>
          <IconCheck />
          {d.youChoose}
        </div>
      </Phone>

      <div className={`hand-note opener-note ${step >= 5 && step <= 6 ? "is-on" : ""}`} aria-hidden>
        <svg viewBox="0 0 120 60" className="hand-arrow">
          <path d="M6 10 C 40 4, 86 14, 108 46" />
          <path d="M96 44 L108 47 L106 34" />
        </svg>
        <span>{d.youChoose}</span>
      </div>
    </div>
  );
}

const build: ChapterBuilder = (tl, root) => {
  tl.fromTo(root.querySelector(".maya-halo"), { scale: 0.4, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.8, ease: "power2.out" }, 0.2);
  tl.to(root.querySelector(".maya-halo"), { scale: 1.6, autoAlpha: 0, duration: 0.6, ease: "power2.in" }, 1.0);
};

export function MayaOpener() {
  const { copy } = useLang();
  const m = copy.maya;
  return (
    <Chapter index={1} label={copy.nav.chapters[1]} className="maya" build={build}>
      <div className="split">
        <div className="copy">
          <p className="eyebrow" data-anim="up">
            <Orb size={16} />
            {m.eyebrow}
          </p>
          <h2 className="title" data-anim="title">
            <Split text={m.title} />
          </h2>
          <p className="body" data-anim="up" data-d="0.05">
            {m.body}
          </p>
          <ul className="points" data-anim="stagger" data-d="0.1">
            {m.points.map((p) => (
              <li key={p}>
                <span className="point-ic">
                  <IconCheck />
                </span>
                {p}
              </li>
            ))}
          </ul>
          <div data-anim="up" data-d="0.18">
            <DemoTag>{copy.hero.demo}</DemoTag>
          </div>
        </div>
        <div className="visual" data-anim="visual">
          <div className="maya-halo" aria-hidden />
          <OpenerDemo />
        </div>
      </div>
    </Chapter>
  );
}
