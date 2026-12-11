import {
  MISCONCEPTIONS,
  type MisconceptionCode,
} from "@/content/misconceptions";
import type { Scene } from "@/lib/scene";

export interface Answer {
  itemId: string;
  optionId: string;
  ms: number;
}

export interface Finding {
  code: MisconceptionCode;
  /** Items where the child picked the option that reveals this misconception. */
  evidence: { item: Scene; optionId: string }[];
}

export interface Diagnosis {
  found: Finding[];
  /** Misconceptions probed where the child got every probe item right. */
  strengths: MisconceptionCode[];
  correct: number;
  total: number;
}

export const isCorrect = (item: Scene, optionId: string) =>
  item.validation.type === "optionEquals" && item.validation.correctOptionIds.includes(optionId);

/**
 * Rule from proposals/test-and-cure.md, section 3:
 * present if hit on >= 2 items, or hit on 1 item while no item probing the
 * same misconception was answered correctly.
 * Results come back in prerequisite order (the catalogue order).
 */
export function diagnose(items: Scene[], answers: Answer[]): Diagnosis {
  const byItem = new Map(answers.map((a) => [a.itemId, a]));
  const found: Finding[] = [];
  const strengths: MisconceptionCode[] = [];

  for (const { code } of MISCONCEPTIONS) {
    const evidence: Finding["evidence"] = [];
    for (const item of items) {
      const a = byItem.get(item.id);
      if (a && item.diagnosis.optionMisconceptions[a.optionId] === code) {
        evidence.push({ item, optionId: a.optionId });
      }
    }
    const probes = items.filter((i) => i.diagnosis.probes === code);
    const probesCorrect = probes.filter((i) => {
      const a = byItem.get(i.id);
      return a && isCorrect(i, a.optionId);
    }).length;

    if (evidence.length >= 2 || (evidence.length === 1 && probesCorrect === 0)) {
      found.push({ code, evidence });
    } else if (probes.length > 0 && probesCorrect === probes.length) {
      strengths.push(code);
    }
  }

  const correct = items.filter((i) => {
    const a = byItem.get(i.id);
    return a && isCorrect(i, a.optionId);
  }).length;

  return { found, strengths, correct, total: items.length };
}
