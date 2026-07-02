"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useLessons } from "@/lib/queries";

export function LessonsList() {
  const lessons = useLessons();

  if (lessons.isLoading) {
    return <p className="py-24 text-center text-muted-foreground">Loading lessons…</p>;
  }
  if (lessons.isError) {
    return (
      <p className="py-24 text-center text-muted-foreground">
        Could not load lessons. Is the API running?
      </p>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {(lessons.data?.data ?? []).map((lesson) => (
        <Link key={lesson.slug} href={`/practice?lesson=${lesson.slug}`} className="group">
          <Card className="h-full transition-shadow group-hover:shadow-md">
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <Badge variant="secondary">{lesson.category.replaceAll("_", " ")}</Badge>
                <span className="text-xs text-muted-foreground">#{lesson.order}</span>
              </div>
              <CardTitle className="text-lg">{lesson.title}</CardTitle>
              <CardDescription className="font-khmer" lang="km">
                {lesson.titleKm}
              </CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              {lesson.description}
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  );
}
