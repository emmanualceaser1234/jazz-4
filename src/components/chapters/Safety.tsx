"use client";
import { useRef, type CSSProperties, type ReactNode } from "react";
import { Chapter } from "../Chapter";
import { Split } from "../ui/Split";
import { Button } from "../ui/Button";
import { PolicyLinks } from "../PolicyLinks";
import { IconBlock, IconPause, IconLock, IconData, IconTrash, IconHelp, IconArrow } from "../ui/Icons";
import { useLang } from "@/lib/context";
import { usePointerVars } from "@/lib/hooks";
import { site } from "@/content/site";
import type { ChapterBuilder } from "@/lib/anim";

const ICONS: Record<string, ReactNode> = {
  block: <IconBlock />,
  pause: <IconPause />,
  lock: <IconLock />,
  data: <IconData />,
  trash: <IconTrash />,
};

function Tile({ icon, title, body, i, children }: { icon: ReactNode; title: string; body: string; i: number; children?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  usePointerVars(ref);
  return (
    <div ref={ref} className="tile" style={{ "--i": i } as CSSProperties} data-hover>
      <span className="tile-ic">{icon}</span>
      <strong className="tile-title">{title}</strong>
      <span className="tile-body">{body}</span>
      {children}
    </div>
  );
}

const build: ChapterBuilder = (tl, root) => {
  const big = root.querySelector(".big18-fill");
  tl.fromTo(big, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.7, ease: "power2.out" }, 0.35);
  tl.fromTo(root.querySelector(".big18"), { scale: 0.7, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.6, ease: "power3.out" }, 0.25);
  tl.to(root.querySelector(".big18"), { scale: 1.3, autoAlpha: 0, duration: 0.4, ease: "power2.in" }, 1.0);
};

export function Safety() {
  const { copy } = useLang();
  const s = copy.safety;
  return (
    <Chapter index={8} label={copy.nav.chapters[8]} className="safety" build={build}>
      <div className="split safety-split">
        <div className="copy">
          <div className="big18" aria-hidden>
            <span className="big18-stroke">18+</span>
            <span className="big18-fill">18+</span>
          </div>
          <p className="eyebrow" data-anim="up">
            {s.eyebrow}
          </p>
          <h2 className="title title-md" data-anim="title">
            <Split text={s.title} />
          </h2>
          <p className="body" data-anim="up" data-d="0.05">
            {s.body}
          </p>
          <div data-anim="up" data-d="0.1">
            <PolicyLinks />
          </div>
        </div>
        <div className="tiles" data-anim="stagger" data-d="0.02">
          {s.items.map((it, i) => (
            <Tile key={it.title} icon={ICONS[it.icon]} title={it.title} body={it.body} i={i} />
          ))}
          <Tile icon={<IconHelp />} title={s.support.title} body={s.support.body} i={5}>
            <Button size="sm" href={site.links.support} icon={<IconArrow />}>
              {s.support.cta}
            </Button>
          </Tile>
        </div>
      </div>
    </Chapter>
  );
}
