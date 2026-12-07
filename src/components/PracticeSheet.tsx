import { MISCONCEPTION_BY_CODE } from "@/content/misconceptions";
import { practiceFor } from "@/content/practice";
import { MathText } from "@/components/MathText";

/** The free practice sheet: three short home activities per gap. */
export function PracticeSheet({ codes }: { codes: string[] }) {
  const sections = practiceFor(codes);
  return (
    <div className="space-y-6">
      {sections.map(({ code, activities }) => (
        <section key={code}>
          <h2 className="text-lg font-extrabold">{MISCONCEPTION_BY_CODE[code].title}</h2>
          <div className="mt-2 space-y-3">
            {activities.map((a) => (
              <article key={a.title} className="rounded-2xl border-2 border-[var(--lb-border)] bg-[var(--lb-card)] p-4 break-inside-avoid">
                <h3 className="font-bold">{a.title}</h3>
                <p className="text-sm text-[var(--lb-muted)]">You need: {a.needs}</p>
                <ol className="mt-2 list-decimal space-y-1 pl-5">
                  {a.steps.map((s) => <li key={s}><MathText text={s} /></li>)}
                </ol>
                <p className="mt-2 text-sm"><strong>Listen for:</strong> <MathText text={a.lookFor} /></p>
              </article>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
