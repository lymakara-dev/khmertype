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
  correct: "text-emerald-600 dark:text-emerald-400",
  incorrect: "text-red-600 underline decoration-red-500 decoration-2 dark:text-red-400",
  pending: "text-muted-foreground/70",
  extra: "bg-red-500/20 text-red-600 dark:text-red-400",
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
      <div className="flex items-center gap-6 text-sm text-muted-foreground">
        <Metric label="WPM" value={Math.round(metrics.netWpm)} />
        <Metric label="Accuracy" value={`${Math.round(metrics.accuracy * 100)}%`} />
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
              index === currentIndex && "rounded-sm border-b-2 border-primary bg-primary/10",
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
        className="font-khmer w-full rounded-md border bg-background px-3 py-2 text-lg outline-none focus:ring-2 focus:ring-ring"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        lang="km"
      />
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string | number }) {
  return (
    <span>
      <span className="font-semibold text-foreground">{value}</span> {label}
    </span>
  );
}
