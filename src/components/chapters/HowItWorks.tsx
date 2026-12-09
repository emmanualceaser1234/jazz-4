"use client";
import type { CSSProperties, ReactNode } from "react";
import { Chapter } from "../Chapter";
import { Split } from "../ui/Split";
import { Portrait, DemoTag } from "../ui/Visuals";
import { TiltCard } from "../ui/TiltCard";
import { IconEye, IconHeart, IconCalendar, IconPin } from "../ui/Icons";
import { useLang } from "@/lib/context";
import type { ChapterBuilder } from "@/lib/anim";

function MiniProfile({ phone, preview }: { phone: string; preview: string }) {
  return (
    <div className="mini mini-profile">
      <div className="mini-field" dir="ltr">
        <span>{phone}</span>
        <span className="mini-otp">
          <i />
          <i />
          <i />
          <i />
        </span>
      </div>
      <div className="mini-photos">
        <Portrait who="you" />
        <span className="mini-add">+</span>
        <span className="mini-add">+</span>
      </div>
      <div className="mini-lines">
        <i />
        <i />
      </div>
      <span className="mini-pill">
        <IconEye />
        {preview}
      </span>
    </div>
  );
}

function MiniDiscover({ area, prefs }: { area: string; prefs: string }) {
  return (
    <div className="mini mini-discover">
      <div className="mini-filters">
        <span className="mini-pill">
          <IconPin />
          {area}
        </span>
        <span className="mini-pill">{prefs}</span>
      </div>
      <div className="mini-map">
        <span className="mini-zone z1" />
        <span className="mini-zone z2" />
        <Portrait who="a" className="mini-dot d1" />
        <Portrait who="c" className="mini-dot d2" />
        <Portrait who="b" className="mini-dot d3" />
      </div>
    </div>
  );
}

function MiniMatch({ label }: { label: string }) {
  return (
    <div className="mini mini-match">
      <div className="mini-pair">
        <Portrait who="you" className="mm-l" />
        <Portrait who="a" className="mm-r" />
        <span className="mm-heart">
          <IconHeart />
        </span>
      </div>
      <span className="mini-pill mini-pill-accent">{label}</span>
    </div>
  );
}

function MiniChat({ hi, reply, plan }: { hi: string; reply: string; plan: string }) {
  return (
    <div className="mini mini-chat">
      <span className="mini-bubble me">{hi}</span>
      <span className="mini-bubble">{reply}</span>
      <span className="mini-pill mini-pill-accent">
        <IconCalendar />
        {plan}
      </span>
    </div>
  );
}

const build: ChapterBuilder = (tl, root, { rtl, mobile }) => {
  const R = rtl ? -1 : 1;
  const track = root.querySelector(".how-track");
  if (!mobile) {
    tl.fromTo(track, { x: () => window.innerWidth * 0.55 * R }, { x: 0, duration: 0.75, ease: "power3.out" }, 0.25);
    tl.to(track, { x: () => -window.innerWidth * 0.5 * R, duration: 0.6, ease: "power2.in" }, 1.0);
  }
  root.querySelectorAll<HTMLElement>(".how-step").forEach((el, i) => {
    tl.fromTo(
      el,
      { rotate: mobile ? 0 : 6 * R, y: 60 + i * 30, autoAlpha: 0 },
      { rotate: 0, y: 0, autoAlpha: 1, duration: 0.6, ease: "power3.out" },
      0.3 + i * 0.05
    );
    tl.to(el, { y: -40, autoAlpha: 0, duration: 0.35, ease: "power2.in" }, 1.05 + i * 0.03);
  });
  tl.fromTo(root.querySelector(".how-line path"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.6, ease: "power2.out" }, 0.45);
};

export function HowItWorks() {
  const { copy } = useLang();
  const h = copy.how;
  const minis: ReactNode[] = [
    <MiniProfile key="p" phone={h.ui.phone} preview={h.ui.preview} />,
    <MiniDiscover key="d" area={h.ui.area} prefs={h.ui.prefs} />,
    <MiniMatch key="m" label={h.ui.matched} />,
    <MiniChat key="c" hi={h.ui.hi} reply={h.ui.reply} plan={h.ui.plan} />,
  ];
  return (
    <Chapter index={4} label={copy.nav.chapters[4]} className="how" build={build}>
      <div className="how-wrap">
        <div className="how-head">
          <div>
            <p className="eyebrow" data-anim="up">
              {h.eyebrow}
            </p>
            <h2 className="title title-md" data-anim="title">
              <Split text={h.title} />
            </h2>
          </div>
          <div data-anim="up" data-d="0.1">
            <DemoTag>{h.demoNote}</DemoTag>
          </div>
        </div>
        <div className="how-track">
          {h.steps.map((s, i) => (
            <div className="how-step" key={s.title} style={{ "--i": i } as CSSProperties}>
              <TiltCard className="how-card" tilt={10}>
                <span className="how-num" aria-hidden>
                  0{i + 1}
                </span>
                <div className="how-mini">{minis[i]}</div>
                <h3 className="how-title">{s.title}</h3>
                <p className="how-body">{s.body}</p>
              </TiltCard>
            </div>
          ))}
          <svg className="how-line" viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden>
            <path d="M0 20 C 160 0, 340 40, 500 20 S 840 0, 1000 20" pathLength={1} />
          </svg>
        </div>
      </div>
    </Chapter>
  );
}
