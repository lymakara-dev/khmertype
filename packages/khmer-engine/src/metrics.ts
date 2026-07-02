import type { SessionState } from "./session.js";

export interface SessionMetrics {
  /** Words per minute over all typed clusters (1 word = 5 clusters). */
  grossWpm: number;
  /** Words per minute over correct clusters only. */
  netWpm: number;
  /** Correct clusters per minute. */
  cpm: number;
  /** 1 − committed errors / keystrokes, clamped to [0, 1]. */
  accuracy: number;
  /** 100 × (1 − coefficient of variation of inter-input intervals), clamped to [0, 100]. */
  consistency: number;
  durationMs: number;
}

/**
 * Speed convention: Khmer has no spaces between words, so the industry
 * "word = 5 characters" rule is applied to grapheme clusters.
 */
export function computeMetrics(state: SessionState): SessionMetrics {
  const lastInput = state.inputTimestamps[state.inputTimestamps.length - 1];
  if (state.startedAt === null || lastInput === undefined) {
    return { grossWpm: 0, netWpm: 0, cpm: 0, accuracy: 1, consistency: 100, durationMs: 0 };
  }

  const durationMs = (state.endedAt ?? lastInput) - state.startedAt;
  const minutes = durationMs / 60_000;
  const typedClusters = state.clusters.filter((c) => c.typed !== null).length;
  const correctClusters = state.clusters.filter((c) => c.status === "correct").length;

  return {
    grossWpm: minutes > 0 ? typedClusters / 5 / minutes : 0,
    netWpm: minutes > 0 ? correctClusters / 5 / minutes : 0,
    cpm: minutes > 0 ? correctClusters / minutes : 0,
    accuracy: clamp(1 - state.errorsCommitted / Math.max(state.keystrokes, 1), 0, 1),
    consistency: computeConsistency(state.inputTimestamps),
    durationMs,
  };
}

function computeConsistency(timestamps: number[]): number {
  if (timestamps.length < 3) return 100;
  const intervals: number[] = [];
  for (let i = 1; i < timestamps.length; i++) {
    intervals.push((timestamps[i] as number) - (timestamps[i - 1] as number));
  }
  const mean = intervals.reduce((sum, v) => sum + v, 0) / intervals.length;
  if (mean <= 0) return 100;
  const variance = intervals.reduce((sum, v) => sum + (v - mean) ** 2, 0) / intervals.length;
  const coefficientOfVariation = Math.sqrt(variance) / mean;
  return clamp(100 * (1 - coefficientOfVariation), 0, 100);
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
