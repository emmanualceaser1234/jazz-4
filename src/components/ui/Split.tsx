import type { ElementType, ReactNode } from "react";

type Seg = { text: string; em: boolean };

/** Breaks text into words; *starred* parts are emphasised. Punctuation stays glued to its word. */
function toWords(text: string): Seg[][] {
  const words: Seg[][] = [];
  let glue = false; // true when the next piece continues the previous word
  text
    .split(/(\*[^*]+\*)/)
    .filter(Boolean)
    .forEach((part) => {
      const em = part.length > 2 && part.startsWith("*") && part.endsWith("*");
      const content = em ? part.slice(1, -1) : part;
      content.split(/(\s+)/).forEach((piece) => {
        if (!piece) return;
        if (/^\s+$/.test(piece)) {
          glue = false;
          return;
        }
        if (glue && words.length) words[words.length - 1].push({ text: piece, em });
        else words.push([{ text: piece, em }]);
        glue = true;
      });
    });
  return words;
}

/**
 * Splits text into masked words for scroll-driven reveals.
 * Text inside *asterisks* gets the highlight style.
 */
export function Split({ text, as, className }: { text: string; as?: ElementType; className?: string }) {
  const Tag = (as ?? "span") as ElementType;
  const out: ReactNode[] = [];
  toWords(text).forEach((segs, i) => {
    if (i > 0) out.push(" ");
    out.push(
      <span className="w" key={i}>
        <span className="wi">
          {segs.map((s, k) =>
            s.em ? (
              <em className="em" key={k}>
                {s.text}
              </em>
            ) : (
              s.text
            )
          )}
        </span>
      </span>
    );
  });
  return <Tag className={className}>{out}</Tag>;
}

/** Splits a Latin word into characters (used for the Jazz wordmark). */
export function SplitChars({ text, className }: { text: string; className?: string }) {
  return (
    <span className={className} aria-label={text} role="img">
      {Array.from(text).map((c, i) => (
        <span className="c" aria-hidden key={i} style={{ ["--i" as string]: i }}>
          <span className="ci">{c}</span>
        </span>
      ))}
    </span>
  );
}
