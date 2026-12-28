"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { loadClip, speak, stopVoice, unlockAudio } from "@/lessons/voice";
import recorded from "@/lessons/lines/proof-tangents.recorded.json";
import { clipId, spoken } from "./say";
import type { Beat, Mark } from "./tangents";

const clips = new Set<string>(recorded);
const clipFor = (text: string) => (clips.has(clipId(text)) ? `/lessons/proof-tangents/${clipId(text)}.mp3` : undefined);

/** Says beats one after another and blinks what each one is about at the same moment. */
export function useNarrator() {
  const [look, setLook] = useState<Mark[]>([]);
  const [muted, setMuted] = useState(false);
  const quiet = useRef(false);
  const run = useRef(0);
  const unlocked = useRef(false);

  useEffect(() => () => { run.current++; stopVoice(); }, []);

  /** Call from a tap: browsers allow sound only after one. */
  const unlock = useCallback(() => {
    if (unlocked.current) return;
    unlocked.current = true;
    unlockAudio();
  }, []);

  /** `stay`: keep everything blinking at the end (hints), instead of clearing it. */
  const tell = useCallback(async (beats: Beat[], stay = false) => {
    const me = ++run.current;
    stopVoice();
    for (const b of beats) {
      setLook(b.show ?? []);
      if (quiet.current) await new Promise((r) => setTimeout(r, 900 + b.say.split(" ").length * 280));
      else await speak(spoken(b.say), clipFor(b.say));
      if (run.current !== me) return;
    }
    if (stay) { setLook([...new Set(beats.flatMap((b) => b.show ?? []))]); return; }
    await new Promise((r) => setTimeout(r, 1500));
    if (run.current === me) setLook([]);
  }, []);

  const toggle = useCallback(() => {
    quiet.current = !quiet.current;
    setMuted(quiet.current);
    if (quiet.current) stopVoice();
    return quiet.current;
  }, []);

  /** Fetch clips early so the voice starts with the blink. */
  const ready = useCallback((beats: Beat[]) => {
    for (const b of beats) { const url = clipFor(b.say); if (url) loadClip(url).catch(() => {}); }
  }, []);

  return { look, tell, muted, toggle, unlock, ready };
}
export type Narrator = ReturnType<typeof useNarrator>;
