"use client";

import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { LessonPlayer } from "@/lessons/LessonPlayer";
import { rememberedVariant } from "@/lib/price";
import { lessons } from "@/lessons";
import { hasAccess } from "@/lessons/access";
import { track } from "@/lib/track";

// The course reads the phone's price and progress, so it's drawn there only.
const Course = dynamic(() => import("@/lessons/Course").then((m) => m.Course), { ssr: false });

const OK = /^[\w-]{1,40}$/;

export function LessonView({ n }: { n: number }) {
  const sp = useSearchParams();
  const v = sp.get("v");
  // Saved on the phone, so someone who came straight to a lesson keeps their label (and its price) later.
  const [variant] = useState(() => {
    const fromUrl = v && OK.test(v) ? v : null;
    if (typeof window === "undefined") return fromUrl ?? "test-lesson";
    const got = rememberedVariant(fromUrl);
    return got && OK.test(got) ? got : "test-lesson";
  });
  // ?at=7.1 starts at a step, for testing (test variants only).
  const at = variant.startsWith("test-") ? sp.get("at") ?? undefined : undefined;
  // Lessons 4–10 need this phone's paid access. If the server can't be reached,
  // a phone that has a token is let in rather than locked out.
  const [gate, setGate] = useState<"checking" | "open" | "locked">(n <= 3 ? "open" : "checking");
  useEffect(() => {
    if (n <= 3) return;
    void hasAccess().then((a) => {
      setGate(a === "no" ? "locked" : "open");
      if (a === "no") track("lesson_locked", { variant, lesson: n });
    });
  }, [n, variant]);

  if (gate === "checking") return <div className="min-h-dvh" />;
  if (gate === "locked") return <Course variant={variant} locked={n} onUnlocked={() => setGate("open")} />;
  return <LessonPlayer lesson={lessons[n]} variant={variant} startAt={at} voiceParam={sp.get("voice") ?? undefined} />;
}
