/** A single rolling digit column (0-9). */
export function Digit({ value }: { value: number }) {
  return (
    <span className="digit">
      <span className="digit-inner" style={{ transform: `translateY(${-value}em)` }}>
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i}>{i}</span>
        ))}
      </span>
    </span>
  );
}
