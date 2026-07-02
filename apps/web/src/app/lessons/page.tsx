import type { Metadata } from "next";
import { LessonsList } from "@/components/lessons/lessons-list";

export const metadata: Metadata = { title: "Lessons" };

export default function LessonsPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10">
      <h1 className="mb-2 text-2xl font-semibold">Lessons</h1>
      <p className="mb-6 text-muted-foreground">
        A structured path from the home row to full Khmer text.
      </p>
      <LessonsList />
    </div>
  );
}
