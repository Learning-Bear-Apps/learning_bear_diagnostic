// The price, and the parent's progress kept on the phone, shared by the check,
// the lessons and the course view.

/** One price for everyone since 25 Dec 2026. Before that each phone got ₹499, ₹999 or ₹1,499 at random. */
export const PRICE = 99;

/** Shown crossed out next to PRICE. Must be a price people were really offered: ₹999 was, until 24 Dec 2026. */
export const WAS_PRICE = 999;

export const rupees = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;

const SIGNED_UP = "lb_signed_up";
const DONE = "lb_lessons_done";

/** Remember that this phone's parent gave a contact (never the contact itself). */
export function markSignedUp() {
  try { localStorage.setItem(SIGNED_UP, "1"); } catch { /* private mode */ }
}
export function hasSignedUp(): boolean {
  try { return localStorage.getItem(SIGNED_UP) === "1"; } catch { return false; }
}

/** Lesson numbers finished on this phone. */
export function lessonsDone(): number[] {
  try {
    const v = JSON.parse(localStorage.getItem(DONE) ?? "[]");
    return Array.isArray(v) ? v.filter((n): n is number => typeof n === "number") : [];
  } catch {
    return [];
  }
}
export function markLessonDone(n: number) {
  try {
    const done = lessonsDone();
    if (!done.includes(n)) localStorage.setItem(DONE, JSON.stringify([...done, n].sort((a, b) => a - b)));
  } catch { /* private mode */ }
}

/** The ad label (?v=), remembered across visits. */
export function rememberedVariant(fromUrl: string | null): string | undefined {
  try {
    if (fromUrl) {
      localStorage.setItem("lb_v", fromUrl.slice(0, 40));
      return fromUrl;
    }
    return localStorage.getItem("lb_v") ?? undefined;
  } catch {
    return fromUrl ?? undefined;
  }
}

/** Who took the check on this phone, and the class picked (none for "just curious"), for the course page. */
export function rememberTaker(taker: string | null, grade: string | null) {
  try {
    if (taker) localStorage.setItem("lb_taker", taker);
    if (grade) localStorage.setItem("lb_grade", grade); else localStorage.removeItem("lb_grade");
  } catch { /* private mode */ }
}
export function rememberedTaker(): { taker: string | null; grade: string | null } {
  try { return { taker: localStorage.getItem("lb_taker"), grade: localStorage.getItem("lb_grade") }; }
  catch { return { taker: null, grade: null }; }
}

/** End-of-lesson questions right, by lesson (the latest try), for the parent's offer page. */
export type LessonResult = { right: number; total: number };
export function rememberLessonResult(n: number, r: LessonResult) {
  try { localStorage.setItem("lb_lesson_results", JSON.stringify({ ...lessonResults(), [n]: r })); } catch { /* private mode */ }
}
export function lessonResults(): Record<string, LessonResult> {
  try {
    const v: unknown = JSON.parse(localStorage.getItem("lb_lesson_results") ?? "{}");
    if (!v || typeof v !== "object" || Array.isArray(v)) return {};
    return Object.fromEntries(Object.entries(v).filter(([, r]) => typeof r?.right === "number" && typeof r?.total === "number"));
  } catch { return {}; }
}

/** Gap codes from the child's check on this phone. */
export function checkGaps(): string[] {
  try {
    const v: unknown = JSON.parse(localStorage.getItem("lb_check_found") ?? "[]");
    return Array.isArray(v) ? v.filter((c): c is string => typeof c === "string") : [];
  } catch { return []; }
}
