"use client";
import { useRef, type CSSProperties, type ReactNode } from "react";
import { usePointerVars } from "@/lib/hooks";

/** A card that tilts towards the pointer and shows a moving glare. */
export function TiltCard({ children, className, tilt = 12, style }: { children: ReactNode; className?: string; tilt?: number; style?: CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null);
  usePointerVars(ref, tilt);
  return (
    <div ref={ref} className={`tilt ${className ?? ""}`} style={style} data-hover>
      {children}
    </div>
  );
}
