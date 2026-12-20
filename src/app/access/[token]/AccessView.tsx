"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { hasAccess, saveToken, savedToken } from "@/lessons/access";
import { track } from "@/lib/track";

export function AccessView({ token }: { token: string }) {
  const router = useRouter();
  const [state, setState] = useState<"checking" | "bad">("checking");
  useEffect(() => {
    const before = savedToken();
    saveToken(token);
    void hasAccess().then((a) => {
      track("access_opened", { ok: a });
      if (a === "no") {
        // Don't let a bad link replace a good token already on this phone.
        if (before && before !== token) saveToken(before);
        setState("bad");
      } else router.replace("/lessons");
    });
  }, [token, router]);

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col items-center justify-center px-5 text-center">
      {state === "checking" ? (
        <p className="text-lg text-[var(--lb-muted)]">Opening your lessons…</p>
      ) : (
        <>
          <h1 className="text-2xl font-extrabold">This link doesn&apos;t open the lessons</h1>
          <p className="mt-3 text-lg text-[var(--lb-muted)]">
            Please check you opened the whole link from the email. If it still doesn&apos;t work, reply to that email and we&apos;ll sort it out.
          </p>
        </>
      )}
    </main>
  );
}
