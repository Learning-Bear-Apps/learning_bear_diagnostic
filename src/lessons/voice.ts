// The lesson's voice and sounds.
//
// Voice: the lesson's recorded clip of a line when there is one (English: ElevenLabs,
// Hindi: Sarvam; see docs/lessons) (public/lessons/<lesson>/<line id>.m4a,
// listed in the lesson's `recorded`), otherwise the browser's own speech as a
// stand-in. speak() always resolves, even where the browser has no speech (some
// in-app browsers): then it waits about as long as the line would take to say,
// so the lesson keeps its pace and the words stay readable in the speech bubble.
//
// Sounds are synthesised with Web Audio, so there are no sound files to load.

let ctx: AudioContext | null = null;
let current: { stop: () => void } | null = null;

/** Call from a tap (browsers only allow sound after one). */
export function unlockAudio() {
  try {
    if (!ctx) ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    if (ctx.state === "suspended") void ctx.resume();
  } catch {
    ctx = null;
  }
  // iOS speaks only if the first utterance starts inside a tap.
  try {
    const u = new SpeechSynthesisUtterance(" ");
    u.volume = 0;
    window.speechSynthesis?.speak(u);
  } catch {
    // No speech in this browser; captions carry the lesson.
  }
}

let voice: SpeechSynthesisVoice | null | undefined;
function pickVoice(): SpeechSynthesisVoice | null {
  if (voice !== undefined) return voice;
  const all = window.speechSynthesis?.getVoices() ?? [];
  if (!all.length) return null; // not loaded yet: try again next line
  const score = (v: SpeechSynthesisVoice) =>
    (v.lang === "en-IN" ? 4 : v.lang.startsWith("en") ? 2 : 0) + (/female|google|natural|neural|veena|rishi/i.test(v.name) ? 1 : 0);
  voice = [...all].sort((a, b) => score(b) - score(a))[0] ?? null;
  return voice;
}

const readingMs = (text: string) => 600 + text.split(/\s+/).length * 380;

const clips = new Map<string, Promise<AudioBuffer>>();

/** Fetch and decode a recording (once); call ahead of time to avoid a gap. */
export function loadClip(url: string): Promise<AudioBuffer> {
  if (!ctx) return Promise.reject(new Error("no audio"));
  let p = clips.get(url);
  if (!p) {
    const c = ctx;
    p = fetch(url).then((r) => {
      if (!r.ok) throw new Error(`clip ${r.status}`);
      return r.arrayBuffer();
    }).then((b) => c.decodeAudioData(b));
    p.catch(() => clips.delete(url));
    clips.set(url, p);
  }
  return p;
}

export function stopVoice() {
  current?.stop();
  current = null;
}

/** Say a line. Resolves when it has been said (or stopped). */
export function speak(text: string, audioUrl?: string): Promise<void> {
  stopVoice();
  return new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      clearTimeout(guard);
      resolve();
    };
    // Never hang the lesson on a voice that doesn't report its end.
    const guard = setTimeout(finish, readingMs(text) + 4000);

    if (audioUrl && ctx) {
      // Through Web Audio, which the Start tap unlocked (iOS blocks <audio>
      // that doesn't start from a tap).
      let stopped = false;
      current = { stop: () => { stopped = true; finish(); } };
      loadClip(audioUrl).then((buf) => {
        if (stopped || done || !ctx) return;
        clearTimeout(guard);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(ctx.destination);
        src.onended = finish;
        current = { stop: () => { try { src.stop(); } catch { /* already ended */ } finish(); } };
        src.start();
      }).catch(() => { if (!stopped && !done) sayWithBrowser(text, finish); });
      return;
    }
    sayWithBrowser(text, finish);
  });

  function sayWithBrowser(t: string, done: () => void) {
    const synth = typeof window !== "undefined" ? window.speechSynthesis : undefined;
    // Some browsers report a line as said the moment it starts, without saying
    // it. Then wait as long as reading it takes, so the lesson doesn't race.
    const startedAt = performance.now();
    let stopped = false;
    const finish = () => {
      const early = readingMs(t) * 0.4 - (performance.now() - startedAt);
      if (!stopped && early > 0) {
        const timer = setTimeout(done, readingMs(t) - (performance.now() - startedAt));
        current = { stop: () => { clearTimeout(timer); done(); } };
      } else done();
    };
    if (!synth) {
      const timer = setTimeout(done, readingMs(t));
      current = { stop: () => { clearTimeout(timer); done(); } };
      return;
    }
    if (synth.speaking || synth.pending) synth.cancel();
    const u = new SpeechSynthesisUtterance(t);
    const v = pickVoice();
    if (v) { u.voice = v; u.lang = v.lang; } else { u.lang = "en-IN"; }
    u.rate = 0.92;
    u.pitch = 1.05;
    u.onend = finish;
    u.onerror = finish;
    current = { stop: () => { stopped = true; synth.cancel(); done(); } };
    synth.speak(u);
  }
}

// ---- sounds ---------------------------------------------------------------

function tone(freq: number, start: number, dur: number, type: OscillatorType = "sine", gain = 0.18) {
  if (!ctx) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, ctx.currentTime + start);
  g.gain.setValueAtTime(0, ctx.currentTime + start);
  g.gain.linearRampToValueAtTime(gain, ctx.currentTime + start + 0.01);
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + dur);
  o.connect(g).connect(ctx.destination);
  o.start(ctx.currentTime + start);
  o.stop(ctx.currentTime + start + dur + 0.05);
}

function noise(start: number, dur: number, from: number, to: number, gain = 0.35) {
  if (!ctx) return;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = "bandpass";
  f.frequency.setValueAtTime(from, ctx.currentTime + start);
  f.frequency.linearRampToValueAtTime(to, ctx.currentTime + start + dur);
  const g = ctx.createGain();
  g.gain.value = gain;
  src.connect(f).connect(g).connect(ctx.destination);
  src.start(ctx.currentTime + start);
}

export type Sound = "crunch" | "munch" | "click" | "chime" | "pop" | "nope" | "cheer";

export function play(sound: Sound) {
  if (!ctx) return;
  switch (sound) {
    case "crunch": noise(0, 0.12, 2500, 900); noise(0.06, 0.14, 1800, 600); break;
    case "munch": noise(0, 0.09, 900, 500, 0.5); noise(0.13, 0.09, 800, 400, 0.5); break;
    case "click": tone(1200, 0, 0.06, "triangle", 0.12); break;
    case "pop": tone(660, 0, 0.08, "triangle", 0.14); tone(990, 0.04, 0.08, "triangle", 0.1); break;
    case "chime": tone(880, 0, 0.35); tone(1320, 0.09, 0.45); break;
    case "nope": tone(260, 0, 0.18, "triangle", 0.12); break;
    case "cheer": [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.4, "triangle", 0.12)); break;
  }
}
