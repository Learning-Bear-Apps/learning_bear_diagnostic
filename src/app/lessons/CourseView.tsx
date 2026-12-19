"use client";

import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { rememberedVariant } from "@/lib/price";

// Progress and price live on the phone, so the course is drawn there only.
const Course = dynamic(() => import("@/lessons/Course").then((m) => m.Course), {
  ssr: false,
  loading: () => <div className="min-h-dvh" />,
});

const OK = /^[\w-]{1,40}$/;

export function CourseView() {
  const sp = useSearchParams();
  const v = sp.get("v");
  const [variant] = useState(() => {
    if (typeof window === "undefined") return v && OK.test(v) ? v : "test-lesson";
    const got = rememberedVariant(v && OK.test(v) ? v : null);
    return got && OK.test(got) ? got : "test-lesson";
  });
  return <Course variant={variant} />;
}
