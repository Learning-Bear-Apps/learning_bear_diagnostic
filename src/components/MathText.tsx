import { Fragment } from "react";

/** A fraction written as a stacked numerator over denominator. */
export function Frac({ n, d }: { n: string; d: string }) {
  return (
    <span className="inline-flex flex-col items-center align-middle leading-none mx-0.5" aria-label={`${n} over ${d}`}>
      <span className="px-1 pb-0.5">{n}</span>
      <span className="w-full border-t-2 border-current" />
      <span className="px-1 pt-0.5">{d}</span>
    </span>
  );
}

/** Renders text with every "a/b" shown as a stacked fraction. */
export function MathText({ text }: { text: string }) {
  const parts = text.split(/(\d+\/\d+)/g);
  return (
    <>
      {parts.map((p, i) => {
        const m = p.match(/^(\d+)\/(\d+)$/);
        return m ? <Frac key={i} n={m[1]} d={m[2]} /> : <Fragment key={i}>{p}</Fragment>;
      })}
    </>
  );
}
