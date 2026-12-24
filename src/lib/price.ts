// The parent's price and progress, kept on the phone so the check, the lessons
// and the course view all show the same price.

/** Price test: each visitor without ?p= is given one of these, at random, once. */
export const INR_PRICES = [499, 999, 1499];

/** Prices only given by an ad (?p=99 or AD_PRICE), never at random. The server's list is in src/lib/razorpay.ts. */
const LINK_PRICES = [99];
const known = (amount: number) => INR_PRICES.includes(amount) || LINK_PRICES.includes(amount);

/** Ads with one fixed price. Tied to the ad label, so a link shared to another phone shows the same price. */
const AD_PRICE: Record<string, number> = { "ad-l-99": 99 };

/** This phone's price: the ad's fixed one, the one already given, or a new random one, saved. */
export function assignedPrice(variant?: string | null): number {
  const fixed = variant ? AD_PRICE[variant] : undefined;
  if (fixed) { keepPrice(fixed); return fixed; }
  try {
    const saved = Number(localStorage.getItem("lb_price"));
    if (known(saved)) return saved;
    const pick = INR_PRICES[Math.floor(Math.random() * INR_PRICES.length)];
    localStorage.setItem("lb_price", String(pick));
    return pick;
  } catch {
    return 999;
  }
}

/** Keep a price that came from the ad link, so the lessons show the same one. */
export function keepPrice(amount: number) {
  try { if (known(amount)) localStorage.setItem("lb_price", String(amount)); } catch { /* private mode */ }
}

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
