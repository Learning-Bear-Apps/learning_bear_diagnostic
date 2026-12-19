"use client";

import { useSearchParams } from "next/navigation";
import { LessonPlayer } from "@/lessons/LessonPlayer";
import { lessons } from "@/lessons";

export function LessonView({ n }: { n: number }) {
  const sp = useSearchParams();
  const v = sp.get("v");
  const variant = v && /^[\w-]{1,40}$/.test(v) ? v : "test-lesson";
  // ?at=7.1 starts at a step, for testing (test variants only).
  const at = variant.startsWith("test-") ? sp.get("at") ?? undefined : undefined;
  return <LessonPlayer lesson={lessons[n]} variant={variant} startAt={at} voiceParam={sp.get("voice") ?? undefined} />;
}
