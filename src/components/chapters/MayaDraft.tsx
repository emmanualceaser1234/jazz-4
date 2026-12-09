"use client";
import { Fragment, useEffect, useState, type CSSProperties } from "react";
import { Chapter } from "../Chapter";
import { Split } from "../ui/Split";
import { Button } from "../ui/Button";
import { Orb, Portrait } from "../ui/Visuals";
import { TiltCard } from "../ui/TiltCard";
import { IconCheck } from "../ui/Icons";
import { useChapterActive, useLang } from "@/lib/context";
import { useSequence } from "@/lib/hooks";

/* phase 0 plain draft · 1 Maya highlights · 2 notes shown · view 1 shows Maya's take */
function DraftDemo() {
  const { copy } = useLang();
  const d = copy.draft.demo;
  const active = useChapterActive();
  const [phase, setPhase] = useState(0);
  const [view, setView] = useState(0);
  const [toast, setToast] = useState("");
  const [manual, setManual] = useState(false);

  useEffect(() => {
    if (!active) {
      setPhase(0);
      setView(0);
      setToast("");
      setManual(false);
    }
  }, [active]);

  useSequence(active && !manual, [
    [700, () => setPhase(1)],
    [1300, () => setPhase(2)],
    [2600, () => setView(1)],
    [3400, () => {
      setView(0);
      setPhase(0);
    }],
  ]);

  const pick = (v: number) => {
    setManual(true);
    setView(v);
    setPhase(2);
  };

  const decide = (use: boolean) => {
    setManual(true);
    setPhase(2);
    setView(use ? 1 : 0);
    setToast(use ? d.used : d.kept);
    setTimeout(() => setToast(""), 2200);
  };

  return (
    <TiltCard className="draft-card" tilt={6}>
      <div className="draft-top">
        <span className="draft-to">
          <Portrait who="a" className="mini-portrait" />
          {d.to}
        </span>
        <div className="seg" role="tablist" style={{ "--seg-i": view } as CSSProperties} data-no-swipe>
          <span className="seg-thumb" aria-hidden />
          {d.tabs.map((t, i) => (
            <button key={t} type="button" role="tab" aria-selected={view === i} onClick={() => pick(i)}>
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="draft-stage">
        <p className={`draft-text draft-original ${view === 0 ? "is-on" : ""}`}>
          {d.original.map((w, i) => {
            const n = d.marks.indexOf(i);
            return (
              <Fragment key={i}>
                {n >= 0 ? (
                  <mark className={`hl ${phase >= 1 ? "is-on" : ""}`} data-n={n + 1} style={{ "--i": n } as CSSProperties}>
                    {w}
                  </mark>
                ) : (
                  w
                )}{" "}
              </Fragment>
            );
          })}
        </p>
        <p className={`draft-text draft-suggestion ${view === 1 ? "is-on" : ""}`}>{d.suggestion}</p>
      </div>

      <ol className={`draft-notes ${phase >= 2 && view === 0 ? "is-on" : ""}`}>
        {d.notes.map((n, i) => (
          <li key={n} style={{ "--i": i } as CSSProperties}>
            <span className="note-n">{i + 1}</span>
            {n}
          </li>
        ))}
      </ol>

      <div className="draft-foot">
        <span className="draft-status">
          <Orb size={20} talking={phase === 1} />
          {phase < 2 ? d.reviewing : d.reviewed}
          {phase === 1 && <span className="dots" aria-hidden><i /><i /><i /></span>}
        </span>
        <div className="draft-actions" data-no-swipe>
          <Button size="sm" variant="ghost" onClick={() => decide(false)}>
            {d.keep}
          </Button>
          <Button size="sm" onClick={() => decide(true)}>
            {d.use}
          </Button>
        </div>
      </div>

      <div className={`draft-toast ${toast ? "is-on" : ""}`} role="status">
        <IconCheck />
        {toast}
      </div>
    </TiltCard>
  );
}

export function MayaDraft() {
  const { copy } = useLang();
  const m = copy.draft;
  return (
    <Chapter index={2} label={copy.nav.chapters[2]} className="draft">
      <div className="split reverse">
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
        </div>
        <div className="visual" data-anim="visual">
          <div className="draft-wrap">
            <span className="draft-orb par" style={{ "--depth": 30 } as CSSProperties} aria-hidden>
              <Orb size={72} talking />
            </span>
            <DraftDemo />
          </div>
        </div>
      </div>
    </Chapter>
  );
}
