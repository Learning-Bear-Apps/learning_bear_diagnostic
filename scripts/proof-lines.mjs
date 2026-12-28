#!/usr/bin/env node
// Lists every line the circle proof can say, by playing every possible state, and writes them to
// src/lessons/lines/proof-tangents.json. Also checks the hints. Then voice them with
//   node scripts/tts-elevenlabs.mjs proof-tangents
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import * as t from "../src/proofs/tangents.ts";
import { clipId, spoken } from "../src/proofs/say.ts";

const said = new Set(Object.values(t.SAY));
const queue = [new Set()], seen = new Set([""]);
let moves = 0;
while (queue.length) {
  const have = queue.pop();
  const end = t.endingFor(have), next = t.nextFact(have);
  if (end) {
    [...t.endingBeats(end), t.endingHint(end)].forEach((b) => said.add(b.say));
    for (const id of have) if (id !== end.from) said.add(t.whyNot(end, id));
    continue; // tools are gone once the proof can be finished
  }
  if (!next) throw new Error(`no hint for ${[...have]}`);
  const m = t.tryMove(have, t.MOVE[next].tool, t.MOVE[next].place);
  if (!m.ok || m.add !== next) throw new Error(`hint for ${next} does nothing`);
  [...t.SHOW[next].map((b) => b.say), t.TELL[next]].forEach((x) => said.add(x));
  for (const tool of t.TOOLS) for (const place of tool.places) {
    moves++;
    const r = t.tryMove(have, tool.id, place.id);
    if (!r.ok) { if (r.kind !== "again") said.add(r.say); continue; } // used places are switched off
    const now = new Set([...have, r.add]);
    if (!t.endingFor(now)) said.add(t.afterLine(r.add, now));
    const k = [...now].sort().join();
    if (!seen.has(k)) { seen.add(k); queue.push(now); }
  }
}
const lines = Object.fromEntries([...said].map((x) => [clipId(x), spoken(x)]));
if (Object.keys(lines).length !== said.size) throw new Error("two lines share a clip name");
const dir = new URL("../src/lessons/lines/", import.meta.url);
writeFileSync(new URL("proof-tangents.json", dir), JSON.stringify(lines, null, 2) + "\n");
const rec = new URL("proof-tangents.recorded.json", dir);
if (!existsSync(rec)) writeFileSync(rec, "[]\n");
const have = new Set(JSON.parse(readFileSync(rec, "utf8")));
const missing = Object.keys(lines).filter((id) => !have.has(id));
console.log(`${seen.size} states, ${moves} moves, ${said.size} lines, ${[...said].join("").length} characters, ${missing.length} not voiced`);
