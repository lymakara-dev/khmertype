"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { SessionState } from "@khmertype/khmer-engine";
import { Keyboard } from "@/components/keyboard/keyboard";
import { ResultsCard } from "@/components/practice/results-card";
import { TypingArea } from "@/components/practice/typing-area";
import type { TypingResult } from "@/components/practice/typing-area";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLesson, useLessons, useSubmitSession } from "@/lib/queries";
import { nextInput } from "@/lib/typing";
import { useAuthStore } from "@/stores/auth-store";

const DEFAULT_SLUG = "home-row-consonants";

export function PracticeView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const slug = searchParams.get("lesson") ?? DEFAULT_SLUG;

  const lessons = useLessons();
  const lesson = useLesson(slug);
  const submitSession = useSubmitSession();
  const user = useAuthStore((state) => state.user);

  const [exerciseIndex, setExerciseIndex] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [liveState, setLiveState] = useState<SessionState | null>(null);
  const [result, setResult] = useState<TypingResult | null>(null);
  const [xpAwarded, setXpAwarded] = useState<number | null>(null);
  const [showKeyboard, setShowKeyboard] = useState(true);

  useEffect(() => {
    setExerciseIndex(0);
    setResult(null);
    setLiveState(null);
  }, [slug]);

  const exercises = lesson.data?.content.exercises ?? [];
  const exercise = exercises[exerciseIndex];
  const hasNext = exerciseIndex < exercises.length - 1;

  const handleComplete = useCallback(
    (typingResult: TypingResult) => {
      setResult(typingResult);
      setXpAwarded(null);
      if (user !== null && lesson.data !== undefined) {
        const { state, metrics } = typingResult;
        submitSession.mutate(
          {
            lessonId: lesson.data.id,
            mode: "LESSON",
            targetText: state.target,
            grossWpm: round2(metrics.grossWpm),
            netWpm: round2(metrics.netWpm),
            cpm: round2(metrics.cpm),
            accuracy: round2(metrics.accuracy),
            consistency: round2(metrics.consistency),
            durationMs: Math.round(metrics.durationMs),
            keystrokes: state.keystrokes,
            backspaces: state.backspaces,
            errorsCommitted: state.errorsCommitted,
          },
          { onSuccess: (session) => setXpAwarded(session.xpAwarded ?? null) },
        );
      }
    },
    [user, lesson.data, submitSession],
  );

  if (lesson.isLoading) {
    return <p className="py-24 text-center text-muted-foreground">Loading lesson…</p>;
  }
  if (lesson.isError || exercise === undefined) {
    return (
      <p className="py-24 text-center text-muted-foreground">
        Could not load this lesson. Is the API running?
      </p>
    );
  }

  const next = liveState !== null ? nextInput(liveState) : { char: null, backspace: false };
  const firstChar = [...exercise.text][0] ?? null;
  const nextChar = liveState === null ? firstChar : next.char;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor="lesson-select" className="text-sm text-muted-foreground">
          Lesson
        </label>
        <select
          id="lesson-select"
          value={slug}
          onChange={(event) => router.push(`/practice?lesson=${event.target.value}`)}
          className="rounded-md border bg-background px-3 py-1.5 text-sm"
        >
          {(lessons.data?.data ?? []).map((summary) => (
            <option key={summary.slug} value={summary.slug}>
              {summary.title}
            </option>
          ))}
        </select>
        <Badge variant="secondary">
          Exercise {exerciseIndex + 1} / {exercises.length}
        </Badge>
        <Button
          variant="ghost"
          size="sm"
          className="ml-auto"
          onClick={() => setShowKeyboard((visible) => !visible)}
        >
          {showKeyboard ? "Hide keyboard" : "Show keyboard"}
        </Button>
      </div>

      {result === null ? (
        <>
          <TypingArea
            key={`${exercise.id}-${attempt}`}
            target={exercise.text}
            onStateChange={setLiveState}
            onComplete={handleComplete}
          />
          {showKeyboard && (
            <Keyboard
              nextChar={nextChar}
              needsBackspace={next.backspace}
              className="hidden sm:block"
            />
          )}
        </>
      ) : (
        <ResultsCard
          result={result}
          xpAwarded={xpAwarded}
          onRetry={() => {
            setResult(null);
            setLiveState(null);
            setAttempt((n) => n + 1);
          }}
          onNext={
            hasNext
              ? () => {
                  setResult(null);
                  setLiveState(null);
                  setExerciseIndex((index) => index + 1);
                }
              : null
          }
        />
      )}

      {user === null && result !== null && (
        <p className="text-sm text-muted-foreground">
          Log in to save your progress and earn XP.
        </p>
      )}
    </div>
  );
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}
