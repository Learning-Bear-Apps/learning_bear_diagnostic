// How a line on screen is said aloud, and which recording goes with it.
// The recording's name comes from the words, so a changed line can never play an old clip.

const LETTERS = /\b[OPQT]{2,4}\b/g;

/** "∠OPQ = 90°" -> "angle O P Q equals 90 degrees" */
export const spoken = (text: string) =>
  text.replace(LETTERS, (m) => m.split("").join(" "))
    .replaceAll("∠", "angle ").replaceAll("△", "triangle ").replaceAll("°", " degrees").replaceAll(" = ", " equals ")
    .replace(/[“”]/g, '"')
    .replace(/(^|[.!?] )angle/g, "$1Angle");

export function clipId(text: string): string {
  let h = 5381;
  for (const c of spoken(text)) h = (Math.imul(h, 33) ^ c.codePointAt(0)!) >>> 0;
  return h.toString(36);
}
