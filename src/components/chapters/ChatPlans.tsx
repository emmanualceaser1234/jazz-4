"use client";
import { useEffect, useState, type CSSProperties } from "react";
import { Chapter } from "../Chapter";
import { Split } from "../ui/Split";
import { Phone, Portrait, DemoTag } from "../ui/Visuals";
import { TiltCard } from "../ui/TiltCard";
import { IconCalendar, IconCheck, IconPin } from "../ui/Icons";
import { useChapterActive, useLang } from "@/lib/context";
import { useSequence } from "@/lib/hooks";

type PlanState = "pending" | "confirmed" | "changed";

function ChatInner() {
  const { copy } = useLang();
  const c = copy.chat;
  const active = useChapterActive();
  const [shown, setShown] = useState(0); // messages shown
  const [typing, setTyping] = useState(false);
  const [plan, setPlan] = useState(false);
  const [state, setState] = useState<PlanState>("pending");
  const [manual, setManual] = useState(false);

  useEffect(() => {
    if (!active) {
      setShown(0);
      setTyping(false);
      setPlan(false);
      setState("pending");
      setManual(false);
    }
  }, [active]);

  useSequence(
    active,
    [
      [500, () => setTyping(true)],
      [900, () => {
        setTyping(false);
        setShown(1);
      }],
      [1100, () => setShown(2)],
      [700, () => setTyping(true)],
      [1000, () => {
        setTyping(false);
        setShown(3);
      }],
      [900, () => setPlan(true)],
    ],
    false
  );

  // auto-confirm to show the full flow, unless the visitor takes over
  useEffect(() => {
    if (!plan || manual || state !== "pending") return;
    const t = setTimeout(() => setState("confirmed"), 2600);
    return () => clearTimeout(t);
  }, [plan, manual, state]);

  const act = (s: PlanState) => {
    setManual(true);
    setState(s);
  };

  const stepOn = [plan, plan, state !== "pending"];
  const when = state === "changed" ? c.plan.changedWhen : c.plan.when;
  const status = state === "pending" ? c.plan.pending : state === "confirmed" ? c.plan.confirmed : c.plan.changed;

  return (
    <>
      <div className="split">
        <div className="copy">
          <p className="eyebrow" data-anim="up">
            {c.eyebrow}
          </p>
          <h2 className="title" data-anim="title">
            <Split text={c.title} />
          </h2>
          <p className="body" data-anim="up" data-d="0.05">
            {c.body}
          </p>
          <ol className="plan-steps" data-anim="stagger" data-d="0.1">
            {c.steps.map((s, i) => (
              <li key={s} className={stepOn[i] ? "is-on" : ""}>
                <span className="plan-dot">{stepOn[i] ? <IconCheck /> : i + 1}</span>
                {s}
              </li>
            ))}
          </ol>
          <div data-anim="up" data-d="0.16">
            <DemoTag>{copy.hero.demo}</DemoTag>
          </div>
        </div>

        <div className="visual" data-anim="visual">
          <div className="chat-wrap" data-no-swipe>
            <Phone className="chat-phone">
              <div className="chat-head">
                <Portrait who="a" className="chat-avatar" />
                <span className="chat-who">
                  <strong>{c.name}</strong>
                  <small className="online">{typing ? `${c.typing}…` : c.online}</small>
                </span>
              </div>
              <div className="chat-body chat-flow">
                {c.messages.slice(0, shown).map((m, i) => (
                  <div key={i} className={`bubble pop ${m.me ? "me" : "them"}`}>
                    {m.text}
                  </div>
                ))}
                {typing && (
                  <div className="typing is-on pop" aria-hidden>
                    <i />
                    <i />
                    <i />
                  </div>
                )}
                {plan && (
                <div className={`plan-card pop is-${state}`}>
                  <span className="plan-label">
                    <IconCalendar />
                    {c.plan.label}
                  </span>
                  <strong className="plan-title">{c.plan.title}</strong>
                  <span className="plan-when" key={when}>
                    {when}
                  </span>
                  <span className="plan-where">
                    <IconPin />
                    {c.plan.where}
                  </span>
                  <span className="plan-status" key={status}>
                    {state === "confirmed" && <IconCheck />}
                    {status}
                  </span>
                  <span className="plan-actions">
                    {state === "pending" ? (
                      <>
                        <button type="button" className="plan-btn" onClick={() => act("changed")}>
                          {c.plan.change}
                        </button>
                        <button type="button" className="plan-btn primary" onClick={() => act("confirmed")}>
                          {c.plan.confirm}
                        </button>
                      </>
                    ) : (
                      <button type="button" className="plan-btn" onClick={() => act("pending")}>
                        {c.plan.reset}
                      </button>
                    )}
                  </span>
                  {state === "confirmed" && (
                    <span className="confetti" aria-hidden>
                      {Array.from({ length: 12 }, (_, i) => (
                        <i key={i} style={{ "--a": `${i * 30}deg`, "--i": i } as CSSProperties} />
                      ))}
                    </span>
                  )}
                </div>
                )}
              </div>
              <div className="chat-input">
                <span>{copy.maya.demo.placeholder}</span>
              </div>
            </Phone>

            <div className={`ticket-float par ${plan ? "is-on" : ""}`} style={{ "--depth": 26 } as CSSProperties}>
              <TiltCard className={`ticket is-${state}`} tilt={14}>
                <span className="ticket-ic">{state === "confirmed" ? <IconCheck /> : <IconCalendar />}</span>
                <span className="ticket-text">
                  <small>{c.plan.label}</small>
                  <strong key={when}>{when}</strong>
                </span>
              </TiltCard>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export function ChatPlans() {
  const { copy } = useLang();
  return (
    <Chapter index={7} label={copy.nav.chapters[7]} className="chat">
      <ChatInner />
    </Chapter>
  );
}
