"use client";
import type { CSSProperties } from "react";
import { Chapter } from "../Chapter";
import { Split } from "../ui/Split";
import { Button } from "../ui/Button";
import { Orb } from "../ui/Visuals";
import { PolicyLinks } from "../PolicyLinks";
import { IconArrow } from "../ui/Icons";
import { useEngine, useLang } from "@/lib/context";
import { indexOf, site } from "@/content/site";
import type { ChapterBuilder } from "@/lib/anim";

const build: ChapterBuilder = (tl, root) => {
  const chars = root.querySelectorAll(".outro-word .ci");
  tl.fromTo(chars, { yPercent: 105, rotate: 8 }, { yPercent: 0, rotate: 0, duration: 0.6, ease: "power3.out", stagger: { amount: 0.2 } }, 0.2);
  tl.to(chars, { yPercent: -105, duration: 0.35, ease: "power2.in", stagger: { amount: 0.1 } }, 1.0);
  tl.fromTo(root.querySelector(".outro-orb"), { scale: 0.2 }, { scale: 1, duration: 0.8, ease: "power2.out" }, 0.2);
};

export function Outro() {
  const { copy } = useLang();
  const engine = useEngine();
  const o = copy.outro;
  return (
    <Chapter index={10} label={copy.nav.chapters[10]} className="outro" build={build}>
      <div className="outro-orb" aria-hidden>
        <Orb size="min(46vw, 520px)" />
      </div>
      <div className="outro-inner">
        <div className="outro-word" aria-hidden dir="ltr">
          {Array.from("Jazz").map((c, i) => (
            <span className="c" key={i} style={{ "--i": i } as CSSProperties} data-hover>
              <span className="ci">{c}</span>
            </span>
          ))}
        </div>
        <p className="eyebrow" data-anim="up">
          {o.eyebrow}
        </p>
        <h2 className="title title-md" data-anim="title">
          <Split text={o.title} />
        </h2>
        <p className="body" data-anim="up" data-d="0.05">
          {o.body}
        </p>
        <div className="cta-row" data-anim="up" data-d="0.1">
          <Button onClick={() => engine.goTo(indexOf("maya"))} icon={<IconArrow />}>
            {o.cta}
          </Button>
          <Button variant="ghost" onClick={() => engine.goTo(0)}>
            {o.top}
          </Button>
        </div>
      </div>
      <footer className="site-footer" data-anim="fade" data-d="0.1">
        <span>
          © {site.year} {site.company}
        </span>
        <PolicyLinks />
        <span>{o.adults}</span>
      </footer>
    </Chapter>
  );
}
