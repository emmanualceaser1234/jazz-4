"use client";
import { useEffect, useState, type CSSProperties } from "react";
import { Chapter } from "../Chapter";
import { Split } from "../ui/Split";
import { Phone } from "../ui/Visuals";
import { IconSystem, IconSun, IconMoon, IconBell } from "../ui/Icons";
import { useChapterActive, useLang } from "@/lib/context";
import { useMedia } from "@/lib/hooks";

function PersonaliseInner() {
  const { copy } = useLang();
  const p = copy.personalise;
  const active = useChapterActive();
  const prefersDark = useMedia("(prefers-color-scheme: dark)", true);
  const [mode, setMode] = useState(0); // 0 system, 1 light, 2 dark
  const [notifs, setNotifs] = useState([true, true, true]);
  const [quiet, setQuiet] = useState(false);
  const [touched, setTouched] = useState(false);

  // gently demo the appearance options until the visitor takes over
  useEffect(() => {
    if (!active || touched) return;
    const t = setInterval(() => setMode((m) => (m + 1) % 3), 2400);
    return () => clearInterval(t);
  }, [active, touched]);

  const theme: "light" | "dark" = mode === 1 ? "light" : mode === 2 ? "dark" : prefersDark ? "dark" : "light";
  const icons = [<IconSystem key="s" />, <IconSun key="l" />, <IconMoon key="d" />];
  const anyOn = notifs.some(Boolean);

  return (
    <>
      <div className="split">
        <div className="copy">
          <p className="eyebrow" data-anim="up">
            {p.eyebrow}
          </p>
          <h2 className="title" data-anim="title">
            <Split text={p.title} />
          </h2>
          <p className="body hide-short" data-anim="up" data-d="0.05">
            {p.body}
          </p>
          <div className="glass-card settings" data-anim="up" data-d="0.1" data-no-swipe>
            <p className="set-label">{p.appearance}</p>
            <div className="seg seg-3" role="radiogroup" aria-label={p.appearance} style={{ "--seg-i": mode } as CSSProperties}>
              <span className="seg-thumb" aria-hidden />
              {p.options.map((o, i) => (
                <button
                  key={o}
                  type="button"
                  role="radio"
                  aria-checked={mode === i}
                  onClick={() => {
                    setTouched(true);
                    setMode(i);
                  }}
                >
                  {icons[i]}
                  {o}
                </button>
              ))}
            </div>
            <p className="set-label">{p.notifications}</p>
            <ul className="set-list">
              {p.items.map((it, i) => (
                <li key={it}>
                  <span id={`n-${i}`}>{it}</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={notifs[i]}
                    aria-labelledby={`n-${i}`}
                    className="switch"
                    onClick={() => {
                      setTouched(true);
                      setNotifs((n) => n.map((v, k) => (k === i ? !v : v)));
                    }}
                  >
                    <span className="switch-knob" />
                  </button>
                </li>
              ))}
              <li className="set-quiet">
                <span id="n-quiet">
                  <IconMoon />
                  {p.quiet}
                  <small>{p.quietTime}</small>
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={quiet}
                  aria-labelledby="n-quiet"
                  className="switch"
                  onClick={() => {
                    setTouched(true);
                    setQuiet((q) => !q);
                  }}
                >
                  <span className="switch-knob" />
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="visual" data-anim="visual">
          <div className="lock-wrap">
            <span className="lock-tag glass">{p.preview}</span>
            <Phone className="lock-phone" theme={theme}>
              <div className={`lock ${quiet ? "is-quiet" : ""}`}>
                <div className="lock-top">
                  <span className="lock-date">{p.date}</span>
                  <span className="lock-time" dir="ltr">
                    9:41
                  </span>
                  <span className={`lock-quiet ${quiet ? "is-on" : ""}`}>
                    <IconMoon />
                    {p.quiet} · {p.quietTime}
                  </span>
                </div>
                <div className="lock-notes">
                  {quiet && anyOn && <p className="lock-silenced">{p.silenced}</p>}
                  {p.notes.map((n, i) => (
                    <div key={n.title} className={`lnote ${notifs[i] ? "is-on" : ""}`} style={{ "--i": i } as CSSProperties}>
                      <div className="lnote-inner">
                        <span className="lnote-app">J</span>
                        <span className="lnote-text">
                          <strong>{n.title}</strong>
                          <span>{n.body}</span>
                        </span>
                        <small>{p.now}</small>
                      </div>
                    </div>
                  ))}
                  {!anyOn && (
                    <p className="lock-empty">
                      <IconBell />
                      {p.none}
                    </p>
                  )}
                </div>
              </div>
            </Phone>
          </div>
        </div>
      </div>
    </>
  );
}

export function Personalise() {
  const { copy } = useLang();
  return (
    <Chapter index={9} label={copy.nav.chapters[9]} className="personalise">
      <PersonaliseInner />
    </Chapter>
  );
}
