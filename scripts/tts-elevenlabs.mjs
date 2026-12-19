#!/usr/bin/env node
// Make a lesson's English voice with ElevenLabs, once, and keep the MP3s with
// the site (nothing is generated while a child uses the lesson).
//
//   node scripts/tts-elevenlabs.mjs <lesson id> [--voice Bhavesh] [--model eleven_v4] [--speed 1] [--only 1.1,2.2]
//
// Reads the lines from src/lessons/lines/<lesson id>.json and writes
// public/lessons/<lesson id>/<line id>.mp3, listed in
// src/lessons/lines/<lesson id>.recorded.json (lines not voiced keep their
// clip). Every clip is set to -16 LUFS, like the Hindi voice. The voice is
// found by name among the account's voices. Settings match the sample Siva
// chose in ElevenLabs: stability 0.5, similarity 0.75, Eleven v4.
//
// Needs ELEVENLABS_API_KEY (environment or .env.local, never committed) and ffmpeg.

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const args = process.argv.slice(2);
const lessonId = args[0];
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i > 0 ? args[i + 1] : fallback;
};
const root = resolve(import.meta.dirname, "..");
const linesFile = join(root, "src/lessons/lines", `${lessonId}.json`);
if (!lessonId || !existsSync(linesFile)) {
  console.error("usage: node scripts/tts-elevenlabs.mjs <lesson id> [--voice Bhavesh] [--only 1.1,2.2]");
  process.exit(1);
}
const key = process.env.ELEVENLABS_API_KEY ?? readEnvLocal("ELEVENLABS_API_KEY");
if (!key) {
  console.error("ELEVENLABS_API_KEY is missing: add it to .env.local");
  process.exit(1);
}
const api = "https://api.elevenlabs.io";
const lines = JSON.parse(readFileSync(linesFile, "utf8"));
const model = opt("model", "eleven_v4");
const speed = Number(opt("speed", "1"));
const voiceName = opt("voice", "Bhavesh");

const found = await fetch(`${api}/v2/voices?search=${encodeURIComponent(voiceName)}&page_size=20`, { headers: { "xi-api-key": key } });
if (!found.ok) throw new Error(`ElevenLabs voices ${found.status}: ${(await found.text()).slice(0, 300)}`);
const voices = (await found.json()).voices ?? [];
const voice = voices.find((v) => v.name.toLowerCase().startsWith(voiceName.toLowerCase()));
if (!voice) {
  console.error(`No voice named "${voiceName}" in this account (found: ${voices.map((v) => v.name).join(", ") || "none"}). Add it from the Voice Library first.`);
  process.exit(1);
}
console.log(`Voice: ${voice.name} (${voice.voice_id}), ${model}, speed ${speed}`);

const outDir = join(root, "public/lessons", lessonId);
mkdirSync(outDir, { recursive: true });
const only = opt("only")?.split(",");
const listFile = join(root, "src/lessons/lines", `${lessonId}.recorded.json`);
const done = new Set(existsSync(listFile) ? JSON.parse(readFileSync(listFile, "utf8")) : []);
for (const [id, text] of Object.entries(lines)) {
  if (only && !only.includes(id)) continue;
  await say(text, join(outDir, `${id}.mp3`));
  done.add(id);
  console.log(`${id.padEnd(11)} ${text}`);
}
writeFileSync(listFile, JSON.stringify(Object.keys(lines).filter((id) => done.has(id)), null, 2) + "\n");
console.log(`\n${done.size} of ${Object.keys(lines).length} lines voiced in ${outDir}`);

// ---- helpers -----------------------------------------------------------------

async function say(text, out) {
  let res;
  for (let attempt = 0; attempt < 4; attempt++) {
    res = await fetch(`${api}/v1/text-to-speech/${voice.voice_id}?output_format=mp3_44100_128`, {
      method: "POST",
      headers: { "xi-api-key": key, "Content-Type": "application/json" },
      body: JSON.stringify({
        text, model_id: model, language_code: "en", seed: 7,
        voice_settings: { stability: 0.5, similarity_boost: 0.75, style: 0, use_speaker_boost: true, speed },
      }),
    });
    if (res.status !== 429 && res.status < 500) break;
    await new Promise((r) => setTimeout(r, 2000 * (attempt + 1)));
  }
  if (!res.ok) throw new Error(`ElevenLabs ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const raw = join(tmpdir(), `lb-eleven-${process.pid}.mp3`);
  writeFileSync(raw, Buffer.from(await res.arrayBuffer()));
  execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", raw,
    "-af", "loudnorm=I=-16:TP=-1.5:LRA=11,afade=t=in:d=0.02,areverse,afade=t=in:d=0.06,areverse",
    "-ac", "1", "-ar", "44100", "-c:a", "libmp3lame", "-b:a", "64k", out]);
}

function readEnvLocal(name) {
  const f = join(root, ".env.local");
  if (!existsSync(f)) return undefined;
  const m = readFileSync(f, "utf8").match(new RegExp(`^\\s*${name}\\s*=\\s*"?([^"\\n]+)"?`, "m"));
  return m?.[1].trim();
}
