"use client";

// Plays a lesson: Siva's voice leads each step, the child does what it asks,
// and a hand shows every gesture first (and again if the child is stuck).
// See docs/lessons/lesson-1-fractions-above-1.md, "Rules for every lesson".

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { track } from "@/lib/track";
import type { Lesson, Memory, StepApi } from "./types";
import { loadClip, play, speak, stopVoice, unlockAudio } from "./voice";

const STUCK_MS = 6000;
const MAX_HINTS = 3;

export type VoiceLang = "en" | "hi";
const VOICE_KEY = "lb_voice";

export function LessonPlayer({ lesson, variant, startAt, voiceParam }: { lesson: Lesson; variant: string; startAt?: string; voiceParam?: string }) {
  const router = useRouter();
  // The voice's language (the words on screen stay English). Offered once the
  // lesson has Hindi clips; remembered on this phone.
  const hasHindi = lesson.hindi.length > 0;
  const [voiceLang, setVoiceLang] = useState<VoiceLang>(() => {
    if (!hasHindi) return "en";
    if (voiceParam === "hi" || voiceParam === "en") return voiceParam;
    try { return localStorage.getItem(VOICE_KEY) === "hi" ? "hi" : "en"; } catch { return "en"; }
  });
  const [phase, setPhase] = useState<"start" | "steps" | "handback" | "parent" | "end">("start");
  const [index, setIndex] = useState(() => Math.max(0, lesson.steps.findIndex((s) => s.id === startAt)));
  const [speaking, setSpeaking] = useState(false);
  const [hintTick, setHintTick] = useState(0);
  const [memory, setMemory] = useState<Memory>({});
  const memoryRef = useRef<Memory>({});
  const startedAt = useRef(0);
  const lineDone = useRef(false);
  const stepDone = useRef(false);
  const stuckTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const hints = useRef(0);

  const step = lesson.steps[index];
  const base = useMemo(() => ({ lesson: lesson.id, variant, voice: voiceLang }), [lesson.id, variant, voiceLang]);
  const lineOf = useCallback((i: number, m: Memory) => {
    const s = lesson.steps[i];
    return typeof s.say === "function" ? s.say(m) : s.say;
  }, [lesson.steps]);
  const armRef = useRef<() => void>(() => {});
  // Siva's recording of a line, found by its words, when there is one.
  const clipByText = useMemo(() => new Map(Object.entries(lesson.lines).map(([id, t]) => [t, id])), [lesson.lines]);
  const audioFor = useCallback((text: string) => {
    const id = clipByText.get(text);
    if (!id) return undefined;
    if (voiceLang === "hi" && lesson.hindi.includes(id)) return `/lessons/${lesson.id}/hi/${id}.mp3`;
    return lesson.recorded.includes(id) ? `/lessons/${lesson.id}/${id}.mp3` : undefined;
  }, [clipByText, lesson.id, lesson.recorded, lesson.hindi, voiceLang]);
  const preload = useCallback((lang: VoiceLang) => {
    const urls = lang === "hi"
      ? lesson.hindi.map((id) => `/lessons/${lesson.id}/hi/${id}.mp3`)
      : lesson.recorded.map((id) => `/lessons/${lesson.id}/${id}.mp3`);
    // In order, one at a time, while the lesson runs.
    void urls.reduce<Promise<unknown>>((p, u) => p.then(() => loadClip(u).catch(() => undefined)), Promise.resolve());
  }, [lesson.id, lesson.recorded, lesson.hindi]);
  const chooseVoice = (lang: VoiceLang) => {
    if (lang === voiceLang) return;
    try { localStorage.setItem(VOICE_KEY, lang); } catch { /* private mode */ }
    if (phase !== "start") {
      track("lesson_voice_changed", { ...base, from: voiceLang, to: lang, step: phase === "steps" ? step.id : phase });
      preload(lang);
    }
    setVoiceLang(lang);
  };
  const say = useCallback((text: string) => speak(text, audioFor(text)), [audioFor]);

  const next = useCallback(() => {
    clearTimeout(stuckTimer.current);
    if (index + 1 < lesson.steps.length) { setIndex(index + 1); return; }
    const m = memoryRef.current;
    track("lesson_finished", { ...base, passed: lesson.checkItems.every((id) => m[`check:${id}`] === true), guess: m.guess });
    setPhase("handback");
    void say(lesson.lines.handback ?? "Now give the phone back to your mum or dad.");
  }, [index, lesson.steps.length, lesson.checkItems, lesson.lines, base, say]);

  // Arm the "stuck?" timer: replay the gesture and a simpler line.
  const armStuck = useCallback(() => {
    clearTimeout(stuckTimer.current);
    if (stepDone.current || hints.current >= MAX_HINTS || lesson.steps[index]?.auto) return;
    stuckTimer.current = setTimeout(() => {
      if (stepDone.current) return;
      hints.current += 1;
      track("lesson_hint_shown", { ...base, step: lesson.steps[index].id, n: hints.current });
      setHintTick((t) => t + 1);
      setSpeaking(true);
      void say(lesson.steps[index].stuck ?? lineOf(index, memoryRef.current)).then(() => { setSpeaking(false); armRef.current(); });
    }, STUCK_MS);
  }, [base, index, lesson.steps, lineOf, say]);
  useEffect(() => { armRef.current = armStuck; }, [armStuck]);

  // Each step: say the line, show the gesture, wait for the child.
  useEffect(() => {
    if (phase !== "steps") return;
    const s = lesson.steps[index];
    lineDone.current = false;
    stepDone.current = false;
    hints.current = 0;
    startedAt.current = performance.now();
    let cancelled = false;
    const t = setTimeout(() => {
      setHintTick(0);
      setSpeaking(true);
      setTimeout(() => !cancelled && setHintTick(1), 700);
      void say(lineOf(index, memoryRef.current)).then(() => {
        if (cancelled) return;
        setSpeaking(false);
        lineDone.current = true;
        if (s.auto) setTimeout(() => !cancelled && next(), 450);
        else if (stepDone.current) setTimeout(() => !cancelled && next(), 350);
        else armStuck();
      });
    }, 250);
    return () => { cancelled = true; clearTimeout(t); clearTimeout(stuckTimer.current); };
  }, [phase, index, lesson.steps, lineOf, say, next, armStuck]);

  useEffect(() => () => stopVoice(), []);

  const api: StepApi = {
    done: (props) => {
      if (stepDone.current) return;
      stepDone.current = true;
      clearTimeout(stuckTimer.current);
      track("lesson_step", { ...base, step: step.id, ms: Math.round(performance.now() - startedAt.current), hints: hints.current, ...props });
      // Let the line (or a cue) finish, then move on.
      if (lineDone.current) setTimeout(next, 650);
    },
    cue: async (text) => {
      clearTimeout(stuckTimer.current);
      setSpeaking(true);
      await say(text);
      setSpeaking(false);
      lineDone.current = true;
      if (!stepDone.current) armStuck();
    },
    sound: play,
    hintTick,
    answered: (props) => track("lesson_answered", { ...base, step: step.id, ...props }),
    memory,
    remember: (key, value) => {
      memoryRef.current = { ...memoryRef.current, [key]: value };
      setMemory(memoryRef.current);
    },
  };

  const replay = () => {
    if (phase !== "steps") return;
    clearTimeout(stuckTimer.current);
    setSpeaking(true);
    void say(lineOf(index, memoryRef.current)).then(() => {
      setSpeaking(false);
      lineDone.current = true;
      if (stepDone.current) setTimeout(next, 350);
      else armStuck();
    });
  };

  const onActivity = () => {
    // The child is doing something: don't nag.
    if (lineDone.current && !stepDone.current) armStuck();
  };

  if (phase === "start") {
    return (
      <Shell>
        <div className="flex flex-1 flex-col items-center justify-center text-center">
          <p className="text-sm font-black tracking-[0.12em] text-[var(--lb-teal-dark)]">LESSON {lesson.number}</p>
          <h1 className="mt-2 text-[2rem] font-extrabold leading-tight">{lesson.title}</h1>
          <div className="mt-8 flex items-center gap-3 rounded-2xl bg-white px-5 py-4 text-left shadow-[0_2px_0_var(--lb-border)]">
            <SpeakerIcon className="h-8 w-8 flex-none text-[var(--lb-teal-dark)]" />
            <p className="text-base font-bold">Turn your sound on. I&apos;ll talk you through it.</p>
          </div>
          {hasHindi && (
            <label className="mt-5 flex items-center gap-3 text-base font-bold">
              Voice
              <VoicePicker value={voiceLang} onChange={chooseVoice} />
            </label>
          )}
        </div>
        <BigButton onClick={() => {
          unlockAudio();
          // Load the recordings in order, one at a time, while the lesson runs.
          preload(voiceLang);
          track("lesson_started", base);
          setPhase("steps");
        }}>Start</BigButton>
      </Shell>
    );
  }

  if (phase === "handback") {
    return (
      <Shell>
        <div className="flex flex-1 flex-col items-center justify-center text-center">
          <h1 className="text-2xl font-extrabold">Now give the phone back to your mum or dad</h1>
          <p className="mt-3 text-lg text-[var(--lb-muted)]">They can see what you learned.</p>
        </div>
        <BigButton onClick={() => setPhase("parent")}>I&apos;m the parent</BigButton>
      </Shell>
    );
  }

  if (phase === "parent" || phase === "end") {
    return <ParentView lesson={lesson} memory={memory} done={phase === "end"} onRated={(v) => {
      track("parent_rated", { ...base, enjoyed: v });
      setPhase("end");
    }} onNext={() => {
      if (!lesson.next) return;
      track("lesson_next_clicked", { ...base, next: lesson.next.number });
      router.push(`/lesson/${lesson.next.number}?v=${encodeURIComponent(variant)}`);
    }} />;
  }

  const View = step.View;
  return (
    <Shell>
      <div className="flex items-center gap-3">
        <button aria-label="Leave the lesson" onClick={() => { if (confirm("Leave the lesson?")) { stopVoice(); router.push("/"); } }}
          className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-[#e6efed]">
          <svg width="16" height="16" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 3l12 12M15 3L3 15" stroke="#2f5f59" strokeWidth="2.6" strokeLinecap="round" /></svg>
        </button>
        <div className="flex flex-1 gap-1" role="progressbar" aria-valuemin={0} aria-valuemax={lesson.sections} aria-valuenow={step.section} aria-label="Lesson progress">
          {Array.from({ length: lesson.sections }, (_, i) => (
            <div key={i} className={`h-2.5 flex-1 rounded-full transition-colors duration-500 ${i < step.section ? "bg-[var(--lb-teal)]" : "bg-[var(--lb-border)]"}`} />
          ))}
        </div>
        {hasHindi && <VoicePicker value={voiceLang} onChange={chooseVoice} compact />}
        {typeof memory.guess === "string" && (
          <span className="flex h-9 flex-none items-center rounded-full border-2 border-[var(--lb-border)] bg-white px-3 text-[13px] font-extrabold text-[#4d605c]">Guess: {memory.guess}</span>
        )}
      </div>

      <div className="mt-5 flex items-start gap-3">
        <button onClick={replay} aria-label="Hear it again"
          className={`relative flex h-13 w-13 flex-none items-center justify-center rounded-full bg-[var(--lb-teal)] ${speaking ? "lb-speaking" : ""}`}>
          <SpeakerIcon className="h-7 w-7 text-white" />
          <span className="absolute -right-1 -bottom-1 flex h-6 w-6 items-center justify-center rounded-full bg-white shadow">
            <svg width="13" height="13" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 9a6 6 0 1 0 2-4.5M3 2v3.5h3.5" stroke="#00695f" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </span>
        </button>
        <p key={step.id} aria-live="polite" className="lb-fade flex-1 rounded-[4px_20px_20px_20px] bg-white px-4 py-3 text-[18px] font-extrabold leading-snug shadow-[0_2px_0_var(--lb-border)]">
          {lineOf(index, memory)}
        </p>
      </div>

      <div className="mt-3 flex flex-1 flex-col" onPointerDownCapture={onActivity}>
        <View key={step.id} api={api} />
      </div>
    </Shell>
  );
}

function ParentView({ lesson, memory, done, onRated, onNext }: {
  lesson: Lesson; memory: Memory; done: boolean; onRated: (v: "yes" | "no") => void; onNext: () => void;
}) {
  const checks = lesson.checkItems.map((id) => memory[`check:${id}`] === true);
  const passed = checks.every(Boolean);
  return (
    <Shell>
      <p className="text-sm font-black tracking-[0.12em] text-[var(--lb-teal-dark)]">LESSON {lesson.number} · FOR THE PARENT</p>
      <h1 className="mt-2 text-2xl font-extrabold">{passed ? "Your child got it." : "A good start."}</h1>
      <div className="mt-5 space-y-3">
        <div className="rounded-2xl bg-white p-4 shadow-[0_2px_0_var(--lb-border)]">
          <p className="text-xs font-black tracking-[0.1em] text-[var(--lb-muted)]">BEFORE THE LESSON</p>
          <p className="mt-1 text-base font-bold">{lesson.parent.before}</p>
          <p className="mt-1 text-base">Your child said: <b>{String(memory.guess ?? "–")}</b>{memory.guess === lesson.parent.rightGuess ? " ✓" : ""}</p>
        </div>
        <div className="rounded-2xl bg-white p-4 shadow-[0_2px_0_var(--lb-border)]">
          <p className="text-xs font-black tracking-[0.1em] text-[var(--lb-muted)]">AFTER THE LESSON, WITH NO HELP</p>
          {lesson.checkItems.map((id, k) => (
            <p key={id} className="mt-1 text-base">{lesson.parent.after[k]} Said <b>{String(memory[`said:${id}`] ?? "–")}</b> {checks[k] ? "✓" : "✗"}</p>
          ))}
        </div>
        <p className="text-base text-[var(--lb-muted)]">
          {passed
            ? lesson.parent.gotIt
            : "Not there yet. This idea usually takes a few short sessions."}
        </p>
      </div>
      <div className="mt-auto pt-6">
        {done ? (
          lesson.next ? (
            <>
              <p className="mb-3 text-center text-base font-bold">Thank you! Ready for the next one?</p>
              <BigButton onClick={onNext}>Start lesson {lesson.next.number}: {lesson.next.title}</BigButton>
            </>
          ) : (
            <p className="rounded-2xl bg-[var(--lb-teal-soft)] p-4 text-center text-base font-bold">Thank you! The next lesson is coming soon.</p>
          )
        ) : (
          <>
            <p className="mb-3 text-center text-lg font-extrabold">Did your child enjoy this?</p>
            <div className="grid grid-cols-2 gap-3">
              <BigButton onClick={() => onRated("yes")}>Yes</BigButton>
              <BigButton kind="ghost" onClick={() => onRated("no")}>Not really</BigButton>
            </div>
          </>
        )}
      </div>
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pt-5 pb-[max(20px,env(safe-area-inset-bottom))] select-none">{children}</main>;
}

export function BigButton({ children, onClick, kind = "primary" }: { children: React.ReactNode; onClick: () => void; kind?: "primary" | "ghost" }) {
  const look = kind === "primary"
    ? "bg-[var(--lb-teal-dark)] text-white shadow-[0_6px_0_#00695f] active:translate-y-[3px] active:shadow-none"
    : "border-2 border-[var(--lb-border)] bg-white text-[var(--lb-teal-dark)]";
  return <button onClick={onClick} className={`w-full rounded-2xl px-5 py-4 text-lg font-bold transition ${look}`}>{children}</button>;
}

function SpeakerIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 26 26" aria-hidden="true">
      <path d="M4 10h4l6-5v16l-6-5H4z" fill="currentColor" />
      <path d="M18 9c1.5 1.2 1.5 6.8 0 8M21 6c3 2.5 3 11.5 0 14" stroke="currentColor" strokeWidth="2.2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function VoicePicker({ value, onChange, compact }: { value: VoiceLang; onChange: (v: VoiceLang) => void; compact?: boolean }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value as VoiceLang)} aria-label="Voice language"
      className={`flex-none rounded-full border-2 border-[var(--lb-border)] bg-white font-extrabold text-[#2f5f59] ${compact ? "h-9 px-2 text-[13px]" : "h-12 px-4 text-base"}`}>
      <option value="en">{compact ? "EN" : "English"}</option>
      <option value="hi">{compact ? "हिंदी" : "हिंदी (Hindi)"}</option>
    </select>
  );
}
