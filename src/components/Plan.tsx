import { MathText } from "@/components/MathText";
import type { MisconceptionCode } from "@/content/misconceptions";
import { buildPlan, MAKER_LINE, type PlanBlock } from "@/content/plan";

const DOT: Record<PlanBlock["kind"], string> = {
  gap: "bg-[var(--lb-warn-border)]",
  fixed: "bg-[var(--lb-good)]",
  stretch: "bg-[var(--lb-teal)]",
  review: "bg-[var(--lb-line)]",
  recheck: "bg-[var(--lb-line)]",
};

const dayLabel = (b: PlanBlock) => (b.from === b.to ? `Day ${b.from}` : `Days ${b.from}–${b.to}`);

/** The child's 2-week plan, built from their own gaps (content/plan.ts). */
export function Plan({ gaps, fixed }: { gaps: MisconceptionCode[]; fixed: MisconceptionCode | null }) {
  const blocks = buildPlan(gaps, fixed);
  return (
    <section className="rounded-2xl bg-[var(--lb-teal-soft)] p-4">
      <h2 className="text-lg font-extrabold">Your child&apos;s 2-week plan</h2>
      <p className="mt-1 text-sm text-[var(--lb-muted)]">
        {gaps.length > 0
          ? "10 minutes a day, built from this check. Hands-on, with pizzas, bars and number lines, not worksheets."
          : "10 minutes a day. No gaps to fix, so the plan builds the ideas Class 7 depends on."}
      </p>
      <ol className="mt-4 space-y-3">
        {blocks.map((b) => (
          <li key={b.from} className="flex gap-3">
            <span className={`mt-1.5 h-3 w-3 shrink-0 rounded-full ${DOT[b.kind]}`} aria-hidden />
            <div>
              <p className="font-bold">
                <span className="tabular-nums text-[var(--lb-muted)]">{dayLabel(b)}</span> · {b.title}
              </p>
              <p className="text-sm"><MathText text={b.doing} /></p>
            </div>
          </li>
        ))}
      </ol>
      {MAKER_LINE && <p className="mt-4 border-t border-[var(--lb-border)] pt-3 text-sm">{MAKER_LINE}</p>}
    </section>
  );
}
