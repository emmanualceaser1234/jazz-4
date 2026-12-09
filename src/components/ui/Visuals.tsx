import type { CSSProperties, ReactNode } from "react";
import { PORTRAITS, type PortraitKey } from "@/content/site";

/** Illustrated demo portrait. No real people or photos are used. */
export function Portrait({ who, className, style }: { who: PortraitKey; className?: string; style?: CSSProperties }) {
  const [a, b] = PORTRAITS[who];
  return (
    <div className={`portrait ${className ?? ""}`} style={{ "--pa": a, "--pb": b, ...style } as CSSProperties} aria-hidden>
      <svg viewBox="0 0 100 120" preserveAspectRatio="xMidYMax slice">
        <circle cx="50" cy="50" r="19" />
        <path d="M8 122 C 12 88, 32 77, 50 77 C 68 77, 88 88, 92 122 Z" />
      </svg>
    </div>
  );
}

/** Maya's animated orb. */
export function Orb({ size = 64, talking = false, className, style }: { size?: number | string; talking?: boolean; className?: string; style?: CSSProperties }) {
  return (
    <span
      className={`orb ${talking ? "is-talking" : ""} ${className ?? ""}`}
      style={{ "--s": typeof size === "number" ? `${size}px` : size, ...style } as CSSProperties}
      aria-hidden
    />
  );
}

/** Phone frame. Contents use container query units, so they scale with the phone. */
export function Phone({ children, className, style, theme = "dark" }: { children: ReactNode; className?: string; style?: CSSProperties; theme?: "dark" | "light" }) {
  return (
    <div className={`phone ${className ?? ""}`} style={style}>
      <div className="phone-screen" data-theme={theme}>
        <div className="phone-status" aria-hidden>
          <span>9:41</span>
          <span className="phone-notch" />
          <span className="phone-icons">
            <i />
            <i />
            <i />
          </span>
        </div>
        {children}
      </div>
    </div>
  );
}

export function DemoTag({ children }: { children: string }) {
  return <span className="demo-tag">{children}</span>;
}
