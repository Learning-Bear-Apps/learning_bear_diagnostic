import type { Metadata } from "next";
import { Suspense } from "react";
import { CourseView } from "./CourseView";

export const metadata: Metadata = {
  title: "Your fractions course | Learning Bear",
  robots: { index: false, follow: false },
};

// The course view on its own: the free lessons, the locked ones and the
// checkout. Each lesson's end shows the same view.
export default function Lessons() {
  return (
    <Suspense fallback={<div className="min-h-dvh" />}>
      <CourseView />
    </Suspense>
  );
}
