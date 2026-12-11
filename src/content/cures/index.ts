// Cures built so far, keyed by misconception. A child is offered the free fix
// for the first gap in their report that has a cure here (docs/free-first-fix.md).

import type { MisconceptionCode } from "@/content/misconceptions";
import type { Cure } from "@/lib/scene";
import notAboveOne from "./not_above_one.cure.json";

export const CURES: Partial<Record<MisconceptionCode, Cure>> = {
  "FR.NOT_ABOVE_ONE": notAboveOne as Cure,
};
