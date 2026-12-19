"use client";

import { useSearchParams } from "next/navigation";
import { LessonPlayer } from "@/lessons/LessonPlayer";
import { lesson1 } from "@/lessons/lesson1";

export function LessonView() {
  const sp = useSearchParams();
  const v = sp.get("v");
  const variant = v && /^[\w-]{1,40}$/.test(v) ? v : "test-lesson";
  // ?at=7.1 starts at a step, for testing (test variants only).
  const at = variant.startsWith("test-") ? sp.get("at") ?? undefined : undefined;
  return <LessonPlayer lesson={lesson1} variant={variant} startAt={at} voiceParam={sp.get("voice") ?? undefined} />;
}
