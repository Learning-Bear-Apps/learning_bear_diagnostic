import type { Metadata } from "next";
import { Suspense } from "react";
import { PracticeView } from "./PracticeView";

export const metadata: Metadata = {
  title: "Free fractions practice sheet | Learning Bear",
  description: "Short at-home activities for the fraction ideas your child is mixing up.",
  robots: { index: false },
};

// Shareable copy of the practice sheet: /practice?c=FR.BIGGER_DENOM,FR.ADD_ACROSS
export default function Practice() {
  return (
    <Suspense fallback={<div className="min-h-dvh" />}>
      <PracticeView />
    </Suspense>
  );
}
