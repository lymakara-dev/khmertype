"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { TypingSessionEngine, computeMetrics } from "@khmertype/khmer-engine";
import type { SessionMetrics, SessionState } from "@khmertype/khmer-engine";
import { cn } from "@/lib/utils";

export interface TypingResult {
  state: SessionState;
  metrics: SessionMetrics;
}

interface TypingAreaProps {
  target: string;
  onStateChange?: (state: SessionState) => void;
  onComplete?: (result: TypingResult) => void;
}

const STATUS_CLASSES: Record<string, string> = {
  correct: "text-jade",
  incorrect: "text-brick underline decoration-brick/50 decoration-2 underline-offset-4",
  pending: "text-sand-400",
  extra: "bg-brick/15 text-brick",
};

export function TypingArea({ target, onStateChange, onComplete }: TypingAreaProps) {
  const engine = useMemo(() => new TypingSessionEngine(target), [target]);
  const [state, setState] = useState<SessionState>(engine.state);
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const completedRef = useRef(false);

  useEffect(() => {
    setState(engine.state);
    setValue("");
    completedRef.current = false;
    inputRef.current?.focus();
  }, [engine]);

  const metrics = computeMetrics(state);
  const currentIndex = state.clusters.findIndex((cluster) => cluster.status !== "correct");

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const next = event.target.value;
    setValue(next);
    const nextState = engine.input(next, performance.now());
    setState(nextState);
    onStateChange?.(nextState);
    if (nextState.complete && !completedRef.current) {
      completedRef.current = true;
      onComplete?.({ state: nextState, metrics: computeMetrics(nextState) });
    }
  };

  return (
    <div
      className="flex flex-col gap-4"
      onClick={() => inputRef.current?.focus()}
      data-testid="typing-area"
    >
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Metric label="Net WPM" value={Math.round(metrics.netWpm)} accent="text-terracotta" />
        <Metric
          label="Accuracy"
          value={`${Math.round(metrics.accuracy * 100)}%`}
          accent="text-jade"
        />
        <Metric label="Errors" value={state.errorsCommitted} />
        <Metric
          label="Progress"
          value={`${state.clusters.filter((c) => c.status === "correct").length}/${state.clusters.length}`}
        />
      </div>

      <p
        className="font-khmer rounded-xl border bg-card p-6 text-2xl leading-loose tracking-wide sm:text-3xl"
        lang="km"
        data-testid="target-text"
      >
        {state.clusters.map((cluster, index) => (
          <span
            key={index}
            data-status={cluster.status}
            className={cn(
              STATUS_CLASSES[cluster.status],
              index === currentIndex &&
                "rounded-sm border-b-[3px] border-primary bg-primary/10 pb-0.5 text-foreground",
            )}
          >
            {cluster.target ?? cluster.typed}
          </span>
        ))}
      </p>

      <input
        ref={inputRef}
        value={value}
        onChange={handleChange}
        autoFocus
        aria-label="Type the text above"
        className="font-khmer w-full rounded-md border bg-card px-3 py-2 text-lg outline-none focus:ring-2 focus:ring-ring"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        lang="km"
      />
    </div>
  );
}

function Metric({
  label,
  value,
  accent,
}: {
  label: string;
  value: string | number;
  accent?: string;
}) {
  return (
    <div className="rounded-lg border bg-muted px-4 py-2.5">
      <div className="text-[11px] tracking-[0.12em] text-muted-foreground uppercase">{label}</div>
      <div className={cn("font-display text-2xl font-bold", accent)}>{value}</div>
    </div>
  );
}
