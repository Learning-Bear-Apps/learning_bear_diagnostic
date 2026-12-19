#!/usr/bin/env node
// Make a lesson's Hindi voice with Sarvam AI text-to-speech, once, and keep the
// MP3s with the site (nothing is generated while a child uses the lesson).
//
//   node scripts/tts-sarvam.mjs <lesson id> --speaker <name> [--model bulbul:v3] [--pace 0.9] [--only 1.1,2.2]
//   node scripts/tts-sarvam.mjs <lesson id> --try <line id> --speakers a,b,c   (samples to compare voices)
//
// Reads the lines from src/lessons/lines/<lesson id>.hi.json and writes
// public/lessons/<lesson id>/hi/<line id>.mp3, listed in
// src/lessons/lines/<lesson id>.hi.recorded.json. Every clip is set to
// -16 LUFS, the same loudness as Siva's recordings. --try writes samples to
// the system temp folder and changes nothing in the site.
//
// Needs SARVAM_API_KEY in .env.local (not committed) and ffmpeg.

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const args = process.argv.slice(2);
const lessonId = args[0];
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i > 0 ? args[i + 1] : fallback;
};
const root = resolve(import.meta.dirname, "..");
const linesFile = join(root, "src/lessons/lines", `${lessonId}.hi.json`);
if (!lessonId || !existsSync(linesFile)) {
  console.error("usage: node scripts/tts-sarvam.mjs <lesson id> --speaker <name> | --try <line id> --speakers a,b");
  process.exit(1);
}
const key = process.env.SARVAM_API_KEY ?? readEnvLocal("SARVAM_API_KEY");
if (!key) {
  console.error("SARVAM_API_KEY is missing: add it to .env.local");
  process.exit(1);
}
const lines = JSON.parse(readFileSync(linesFile, "utf8"));
const model = opt("model", "bulbul:v3");
const pace = Number(opt("pace", "0.9")); // a little slower than normal, for children

const tryId = opt("try");
if (tryId) {
  const dir = mkdtempSync(join(tmpdir(), "lb-sarvam-"));
  for (const speaker of opt("speakers", "").split(",").filter(Boolean)) {
    const out = join(dir, `${speaker}.mp3`);
    await say(lines[tryId], speaker, out);
    console.log(out);
  }
  process.exit(0);
}

const speaker = opt("speaker");
if (!speaker) {
  console.error("--speaker is required (try a few first with --try)");
  process.exit(1);
}
const outDir = join(root, "public/lessons", lessonId, "hi");
mkdirSync(outDir, { recursive: true });
const only = opt("only")?.split(",");
const listFile = join(root, "src/lessons/lines", `${lessonId}.hi.recorded.json`);
const done = new Set(existsSync(listFile) ? JSON.parse(readFileSync(listFile, "utf8")) : []);
for (const [id, text] of Object.entries(lines)) {
  if (only && !only.includes(id)) continue;
  await say(text, speaker, join(outDir, `${id}.mp3`));
  done.add(id);
  console.log(`${id.padEnd(11)} ${text}`);
}
writeFileSync(listFile, JSON.stringify(Object.keys(lines).filter((id) => done.has(id)), null, 2) + "\n");
console.log(`\n${done.size} of ${Object.keys(lines).length} Hindi lines in ${outDir} (${model}, ${speaker}, pace ${pace})`);

// ---- helpers -----------------------------------------------------------------

async function say(text, speaker, out) {
  let res;
  for (let attempt = 0; attempt < 4; attempt++) {
    res = await fetch("https://api.sarvam.ai/text-to-speech", {
      method: "POST",
      headers: { "api-subscription-key": key, "Content-Type": "application/json" },
      body: JSON.stringify({ text, language_code: "hi-IN", model, speaker, pace, speech_sample_rate: 44100 }),
    });
    if (res.status !== 429 && res.status < 500) break;
    await new Promise((r) => setTimeout(r, 2000 * (attempt + 1)));
  }
  if (!res.ok) throw new Error(`Sarvam ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const { audios } = await res.json();
  const wav = join(tmpdir(), `lb-sarvam-${process.pid}.wav`);
  writeFileSync(wav, Buffer.from(audios.join(""), "base64"));
  execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", wav,
    "-af", "loudnorm=I=-16:TP=-1.5:LRA=11,afade=t=in:d=0.02,areverse,afade=t=in:d=0.06,areverse",
    "-ac", "1", "-ar", "44100", "-c:a", "libmp3lame", "-b:a", "64k", out]);
}

function readEnvLocal(name) {
  const f = join(root, ".env.local");
  if (!existsSync(f)) return undefined;
  const m = readFileSync(f, "utf8").match(new RegExp(`^\\s*${name}\\s*=\\s*"?([^"\\n]+)"?`, "m"));
  return m?.[1].trim();
}
