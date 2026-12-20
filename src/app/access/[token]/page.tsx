import type { Metadata } from "next";
import { Suspense } from "react";
import { AccessView } from "./AccessView";

export const metadata: Metadata = {
  title: "Your lessons | Learning Bear",
  robots: { index: false, follow: false },
};

// The emailed link: stores the access token on this phone, then opens the course.
export default function Access({ params }: { params: Promise<{ token: string }> }) {
  return (
    <Suspense fallback={<div className="min-h-dvh" />}>
      <Token params={params} />
    </Suspense>
  );
}

async function Token({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <AccessView token={token} />;
}
