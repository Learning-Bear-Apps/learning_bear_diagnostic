"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { PracticeSheet } from "@/components/PracticeSheet";
import { track } from "@/lib/track";

export function PracticeView() {
  const sp = useSearchParams();
  const codes = (sp.get("c") ?? "").split(",").filter((c) => /^FR\.[A-Z_]+$/.test(c)).slice(0, 7);

  useEffect(() => {
    track("practice_opened", { found: codes, from: "link" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main className="mx-auto w-full max-w-md px-5 pt-6 pb-12">
      <p className="text-base font-extrabold tracking-wide text-[var(--lb-teal-dark)]">Learning Bear</p>
      <h1 className="mt-4 text-2xl font-extrabold">Your free fractions practice sheet</h1>
      <p className="mt-1 text-[var(--lb-muted)]">
        About 10 minutes each. Do one a day. Let your child explain, and ask &quot;how do you know?&quot; more than you tell.
      </p>
      <div className="mt-6"><PracticeSheet codes={codes} /></div>
      <p className="mt-8 text-center text-sm text-[var(--lb-muted)]">
        <Link href="/" className="underline">Take the free check</Link> · <Link href="/privacy" className="underline">Privacy</Link>
      </p>
    </main>
  );
}
