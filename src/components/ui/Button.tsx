"use client";
import { useRef, type ReactNode, type PointerEvent as RPointerEvent } from "react";
import { useMagnetic } from "@/lib/hooks";

const ARABIC = /[؀-ۿ]/;

/** Text that rolls letter by letter on hover. Arabic rolls as a whole to keep letters joined. */
export function RollText({ text }: { text: string }) {
  const arabic = ARABIC.test(text);
  const chars = arabic ? [text] : Array.from(text);
  return (
    <>
      <span className="sr-only">{text}</span>
      {/* Latin letters are separate flex items; pin them LTR so an RTL page does not reverse them. */}
      <span className="roll" aria-hidden dir={arabic ? undefined : "ltr"}>
        {chars.map((c, i) => (
          <span className="ch" data-c={c} key={i} style={{ ["--i" as string]: i }}>
            {c}
          </span>
        ))}
      </span>
    </>
  );
}

interface ButtonProps {
  children: string;
  variant?: "primary" | "ghost" | "soft";
  size?: "md" | "sm";
  onClick?: () => void;
  href?: string;
  icon?: ReactNode;
  cursor?: string;
  className?: string;
  ariaLabel?: string;
}

export function Button({ children, variant = "primary", size = "md", onClick, href, icon, cursor, className, ariaLabel }: ButtonProps) {
  const ref = useRef<HTMLButtonElement & HTMLAnchorElement>(null);
  useMagnetic(ref, size === "sm" ? 0.2 : 0.3);

  const setOrigin = (e: RPointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--x", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--y", `${e.clientY - r.top}px`);
  };

  const props = {
    ref,
    className: `btn ${className ?? ""}`,
    "data-variant": variant,
    "data-size": size,
    "data-cursor": cursor,
    "aria-label": ariaLabel,
    onPointerEnter: setOrigin,
    onPointerLeave: setOrigin,
  };

  const inner = (
    <>
      <span className="btn-fill" aria-hidden />
      {icon && <span className="btn-icon">{icon}</span>}
      <RollText text={children} />
    </>
  );

  if (href) {
    return (
      <a href={href} {...props}>
        {inner}
      </a>
    );
  }
  return (
    <button type="button" onClick={onClick} {...props}>
      {inner}
    </button>
  );
}

/** Small underlined text link with a wipe on hover. */
export function TextLink({ href, children, onClick }: { href?: string; children: string; onClick?: () => void }) {
  if (href) {
    return (
      <a className="tlink" href={href}>
        <RollText text={children} />
      </a>
    );
  }
  return (
    <button type="button" className="tlink" onClick={onClick}>
      <RollText text={children} />
    </button>
  );
}
