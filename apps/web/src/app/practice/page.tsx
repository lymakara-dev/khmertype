import type { Metadata } from "next";
import { Suspense } from "react";
import { PracticeView } from "@/components/practice/practice-view";

export const metadata: Metadata = { title: "Practice" };

export default function PracticePage() {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10">
      <h1 className="mb-6 text-2xl font-semibold">Practice</h1>
      <Suspense fallback={<p className="text-muted-foreground">Loading…</p>}>
        <PracticeView />
      </Suspense>
    </div>
  );
}
