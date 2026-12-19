#!/usr/bin/env node
// Split one long voice recording of a lesson into one clip per line.
//
//   node scripts/split-recording.mjs <recording> [lesson id] [--only 1.1,2.1,...]
//
// --only: the recording has just these lines (a re-record of a few). Only
// their clips are replaced; every other clip is kept.
//
// Read the lines in order from the recording sheet (docs/lessons/), saying
// each label before its line ("two point one ... Here's a roti ..."). Labels
// are ignored: each line is found by its words, using Whisper on this Mac (the
// audio never leaves it). If a line goes wrong, pause and say it again: the
// last take before the next line wins.
//
// Writes public/lessons/<lesson id>/<clip id>.mp3, lists them in
// src/lessons/lines/<lesson id>.recorded.json (lines without a clip keep the
// computer voice) and prints a report of what it heard for each line.
//
// Needs ffmpeg and whisper-cli (Homebrew: ffmpeg, whisper-cpp) and the model
// ~/.cache/whisper/ggml-large-v3-turbo-q5_0.bin.
//
// The clips are cut from a cleaned-up copy of the recording: clipped peaks
// repaired, rumble cut, and the room's own noise (fan, AC, traffic) learned
// from the longest pause and removed everywhere, under the voice too, with a
// gentle gate between words. Each clip is then set to -16 LUFS. Pausing for a
// few seconds before the first line gives it a clean sample of the room.

import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { tmpdir, homedir } from "node:os";
import { join, resolve } from "node:path";

const argv = process.argv.slice(2);
const onlyAt = argv.indexOf("--only");
const only = onlyAt >= 0 ? argv.splice(onlyAt, 2)[1]?.split(",").filter(Boolean) : undefined;
const [input, lessonId = "fractions-above-1"] = argv;
if (!input || !existsSync(input)) {
  console.error("usage: node scripts/split-recording.mjs <recording> [lesson id]");
  process.exit(1);
}
const root = resolve(import.meta.dirname, "..");
const allLines = JSON.parse(readFileSync(join(root, "src/lessons/lines", `${lessonId}.json`), "utf8"));
const unknown = (only ?? []).filter((id) => !(id in allLines));
if (unknown.length) {
  console.error(`Not lines of ${lessonId}: ${unknown.join(", ")}`);
  process.exit(1);
}
const lines = only ? Object.fromEntries(Object.entries(allLines).filter(([id]) => only.includes(id))) : allLines;
const outDir = join(root, "public/lessons", lessonId);
const model = process.env.WHISPER_MODEL ?? join(homedir(), ".cache/whisper/ggml-large-v3-turbo-q5_0.bin");
const tmp = mkdtempSync(join(tmpdir(), "lb-split-"));
const run = (cmd, args) => execFileSync(cmd, args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], maxBuffer: 1 << 28 });

// 1. Cut the recording into pieces of speech at every pause. Labels and
// lines then fall into separate pieces, and the cuts land in the pauses.
const wav = join(tmp, "in.wav");
run("ffmpeg", ["-hide_banner", "-y", "-i", input, "-ac", "1", "-ar", "16000", wav]);
const total = Number(run("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", wav]));
const sdLog = spawnSync("ffmpeg", ["-hide_banner", "-i", wav, "-af", "silencedetect=n=-38dB:d=0.3", "-f", "null", "-"], { encoding: "utf8" }).stderr;
const pieces = [];
let speechFrom = 0;
for (const m of sdLog.matchAll(/silence_(start|end): ([\d.]+)/g)) {
  const t = Number(m[2]);
  if (m[1] === "start") { if (t - speechFrom > 0.15) pieces.push([speechFrom, t]); }
  else speechFrom = t;
}
if (total - speechFrom > 0.15) pieces.push([speechFrom, total]);

// 1b. Clean up the recording. The noise is learned from the longest pause
// (at most 10 s of it, a little in from each end so no breath gets in).
let quiet = [0, 0];
for (let k = 0; k <= pieces.length; k++) {
  const a = k === 0 ? 0 : pieces[k - 1][1];
  const b = k === pieces.length ? total : pieces[k][0];
  if (b - a > quiet[1] - quiet[0]) quiet = [a, b];
}
const qFrom = quiet[0] + 0.15;
const qTo = Math.min(quiet[1] - 0.15, qFrom + 10);
if (qTo - qFrom < 0.5) console.warn("No pause of a second or more: noise removal will be weak.");
const clean = join(tmp, "clean.wav");
run("ffmpeg", ["-hide_banner", "-y", "-i", input, "-ac", "1", "-ar", "48000", "-af", [
  "adeclip=w=55:o=75:a=8:t=10",
  "highpass=f=80",
  `asendcmd=c='${qFrom.toFixed(2)} afftdn sn start; ${qTo.toFixed(2)} afftdn sn stop'`,
  "afftdn=nr=24:nf=-62:tn=0",
  "agate=threshold=0.01:ratio=3:range=0.25:attack=5:release=150",
].join(","), clean]);
console.log(`Room noise learned from ${qFrom.toFixed(1)}s–${qTo.toFixed(1)}s.`);

// 2. Transcribe each piece (one Whisper run for all of them). The transcript
// is kept, by the file's size and date, so a re-run is quick.
const st = statSync(input);
const cache = join(tmpdir(), `lb-split3-${createHash("sha1").update(`${resolve(input)}:${st.size}:${st.mtimeMs}`).digest("hex").slice(0, 12)}.json`);
if (!existsSync(cache)) {
  console.log(`Transcribing ${pieces.length} pieces (a few minutes)...`);
  const files = pieces.map(([a, b], k) => {
    const f = join(tmp, `p${String(k).padStart(4, "0")}.wav`);
    run("ffmpeg", ["-hide_banner", "-y", "-i", wav, "-ss", String(Math.max(a - 0.05, 0)), "-to", String(b + 0.05), f]);
    return f;
  });
  run("whisper-cli", ["-m", model, "-l", "en", "-ml", "1", "-sow", "-oj", "-np", ...files.flatMap((f) => ["-f", f])]);
  const heard = files.map((f) => JSON.parse(readFileSync(`${f}.json`, "utf8")).transcription
    .map((w) => ({ raw: w.text.trim(), from: w.offsets.from / 1000, to: w.offsets.to / 1000 })));
  writeFileSync(cache, JSON.stringify({ pieces, heard }));
}
const { heard } = JSON.parse(readFileSync(cache, "utf8"));
// One list of words, each knowing its piece and whether it opens or closes it.
const words = heard.flatMap((ws, p) => {
  const list = ws.flatMap((w) => norm(w.raw).map((n) => ({ n, p, from: pieces[p][0] + w.from, to: pieces[p][0] + w.to })));
  if (list.length) { list[0].opens = true; list[list.length - 1].closes = true; }
  return list;
});

// 3. Match each line, in order. Each is looked for just ahead of the last
// one found, so a line that isn't found doesn't throw the rest off.
const ids = Object.keys(lines);
const target = Object.fromEntries(ids.map((id) => [id, norm(lines[id])]));
const ahead = (from, n) => Math.min(words.length, from + 3 * n + 60);
const found = {};
let cursor = 0;
for (let i = 0; i < ids.length; i++) {
  const id = ids[i];
  const first = findMatch(target[id], cursor, ahead(cursor, target[id].length));
  if (!first) {
    console.log(`MISSING ${id}: "${lines[id]}"\n   heard around there: ${words.slice(cursor, cursor + target[id].length + 12).map((w) => w.n).join(" ")}`);
    continue;
  }
  // A retake: the same line again before the next line starts.
  let best = first;
  const nextId = ids[i + 1];
  const next = nextId && findMatch(target[nextId], first.end, ahead(first.end, target[nextId].length + 40));
  const nextStart = next ? next.start : ahead(first.end, 40);
  for (let k = first.end; k < nextStart;) {
    const again = findMatch(target[id], k, nextStart);
    if (!again) break;
    best = again;
    k = again.end;
  }
  // Whisper may mishear a first or last word ("save in" for "seven"): keep a
  // stray word or two at the edge of the same piece of speech.
  const t = target[id];
  if (words[best.start].n !== t[0] && best.start > 0 && words[best.start - 1].p === words[best.start].p) best = { ...best, start: best.start - 1 };
  const rest = words.slice(best.end).findIndex((w) => w.p !== words[best.end - 1].p);
  if (words[best.end - 1].n !== t[t.length - 1] && rest > 0 && rest <= 2) best = { ...best, end: best.end + rest };
  found[id] = best;
  cursor = best.end;
}

// 4. Cut, clean up and save.
mkdirSync(outDir, { recursive: true });
if (!only) for (const f of readdirSync(outDir)) if (f.endsWith(".mp3")) rmSync(join(outDir, f));
const report = [];
for (const [id, m] of Object.entries(found)) {
  // Cut at the pauses around the line's pieces; if the line shares a piece
  // with something else (no pause after a label), cut at the word instead.
  const w0 = words[m.start];
  const w1 = words[m.end - 1];
  const start = Math.max((w0.opens ? pieces[w0.p][0] : w0.from) - 0.08, 0);
  const end = Math.min((w1.closes ? pieces[w1.p][1] : w1.to) + 0.15, total);
  run("ffmpeg", ["-hide_banner", "-y", "-ss", start.toFixed(3), "-to", end.toFixed(3), "-i", clean,
    "-af", "highpass=f=80,loudnorm=I=-16:TP=-1.5:LRA=11,afade=t=in:d=0.02,areverse,afade=t=in:d=0.06,areverse",
    "-ac", "1", "-ar", "44100", "-c:a", "libmp3lame", "-b:a", "64k", join(outDir, `${id}.mp3`)]);
  report.push(`${id.padEnd(11)} ${start.toFixed(1).padStart(6)}s–${end.toFixed(1).padStart(6)}s  ${Math.round(m.score * 100)}%  heard: ${words.slice(m.start, m.end).map((w) => w.n).join(" ")}`);
}
const listFile = join(root, "src/lessons/lines", `${lessonId}.recorded.json`);
const kept = only && existsSync(listFile) ? JSON.parse(readFileSync(listFile, "utf8")) : [];
const recorded = new Set([...kept, ...Object.keys(found)]);
writeFileSync(listFile, JSON.stringify(Object.keys(allLines).filter((id) => recorded.has(id)), null, 2) + "\n");
rmSync(tmp, { recursive: true, force: true });
console.log(report.join("\n"));
console.log(`\n${Object.keys(found).length} of ${ids.length} lines cut into ${outDir}`);

// ---- helpers -----------------------------------------------------------------

function norm(text) {
  const nums = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
  return text.toLowerCase()
    .replace(/(\d+)\s*\/\s*(\d+)/g, "$1 over $2")
    .replace(/[’']/g, "")
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .map((w) => (/^\d+$/.test(w) && nums[Number(w)] ? nums[Number(w)] : w));
}

/** The first stretch of words in [from, to) that reads as `t`, or null. */
function findMatch(t, from, to) {
  const n = t.length;
  const need = n <= 2 ? 1 : n <= 4 ? 0.66 : 0.75;
  const at = (s) => {
    let best = null;
    for (const len of [n, n - 1, n + 1, n - 2, n + 2]) {
      if (len < 1 || s + len > to) continue;
      const score = similarity(t, words.slice(s, s + len).map((w) => w.n));
      if (score >= need && (!best || score > best.score)) best = { start: s, end: s + len, score };
    }
    return best;
  };
  for (let s = from; s < to; s++) {
    // A line starts with its own first word (or second, if Whisper missed one).
    if (words[s].n !== t[0] && !(n > 2 && words[s].n === t[1])) continue;
    let best = at(s);
    if (!best) continue;
    // A slightly later start may fit better (e.g. the label ends in the same word).
    for (let k = s + 1; k <= s + 3 && k < to; k++) {
      const m = (words[k].n === t[0] || words[k].n === t[1]) && at(k);
      if (m && m.score > best.score) best = m;
    }
    return best;
  }
  return null;
}

/** Share of words in common, in order (2·LCS / total). */
function similarity(a, b) {
  const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
  return (2 * dp[a.length][b.length]) / (a.length + b.length);
}
