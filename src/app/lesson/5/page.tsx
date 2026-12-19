import type { Metadata } from "next";
import { Suspense } from "react";
import { LessonView } from "../LessonView";

export const metadata: Metadata = {
  title: "Lesson 5: Comparing fractions | Learning Bear",
  robots: { index: false, follow: false },
};

// Test link only: nothing on the site links here yet (stage 0 of
// docs/free-lessons-plan.md). Events carry ?v=, default "test-lesson".
export default function Lesson5() {
  return (
    <Suspense fallback={<div className="min-h-dvh" />}>
      <LessonView n={5} />
    </Suspense>
  );
}
