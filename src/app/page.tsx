import { Suspense } from "react";
import { Flow } from "@/components/Flow";

// The whole check runs in the browser. The page itself is prerendered and served
// from the CDN; only the price (read from the URL) waits for the browser, inside
// the Suspense boundary.
export default function Home() {
  return (
    <Suspense fallback={<div className="min-h-dvh" />}>
      <Flow />
    </Suspense>
  );
}
