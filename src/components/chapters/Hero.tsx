"use client";
import type { CSSProperties } from "react";
import { Chapter } from "../Chapter";
import { Split } from "../ui/Split";
import { Button } from "../ui/Button";
import { Orb, Portrait, DemoTag } from "../ui/Visuals";
import { TiltCard } from "../ui/TiltCard";
import { IconArrow, IconHeart, IconPin, IconCalendar } from "../ui/Icons";
import { useEngine, useLang } from "@/lib/context";
import { indexOf } from "@/content/site";
import type { ChapterBuilder } from "@/lib/anim";

const build: ChapterBuilder = (tl, root, { rtl }) => {
  const R = rtl ? -1 : 1;
  root.querySelectorAll<HTMLElement>(".hero-float").forEach((el, i) => {
    const sx = Number(el.dataset.sx ?? 0) * R;
    const sy = Number(el.dataset.sy ?? 0);
    tl.fromTo(
      el,
      { x: sx, y: sy + 120, scale: 0.7, autoAlpha: 0 },
      { x: 0, y: 0, scale: 1, autoAlpha: 1, duration: 0.6, ease: "power3.out" },
      0.32 + i * 0.04
    );
    tl.to(el, { x: sx * 1.6, y: sy * 1.4 - 180, scale: 1.12, autoAlpha: 0, duration: 0.5, ease: "power2.in" }, 1.0 + i * 0.015);
  });
  tl.fromTo(".hero-sun", { scale: 0.3, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.9, ease: "power2.out" }, 0.1);
  tl.to(".hero-sun", { scale: 2.2, autoAlpha: 0, duration: 0.7, ease: "power2.in" }, 1.0);
};

export function Hero() {
  const { copy } = useLang();
  const engine = useEngine();
  const h = copy.hero;
  const [kabir, aanya] = copy.discover.profiles;

  return (
    <Chapter index={0} label={copy.nav.chapters[0]} className="hero" build={build}>
      <div className="hero-sun" aria-hidden />

      <div className="hero-center">
        <p className="eyebrow" data-anim="up">
          {h.eyebrow}
        </p>
        <h1 className="title hero-title" data-anim="title">
          <Split text={h.title} />
        </h1>
        <p className="body hero-body" data-anim="up" data-d="0.05">
          {h.body}
        </p>
        <div className="cta-row" data-anim="up" data-d="0.1">
          <Button onClick={() => engine.goTo(indexOf("maya"))} icon={<IconArrow />}>
            {h.cta}
          </Button>
          <Button variant="ghost" onClick={() => engine.goTo(indexOf("how"))}>
            {h.secondary}
          </Button>
        </div>
      </div>

      {/* floating demo elements */}
      <div className="hero-float hf-1" data-sx="-160" data-sy="-60">
        <div className="par" style={{ "--depth": 28 } as CSSProperties}>
          <div className="bob" style={{ "--bob": "7s" } as CSSProperties}>
            <TiltCard className="pcard pcard-tilt-l">
              <Portrait who="a" />
              <div className="pcard-meta">
                <strong>
                  {aanya.name}, {aanya.age}
                </strong>
                <span>{aanya.interests.slice(0, 2).join(" · ")}</span>
              </div>
              <span className="pcard-like" aria-hidden>
                <IconHeart />
              </span>
            </TiltCard>
            <DemoTag>{h.demo}</DemoTag>
          </div>
        </div>
      </div>

      <div className="hero-float hf-2" data-sx="160" data-sy="-80">
        <div className="par" style={{ "--depth": 18 } as CSSProperties}>
          <div className="bob" style={{ "--bob": "6s", "--bob-delay": "-2s" } as CSSProperties}>
            <div className="glass chip-float chip-match" data-hover>
              <span className="chip-avatars">
                <Portrait who="a" />
                <Portrait who="you" />
              </span>
              <span className="chip-heart">
                <IconHeart />
              </span>
              {h.chips.match}
            </div>
          </div>
        </div>
      </div>

      <div className="hero-float hf-3" data-sx="-120" data-sy="80">
        <div className="par" style={{ "--depth": 36 } as CSSProperties}>
          <div className="bob" style={{ "--bob": "8s", "--bob-delay": "-4s" } as CSSProperties}>
            <div className="glass chip-float" data-hover>
              <IconPin />
              {h.chips.nearby}
            </div>
          </div>
        </div>
      </div>

      <div className="hero-float hf-4" data-sx="140" data-sy="90">
        <div className="par" style={{ "--depth": 22 } as CSSProperties}>
          <div className="bob" style={{ "--bob": "7.5s", "--bob-delay": "-1s" } as CSSProperties}>
            <TiltCard className="pcard pcard-tilt-r">
              <Portrait who="b" />
              <div className="pcard-meta">
                <strong>
                  {kabir.name}, {kabir.age}
                </strong>
                <span>{kabir.interests.slice(0, 2).join(" · ")}</span>
              </div>
            </TiltCard>
          </div>
        </div>
      </div>

      <div className="hero-float hf-5" data-sx="-100" data-sy="20">
        <div className="par" style={{ "--depth": 14 } as CSSProperties}>
          <div className="bob" style={{ "--bob": "6.5s", "--bob-delay": "-3s" } as CSSProperties}>
            <div className="glass chip-float" data-hover>
              <IconCalendar />
              {h.chips.plan}
            </div>
          </div>
        </div>
      </div>

      <div className="hero-float hf-6" data-sx="120" data-sy="10">
        <div className="par" style={{ "--depth": 30 } as CSSProperties}>
          <button type="button" className="hero-maya" onClick={() => engine.goTo(indexOf("maya"))} data-cursor={copy.nav.askMaya}>
            <Orb size={58} talking />
            <span className="glass hero-bubble">{h.mayaBubble}</span>
          </button>
        </div>
      </div>
    </Chapter>
  );
}
