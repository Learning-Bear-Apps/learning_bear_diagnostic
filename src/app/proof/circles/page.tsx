import type { Metadata } from "next";
import { Suspense } from "react";
import { CircleProof } from "@/proofs/CircleProof";

export const metadata: Metadata = {
  title: "Circles: prove it yourself | Learning Bear",
  description: "One Class 10 circle proof that you build step by step.",
  robots: { index: false, follow: false },
};

// Test link only: nothing on the site links here. Events are "proof_step", with ?v= (default "test-proof").
export default function CirclesProofPage() {
  return (
    <Suspense fallback={<div className="min-h-dvh" />}>
      <CircleProof />
    </Suspense>
  );
}
